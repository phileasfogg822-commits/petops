import dotenv from "dotenv";
dotenv.config();

import express from "express";
import type { Request, Response, NextFunction } from "express";
import { sql } from "drizzle-orm";
import { registerRoutes } from "./routes";
import { closeAllPools } from "./tenantDb";
import * as fs from "fs";
import * as path from "path";

const app = express();
const log = console.log;

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

function setupCors(app: express.Application) {
  app.use((req, res, next) => {
    const origin = req.header("origin");
    
    // Parse allowed origins from environment
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);

    // Allow localhost for development
    const isLocalhost =
      origin?.startsWith("http://localhost:") ||
      origin?.startsWith("http://127.0.0.1:");
    
    const isDevelopment = process.env.NODE_ENV !== 'production';

    // Allow any origin in development to prevent CORS preflight failures
    const isAllowed = !!origin && (
      isDevelopment ||
      allowedOrigins.includes(origin) ||
      isLocalhost
    );

    if (isAllowed) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS, PATCH",
      );
      res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Webhook-Secret, Cache-Control, Pragma, Expires, cache-control, Accept, Origin, X-Requested-With",
      );
      res.header("Access-Control-Allow-Credentials", "true");
      res.header("Access-Control-Max-Age", "86400"); // 24 hours
    }

    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }

    next();
  });
}

/**
 * Health check endpoint (no auth required).
 * Desktop (Phase A): actually tests the database — the Electron shell polls
 * this and only shows the app once the DB answers. A dead DB returns 503.
 */
function setupHealthCheck(app: express.Application) {
  app.get("/api/health", async (_req: Request, res: Response) => {
    try {
      const { db } = await import("./db");
      await db.execute(sql`SELECT 1`);
      res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        database: "connected",
      });
    } catch (error) {
      res.status(503).json({
        status: "error",
        timestamp: new Date().toISOString(),
        database: "unavailable",
      });
    }
  });

  // App version (shown on the login footer; build stamp from env).
  app.get("/api/version", (_req: Request, res: Response) => {
    res.json({
      name: "PetOps Desktop",
      version: process.env.PETOPS_APP_VERSION || "1.0.0",
      build: process.env.PETOPS_BUILD_SHA || "dev",
    });
  });
}

function setupBodyParsing(app: express.Application) {
  app.use(
    express.json({
      limit: "10mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      },
    }),
  );

  app.use(express.urlencoded({ extended: false, limit: "10mb" }));
}

function setupRequestLogging(app: express.Application) {
  app.use((req, res, next) => {
    // Skip logging for non-API routes
    if (!req.path.startsWith("/api")) {
      return next();
    }
    
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse: Record<string, unknown> | undefined = undefined;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      if (!path.startsWith("/api")) return;

      const duration = Date.now() - start;

      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    });

    next();  // <-- FIX: Always call next() to continue middleware chain
  });
}

function getAppName(): string {
  try {
    const appJsonPath = path.resolve(process.cwd(), "app.json");
    const appJsonContent = fs.readFileSync(appJsonPath, "utf-8");
    const appJson = JSON.parse(appJsonContent);
    return appJson.expo?.name || "App Landing Page";
  } catch {
    return "App Landing Page";
  }
}

function serveExpoManifest(platform: string, res: Response) {
  const manifestPath = path.resolve(
    process.cwd(),
    "static-build",
    platform,
    "manifest.json",
  );

  if (!fs.existsSync(manifestPath)) {
    return res
      .status(404)
      .json({ error: `Manifest not found for platform: ${platform}` });
  }

  res.setHeader("expo-protocol-version", "1");
  res.setHeader("expo-sfv-version", "0");
  res.setHeader("content-type", "application/json");

  const manifest = fs.readFileSync(manifestPath, "utf-8");
  res.send(manifest);
}

function serveLandingPage({
  req,
  res,
  landingPageTemplate,
  appName,
}: {
  req: Request;
  res: Response;
  landingPageTemplate: string;
  appName: string;
}) {
  const forwardedProto = req.header("x-forwarded-proto");
  const protocol = forwardedProto || req.protocol || "https";
  const forwardedHost = req.header("x-forwarded-host");
  const host = forwardedHost || req.get("host");
  const baseUrl = `${protocol}://${host}`;
  const expsUrl = `${host}`;

  log(`baseUrl`, baseUrl);
  log(`expsUrl`, expsUrl);

  const html = landingPageTemplate
    .replace(/BASE_URL_PLACEHOLDER/g, baseUrl)
    .replace(/EXPS_URL_PLACEHOLDER/g, expsUrl)
    .replace(/APP_NAME_PLACEHOLDER/g, appName);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(html);
}

function configureExpoAndLanding(app: express.Application) {
  // Port 5000 is for API only - Expo dev server runs on port 8081
  // Disable Expo/landing page serving on this port
  log("API Server configured - Expo dev server runs separately on port 8081");
}

function setupStaticFiles(app: express.Application) {
  // Serve built web app from server/public
  const candidatePublicPaths = [
    path.join(__dirname, "../server/public"),
    path.join(__dirname, "../public"),
    path.join(process.cwd(), "server/public"),
    path.join(process.cwd(), "public"),
  ];
  const publicPath = candidatePublicPaths.find((p) => fs.existsSync(p));
  const faviconCandidates = [
    publicPath ? path.join(publicPath, "favicon.ico") : null,
    path.join(__dirname, "../assets/images/favicon.png"),
    path.join(process.cwd(), "assets/images/favicon.png"),
  ].filter(Boolean) as string[];

  app.get("/favicon.ico", (req: Request, res: Response) => {
    const faviconPath = faviconCandidates.find((p) => fs.existsSync(p));
    if (faviconPath) {
      const isPng = faviconPath.endsWith(".png");
      return res.sendFile(faviconPath, { headers: { "Content-Type": isPng ? "image/png" : "image/x-icon" } });
    }
    return res.status(404).end();
  });

  if (publicPath) {
    app.use(express.static(publicPath));
  }
  
  // Fallback to index.html for SPA routing (catch-all at the end)
  app.get(/.*/, (req: Request, res: Response) => {
    if (!req.path.startsWith("/api") && publicPath) {
      const indexPath = path.join(publicPath, "index.html");
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
    }
    res.status(404).json({ error: "Not found" });
  });
}

function setupErrorHandler(app: express.Application) {
  // Global 404 handler for unmatched routes
  app.use((req: Request, res: Response) => {
    console.log("[404] Unmatched route:", req.method, req.path, "body:", req.body);
    res.status(404).json({ error: "Not found" });
  });

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const error = err as {
      status?: number;
      statusCode?: number;
      message?: string;
    };

    const status = error.status || error.statusCode || 500;
    const message = error.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });
}

(async () => {
  try {
    console.log("[SERVER] Starting async initialization...");
    setupCors(app);
    setupBodyParsing(app);
    setupRequestLogging(app);
    setupHealthCheck(app);

    configureExpoAndLanding(app);

    console.log("[INDEX] About to call registerRoutes...");
    const server = await registerRoutes(app);
    console.log("[INDEX] registerRoutes completed, calling setupStatic Files...");

    setupStaticFiles(app);

    setupErrorHandler(app);

    // Log all registered routes
    const routes: any[] = [];
    const routerStack = (app as any)?._router?.stack;
    if (Array.isArray(routerStack)) {
      routerStack.forEach((middleware: any) => {
        if (middleware.route) {
          routes.push({
            method: Object.keys(middleware.route.methods),
            path: middleware.route.path,
          });
        }
      });
    } else {
      console.warn("[STARTUP] Express router stack not available yet.");
    }
    
    console.log("[STARTUP] Registered routes count:", routes.length);
    const walkinRoute = routes.find(r => r.path && r.path.includes('walkin-invoices'));
    console.log("[STARTUP] walkin-invoices route registered:", !!walkinRoute, walkinRoute);

    const port = parseInt(process.env.PORT || "5000", 10);
    // Windows: bind 127.0.0.1, NOT "localhost". Node resolves "localhost"
    // to ::1 first on Windows, so the server would listen on IPv6 only —
    // while everything that talks to it uses IPv4 127.0.0.1 (the Electron
    // shell polls http://127.0.0.1:5002/api/health, the window loads
    // http://127.0.0.1:5002/, the smoke test polls the same). That
    // mismatch made CI run 5 fail: the server was up, but the health
    // poll got ECONNREFUSED for the full 90s. 127.0.0.1 is loopback-only
    // like "localhost", so it still triggers no firewall prompt.
    const listenOptions: any = {
      port,
      host: process.platform === "win32" ? "127.0.0.1" : "0.0.0.0",
    };
    
    // Only use reusePort on non-Windows systems
    if (process.platform !== "win32") {
      listenOptions.reusePort = true;
    }
    
    server.listen(listenOptions, () => {
      log(`express server serving on port ${port}`);
    });

    // Graceful shutdown: close all database pools
    process.on('SIGTERM', async () => {
      log('SIGTERM received, closing database pools...');
      await closeAllPools();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      log('SIGINT received, closing database pools...');
      await closeAllPools();
      process.exit(0);
    });
  } catch (error) {
    console.error("[SERVER] FATAL ERROR:", error);
    process.exit(1);
  }
})();
