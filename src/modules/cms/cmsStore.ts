import { CMS_TOOL_CATALOG, type CmsTool } from './catalog';

const STORAGE_KEY = 'culturali.cms.tools.v1';

export type CmsToolStatus = 'active' | 'inactive';

export interface CmsToolState {
  status: CmsToolStatus;
  updatedAt: string;
}

export type CmsToolStateMap = Record<string, CmsToolState>;

const DEFAULT_ACTIVE_IDS = new Set([
  'cms-tool-001-joinchat-whatsapp-chat-creame',
  'cms-tool-002-elementor',
  'cms-tool-003-supportcandy',
]);

function defaultState(): CmsToolStateMap {
  const now = new Date('2026-12-01T00:00:00.000Z').toISOString();
  const state: CmsToolStateMap = {};
  for (const tool of CMS_TOOL_CATALOG) {
    state[tool.id] = {
      status: DEFAULT_ACTIVE_IDS.has(tool.id) ? 'active' : 'inactive',
      updatedAt: now,
    };
  }
  return state;
}

export function readCmsToolState(): CmsToolStateMap {
  const base = defaultState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return base;
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!base[id] || !value || typeof value !== 'object') continue;
      const status = (value as { status?: unknown }).status;
      const updatedAt = (value as { updatedAt?: unknown }).updatedAt;
      if ((status === 'active' || status === 'inactive') && typeof updatedAt === 'string') {
        base[id] = { status, updatedAt };
      }
    }
    return base;
  } catch {
    return base;
  }
}

export function writeCmsToolState(state: CmsToolStateMap): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function setCmsToolStatus(
  state: CmsToolStateMap,
  toolId: string,
  status: CmsToolStatus,
): CmsToolStateMap {
  const next: CmsToolStateMap = {
    ...state,
    [toolId]: { status, updatedAt: new Date().toISOString() },
  };
  writeCmsToolState(next);
  return next;
}

export function countActiveTools(state: CmsToolStateMap): number {
  return Object.values(state).filter((item) => item.status === 'active').length;
}

export function getToolStatus(state: CmsToolStateMap, tool: CmsTool): CmsToolStatus {
  return state[tool.id]?.status ?? 'inactive';
}

export const CMS_STORE_KEY = STORAGE_KEY;
