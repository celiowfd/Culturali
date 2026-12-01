// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CMS_TOOL_CATALOG } from './catalog';
import {
  CMS_STORE_KEY,
  countActiveTools,
  getToolStatus,
  readCmsToolState,
  setCmsToolStatus,
} from './cmsStore';

function createLocalStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: createLocalStorageMock(),
    configurable: true,
    writable: true,
  });
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe('cmsStore', () => {
  it('inicializa com ferramentas padrão ativas e demais inativas', () => {
    const state = readCmsToolState();
    expect(CMS_TOOL_CATALOG.length).toBeGreaterThan(10);
    expect(countActiveTools(state)).toBeGreaterThanOrEqual(3);

    const whatsapp = CMS_TOOL_CATALOG.find((tool) => tool.sourceRelativePath.includes('creame-whatsapp-me.6.4.5'));
    expect(whatsapp).toBeTruthy();
    expect(getToolStatus(state, whatsapp!)).toBe('active');
  });

  it('ativa e desativa ferramenta persistindo no localStorage', () => {
    const initial = readCmsToolState();
    const target = CMS_TOOL_CATALOG.find((tool) => tool.name.includes('Yoast SEO Premium 27.4'));
    expect(target).toBeTruthy();

    const active = setCmsToolStatus(initial, target!.id, 'active');
    expect(getToolStatus(active, target!)).toBe('active');
    expect(window.localStorage.getItem(CMS_STORE_KEY)).toContain(target!.id);

    const inactive = setCmsToolStatus(active, target!.id, 'inactive');
    expect(getToolStatus(inactive, target!)).toBe('inactive');
  });

  it('ignora estado inválido no storage e mantém catálogo seguro', () => {
    window.localStorage.setItem(CMS_STORE_KEY, JSON.stringify({ bad: { status: 'boom' } }));
    const state = readCmsToolState();
    expect(getToolStatus(state, CMS_TOOL_CATALOG[0])).toMatch(/active|inactive/);
  });
});
