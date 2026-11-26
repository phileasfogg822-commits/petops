export type BillingScanMode = "invoice" | "estimate" | null;

export type BillingScanContext = {
  active: boolean;
  mode: BillingScanMode;
  petId?: string;
};

let context: BillingScanContext = {
  active: false,
  mode: null,
  petId: undefined,
};

type ContextListener = (next: BillingScanContext) => void;

const listeners = new Set<ContextListener>();

export const setBillingScanContext = (next: BillingScanContext) => {
  context = { ...next };
  listeners.forEach((listener) => listener(context));
};

export const getBillingScanContext = () => context;

export const subscribeBillingScanContext = (listener: ContextListener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
