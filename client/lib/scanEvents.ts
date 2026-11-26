export type ScanTarget = "invoice" | "estimate";

export type ScanEvent = {
  code: string;
  target: ScanTarget;
};

type ScanListener = (event: ScanEvent) => void;

const listeners = new Set<ScanListener>();

export const subscribeScanEvents = (listener: ScanListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const publishScanEvent = (event: ScanEvent) => {
  listeners.forEach((listener) => listener(event));
};
