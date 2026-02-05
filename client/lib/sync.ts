/**
 * Server-only app: offline sync is disabled.
 * These functions are no-ops so existing call sites can remain unchanged.
 */
type QueueItem = {
  id: string;
  resource: string;
  op?: 'create' | 'update' | 'delete';
  targetId?: string;
  payload: any;
  attempts?: number;
  createdAt: number;
};

function noopNotice(resource: string) {
  console.warn(`[sync] Disabled for server-only mode. Skipped ${resource} operation.`);
}

export async function enqueueCreate(resource: string, payload: any): Promise<QueueItem> {
  noopNotice(resource);
  return {
    id: `sync_disabled_${Date.now()}`,
    resource,
    op: 'create',
    payload,
    attempts: 0,
    createdAt: Date.now(),
  };
}

export async function enqueueUpdate(resource: string, targetId: string, payload: any): Promise<QueueItem> {
  noopNotice(resource);
  return {
    id: `sync_disabled_${Date.now()}`,
    resource,
    op: 'update',
    targetId,
    payload,
    attempts: 0,
    createdAt: Date.now(),
  };
}

export async function enqueueDelete(resource: string, targetId: string): Promise<QueueItem> {
  noopNotice(resource);
  return {
    id: `sync_disabled_${Date.now()}`,
    resource,
    op: 'delete',
    targetId,
    payload: null,
    attempts: 0,
    createdAt: Date.now(),
  };
}

export async function processQueueOnce(): Promise<void> {
  return;
}

export function startSyncProcessor(_: string) {
  return;
}

export function stopSyncProcessor() {
  return;
}

export async function forceSyncAll(): Promise<boolean> {
  return true;
}

export default { enqueueCreate, enqueueUpdate, enqueueDelete, processQueueOnce, startSyncProcessor, stopSyncProcessor, forceSyncAll };
