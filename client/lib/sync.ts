import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { storage, getCurrentClinicId } from './storage';

type QueueItem = {
  id: string; // local temporary id
  resource: string; // e.g., 'pets', 'inventory'
  op?: 'create' | 'update' | 'delete';
  targetId?: string; // for updates/deletes
  payload: any;
  attempts?: number;
  createdAt: number;
};

const QUEUE_KEY = (clinicId?: string) => `@petclinic/${clinicId || getCurrentClinicId()}/sync_queue`;

let processorRef: ReturnType<typeof setInterval> | null = null;
let authToken: string | null = null;

async function readQueue(): Promise<QueueItem[]> {
  const key = QUEUE_KEY();
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

async function writeQueue(items: QueueItem[]) {
  const key = QUEUE_KEY();
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

export async function enqueueCreate(resource: string, payload: any) {
  const id = `local_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const item: QueueItem = { id, resource, op: 'create', payload, attempts: 0, createdAt: Date.now() };
  const q = await readQueue();
  q.push(item);
  await writeQueue(q);
  return item;
}

export async function enqueueUpdate(resource: string, targetId: string, payload: any) {
  const id = `upd_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const item: QueueItem = { id, resource, op: 'update', targetId, payload, attempts: 0, createdAt: Date.now() };
  const q = await readQueue();
  q.push(item);
  await writeQueue(q);
  return item;
}

export async function enqueueDelete(resource: string, targetId: string) {
  const id = `del_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const item: QueueItem = { id, resource, op: 'delete', targetId, payload: null, attempts: 0, createdAt: Date.now() };
  const q = await readQueue();
  q.push(item);
  await writeQueue(q);
  return item;
}

async function processItem(item: QueueItem) {
  // Attempt to send to server depending on resource
  if (!authToken) throw new Error('No auth token');
  const { resource, payload } = item;
  const op = item.op || 'create';
  const targetId = item.targetId;

  try {
    // handle create / update / delete generically
    if (op === 'create') {
      switch (resource) {
        case 'pets': {
          const doctor = await storage.getDoctor();
          const clinicId = doctor?.id || getCurrentClinicId();
          const toSend = { ...payload, clinicId };
          const saved = await api.addPet(authToken, toSend);
          return { success: true, result: saved };
        }
        case 'inventory': {
          const doctor = await storage.getDoctor();
          const clinicId = doctor?.id || getCurrentClinicId();
          const toSend = { ...payload, clinicId };
          const saved = await (api as any).request('/inventory', { method: 'POST', body: JSON.stringify(toSend), token: authToken } as any);
          return { success: true, result: saved };
        }
        default: {
          const doctor = await storage.getDoctor();
          const clinicId = doctor?.id || getCurrentClinicId();
          const toSend = { ...payload, clinicId };
          const methodName = `add${resource.charAt(0).toUpperCase()}${resource.slice(1)}`;
          // @ts-ignore
          if (api[methodName]) {
            // @ts-ignore
            const saved = await api[methodName](authToken, toSend);
            return { success: true, result: saved };
          }
          const base = (typeof (api as any).getAPIBaseUrl === 'function') ? (api as any).getAPIBaseUrl() : undefined;
          const url = base ? `${base}/${resource}` : `/api/${resource}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
            body: JSON.stringify(toSend),
          });
          if (!res.ok) throw new Error('Network error');
          const json = await res.json();
          return { success: true, result: json };
        }
      }
    } else if (op === 'update') {
      // update existing resource
      if (!targetId) throw new Error('Missing targetId for update');
      const methodName = `update${resource.charAt(0).toUpperCase()}${resource.slice(1)}`;
      // @ts-ignore
      if (api[methodName]) {
        // @ts-ignore
        const saved = await api[methodName](authToken, targetId, payload);
        return { success: true, result: saved };
      }
      const base = (typeof (api as any).getAPIBaseUrl === 'function') ? (api as any).getAPIBaseUrl() : undefined;
      const url = base ? `${base}/${resource}/${targetId}` : `/api/${resource}/${targetId}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Network error');
      return { success: true, result: await res.json() };
    } else if (op === 'delete') {
      if (!targetId) throw new Error('Missing targetId for delete');
      const methodName = `delete${resource.charAt(0).toUpperCase()}${resource.slice(1)}`;
      // @ts-ignore
      if (api[methodName]) {
        // @ts-ignore
        const saved = await api[methodName](authToken, targetId);
        return { success: true, result: saved };
      }
      const base = (typeof (api as any).getAPIBaseUrl === 'function') ? (api as any).getAPIBaseUrl() : undefined;
      const url = base ? `${base}/${resource}/${targetId}` : `/api/${resource}/${targetId}`;
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) throw new Error('Network error');
      return { success: true, result: await res.json() };
    }
  } catch (err) {
    return { success: false, error: err };
  }
}

export async function processQueueOnce() {
  const q = await readQueue();
  if (!q.length) return;
  const remaining: QueueItem[] = [];

  for (const item of q) {
    try {
      const res: any = await processItem(item);
      if (!res || !res.success) {
        item.attempts = (item.attempts || 0) + 1;
        // retry up to 5 times
        if (item.attempts < 5) remaining.push(item);
      } else {
        // successful: optionally merge server result into local storage
        try {
          if (item.resource === 'pets') {
            // ensure server id saved locally (replace local one)
            const serverPet = res.result;
            const localPets = await storage.getPets();
            // remove local placeholder if any matches by unique fields (number/name)
            const filtered = localPets.filter(p => !(p.name === serverPet.petName && p.owner === serverPet.ownerName));
            // normalize serverPet shape to local Pet
            const normalized = {
              id: serverPet.id || serverPet._id || Date.now().toString(),
              number: serverPet.number || serverPet.petNumber || '',
              name: serverPet.petName || serverPet.name,
              species: serverPet.species,
              breed: serverPet.breed,
              age: serverPet.age,
              gender: serverPet.gender,
              owner: serverPet.ownerName || serverPet.owner,
              ownerPhone: serverPet.ownerPhone,
              ownerEmail: serverPet.ownerEmail,
              lastVisit: serverPet.lastVisit || serverPet.created_at,
              medicalAlerts: serverPet.medicalAlerts || [],
            };
            filtered.push(normalized as any);
            await storage.setPets(filtered as any);
          }
        } catch (e) {
          // ignore local merge errors
        }
      }
    } catch (e) {
      // push to remaining with incremented attempts
      item.attempts = (item.attempts || 0) + 1;
      if (item.attempts < 5) remaining.push(item);
    }
  }

  await writeQueue(remaining);
}

export function startSyncProcessor(token: string) {
  authToken = token;
  if (processorRef) return;
  // Run immediately and then every 30s
  processQueueOnce().catch(() => {});
  processorRef = setInterval(() => {
    processQueueOnce().catch(() => {});
  }, 30000);
}

export function stopSyncProcessor() {
  authToken = null;
  if (processorRef) {
    clearInterval(processorRef);
    processorRef = null;
  }
}

/**
 * Force sync all pending changes - useful before logout
 * Returns true if sync completed successfully
 */
export async function forceSyncAll(token?: string): Promise<boolean> {
  if (token) authToken = token;
  try {
    console.log("🔄 Force syncing all pending changes...");
    await processQueueOnce();
    const remainingQueue = await readQueue();
    if (remainingQueue.length === 0) {
      console.log("✅ All changes synced successfully");
      return true;
    } else {
      console.warn(`⚠️ ${remainingQueue.length} items still pending after sync`);
      return false;
    }
  } catch (error) {
    console.error("❌ Force sync failed:", error);
    return false;
  }
}

export default { enqueueCreate, enqueueUpdate, enqueueDelete, processQueueOnce, startSyncProcessor, stopSyncProcessor, forceSyncAll };
