/**
 * Stage the server's runtime node_modules into server_dist/node_modules
 * for the Tauri bundle.
 *
 *   node scripts/stage-tauri-server.mjs [--clean]
 *
 * Why this exists: `npm run server:build` bundles server/index.ts with
 * esbuild `--packages=external`, so server_dist/index.js `require()`s
 * its dependencies from node_modules at runtime. Phase A shipped the
 * whole node_modules inside Electron's app.asar; Tauri only ships what
 * `bundle.resources` lists, so this script copies exactly the runtime
 * closure — the packages server_dist/index.js requires, plus their
 * transitive dependencies — into server_dist/node_modules/. Node's
 * module walk then finds them from server_dist/index.js both in the
 * installed app ($RESOURCE/server_dist/node_modules) and in dev.
 *
 * Roots are read from server_dist/index.js itself (not package.json),
 * so a package the server requires but package.json only gets
 * transitively — `dotenv` is one today (top-level `import` in
 * server/index.ts, installed only via electron-builder/expo) — is still
 * staged. `dotenv` is also added as a direct dependency in
 * package.json so a future `npm ci` cannot drop it.
 *
 * Prunes (dead weight that Node never loads at runtime):
 * - `*.d.ts` / `*.d.mts` / `*.d.cts` / `*.map` files (googleapis alone
 *   carries 82 MB of .d.ts files);
 * - better-sqlite3 `prebuilds/` binaries for other platforms — only the
 *   current platform+arch `.node` is kept (win32-x64.node on the CI
 *   Windows runner). better-sqlite3 loads its prebuild by
 *   `<platform>-<arch>.node`, never any other file. Its build-time
 *   sources (`deps/` SQLite amalgamation, `src/`, `binding.gyp`) are
 *   also dropped — with a prebuild present nothing compiles at runtime.
 *
 * Everything else is copied verbatim, including LICENSE/README files.
 * Run AFTER `npm run server:build` (it parses server_dist/index.js).
 * The output dir is gitignored (server_dist/node_modules/) and is
 * rebuilt in CI on every run — never commit it.
 */
import { copyFile, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serverDist = path.join(root, "server_dist");
const serverJs = path.join(serverDist, "index.js");
const nodeModules = path.join(root, "node_modules");
const outDir = path.join(serverDist, "node_modules");

const BUILTIN = new Set([
  "assert", "async_hooks", "buffer", "child_process", "cluster", "console",
  "constants", "crypto", "dgram", "diagnostics_channel", "dns", "domain",
  "events", "fs", "http", "http2", "https", "inspector", "module", "net",
  "os", "path", "perf_hooks", "process", "punycode", "querystring",
  "readline", "repl", "sea", "stream", "string_decoder", "sys", "timers",
  "tls", "trace_events", "tty", "url", "util", "v8", "vm", "wasi",
  "worker_threads", "zlib",
]);

function packageNameOf(specifier) {
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split("/")[0];
}

function isPrunedFile(name) {
  return (
    name.endsWith(".d.ts") ||
    name.endsWith(".d.mts") ||
    name.endsWith(".d.cts") ||
    name.endsWith(".map")
  );
}

async function copyTree(src, dest, { keepPrebuild } = {}) {
  const entries = await readdir(src, { withFileTypes: true });
  await mkdir(dest, { recursive: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    // better-sqlite3 build-time sources: never loaded when a prebuild exists.
    if (keepPrebuild && (entry.name === "deps" || entry.name === "src" || entry.name === "binding.gyp")) {
      continue;
    }
    if (entry.isDirectory()) {
      // better-sqlite3 prebuilds: keep only this platform's binary.
      if (entry.name === "prebuilds" && keepPrebuild) {
        await mkdir(destPath, { recursive: true });
        const target = `${process.platform}-${process.arch}.node`;
        const targetPath = path.join(srcPath, target);
        try {
          await stat(targetPath);
        } catch {
          throw new Error(
            `better-sqlite3 prebuild ${target} missing in ${srcPath} — ` +
              `the pinned Node version has no prebuilt binary; the Tauri ` +
              `build cannot ship a working SQLite driver for this platform.`,
          );
        }
        await copyFile(targetPath, path.join(destPath, target));
        continue;
      }
      await copyTree(srcPath, destPath, { keepPrebuild });
    } else if (entry.isFile() && !isPrunedFile(entry.name)) {
      await copyFile(srcPath, destPath);
    }
  }
}

async function main() {
  const clean = process.argv.includes("--clean");
  if (clean) {
    await rm(outDir, { recursive: true, force: true });
  }
  const js = await readFile(serverJs, "utf8");
  const roots = new Set();
  for (const match of js.matchAll(/require\("([^"]+)"\)/g)) {
    const spec = match[1];
    if (spec.startsWith(".") || spec.startsWith("node:") || BUILTIN.has(spec)) continue;
    roots.add(packageNameOf(spec));
  }
  if (roots.size === 0) throw new Error(`No external requires found in ${serverJs}`);

  // Walk the transitive closure via each package's own dependencies.
  const require = createRequire(path.join(root, "package.json"));
  const staged = new Map(); // name -> dir
  const queue = [...roots];
  while (queue.length) {
    const name = queue.shift();
    if (staged.has(name)) continue;
    const dir = path.join(nodeModules, name);
    let pkg;
    try {
      pkg = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8"));
    } catch {
      throw new Error(
        `Required package "${name}" is not in node_modules — run \`npm ci\` first.`,
      );
    }
    staged.set(name, dir);
    const deps = {
      ...(pkg.dependencies ?? {}),
      // Optional deps only if actually installed (e.g. platform binaries).
      ...Object.fromEntries(
        Object.entries(pkg.optionalDependencies ?? {}).filter(([dep]) => {
          try {
            require.resolve(path.join(dep, "package.json"), { paths: [dir] });
            return true;
          } catch {
            return false;
          }
        }),
      ),
    };
    for (const dep of Object.keys(deps)) queue.push(dep);
  }

  let files = 0;
  let bytes = 0;
  for (const [name, dir] of [...staged.entries()].sort()) {
    const dest = path.join(outDir, name);
    await rm(dest, { recursive: true, force: true });
    await copyTree(dir, dest, { keepPrebuild: name === "better-sqlite3" });
    // Count what landed (cheap walk, no extra deps).
    const walk = async (d) => {
      for (const e of await readdir(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) await walk(p);
        else if (e.isFile()) {
          files += 1;
          bytes += (await stat(p)).size;
        }
      }
    };
    await walk(dest);
  }

  console.log(`Staged ${staged.size} runtime packages into ${path.relative(root, outDir)}`);
  console.log(`  packages: ${[...staged.keys()].sort().join(", ")}`);
  console.log(`  files: ${files}, size: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
  // Sanity: the two load-bearing natives/entries must be present.
  for (const must of [
    "better-sqlite3/prebuilds",
    "better-sqlite3/lib/index.js",
    "dotenv/package.json",
    "express/package.json",
  ]) {
    await stat(path.join(outDir, must));
  }
  console.log("Sanity OK: better-sqlite3 prebuild, dotenv, express present.");
}

main().catch((err) => {
  console.error(`stage-tauri-server: ${err.message}`);
  process.exit(1);
});
