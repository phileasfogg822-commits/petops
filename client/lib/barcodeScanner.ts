import { Platform } from "react-native";

type BarcodeHandler = (code: string) => void;

type ScannerOptions = {
  minLength?: number;
  maxDelayMs?: number;
};

export const startBarcodeScanner = (
  onScan: BarcodeHandler,
  options: ScannerOptions = {}
): (() => void) => {
  if (Platform.OS !== "web" || typeof document === "undefined") {
    return () => undefined;
  }

  const minLength = options.minLength ?? 3;
  const maxDelayMs = options.maxDelayMs ?? 300;
  let buffer = "";
  let lastTime = 0;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === "Enter") {
      if (buffer.length >= minLength) {
        onScan(buffer);
      }
      buffer = "";
      return;
    }

    if (event.key.length !== 1) return;

    const now = Date.now();
    if (now - lastTime > maxDelayMs) {
      buffer = "";
    }
    buffer += event.key;
    lastTime = now;
  };

  document.addEventListener("keydown", onKeyDown);

  return () => {
    document.removeEventListener("keydown", onKeyDown);
  };
};
