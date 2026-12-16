import { DesignRequest, DesignRequestStatus } from '../types';

const STORAGE_KEY = 'nuvi_design_requests_v1';

export function getDesignRequests(): DesignRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DesignRequest[]) : [];
  } catch {
    return [];
  }
}

export function addDesignRequest(req: Omit<DesignRequest, 'id' | 'status' | 'createdAt'>): DesignRequest {
  const list = getDesignRequests();
  const created: DesignRequest = {
    ...req,
    id: `dr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: 'pendente',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([created, ...list]));
  return created;
}

export function updateDesignRequestStatus(id: string, status: DesignRequestStatus): DesignRequest[] {
  const list = getDesignRequests().map((item) =>
    item.id === id ? { ...item, status } : item
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function attachFinalArtToRequest(id: string, finalArtUrl: string): DesignRequest[] {
  const list = getDesignRequests().map((item) =>
    item.id === id ? { ...item, finalArtUrl, status: 'concluido' as DesignRequestStatus } : item
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function deleteDesignRequest(id: string): DesignRequest[] {
  const list = getDesignRequests().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}
