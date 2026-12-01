import { describe, expect, it } from 'vitest';
import { CMS_TOOL_CATALOG, CMS_TOOL_CATEGORIES, getCmsToolById } from './catalog';

describe('catalog CMS', () => {
  it('contém ferramentas do acervo PackSites com origem externa', () => {
    expect(CMS_TOOL_CATALOG.length).toBeGreaterThan(40);
    expect(CMS_TOOL_CATEGORIES.length).toBeGreaterThan(5);
    for (const tool of CMS_TOOL_CATALOG) {
      expect(tool.sourceRoot).toBe('D:\\Google Drive\\PackSites');
      expect(tool.sourceRelativePath.length).toBeGreaterThan(3);
      expect(tool.bytes).toBeGreaterThan(0);
      expect(['wordpress_php', 'reference_asset']).toContain(tool.execution);
    }
  });

  it('inclui plugins da pasta "PLugins para modulos"', () => {
    const modulos = CMS_TOOL_CATALOG.filter((tool) => tool.sourceRelativePath.startsWith('PLugins para modulos\\'));
    expect(modulos.map((tool) => tool.name)).toEqual(
      expect.arrayContaining(['Joinchat / WhatsApp Chat (Creame)', 'Elementor', 'SupportCandy']),
    );
  });

  it('busca por id', () => {
    const first = CMS_TOOL_CATALOG[0];
    expect(getCmsToolById(first.id)?.id).toBe(first.id);
  });
});
