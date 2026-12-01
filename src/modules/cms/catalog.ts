export type CmsToolKind = 'plugin' | 'theme' | 'core' | 'template' | 'bundle';
export type CmsExecution = 'wordpress_php' | 'reference_asset';
export type CmsCategory =
  | 'Builder & Design'
  | 'Formulários & CRM'
  | 'SEO & Marketing'
  | 'Comércio & Agendamento'
  | 'Atendimento & Comunicação'
  | 'Performance & Admin'
  | 'Tema WordPress'
  | 'Core WordPress'
  | 'Template / Kit'
  | 'Pacote / Referência';

export interface CmsTool {
  id: string;
  name: string;
  slug: string;
  version: string | null;
  kind: CmsToolKind;
  category: CmsCategory;
  execution: CmsExecution;
  sourceRoot: 'D:\\Google Drive\\PackSites';
  sourceRelativePath: string;
  bytes: number;
  modified: string;
  description: string;
  capabilities: string[];
  notes?: string;
}

const SOURCE_ROOT = 'D:\\Google Drive\\PackSites' as const;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.zip$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function inferVersion(name: string): string | null {
  const match = name.match(/v?(\d+\.\d+(?:\.\d+)?(?:\.\d+)?[a-z0-9.-]*)/i);
  return match ? match[1] : null;
}

const raw: Array<Omit<CmsTool, 'id' | 'slug' | 'version' | 'sourceRoot'>> = [
  // PLugins para modulos (prioridade do usuário)
  {
    name: 'Joinchat / WhatsApp Chat (Creame)',
    kind: 'plugin',
    category: 'Atendimento & Comunicação',
    execution: 'wordpress_php',
    sourceRelativePath: 'PLugins para modulos\\creame-whatsapp-me.6.4.5.zip',
    bytes: 1117249,
    modified: '2026-12-01',
    description: 'Botão e fluxo de contato via WhatsApp para páginas e campanhas.',
    capabilities: ['WhatsApp', 'CTA flutuante', 'Roteamento de conversa'],
    notes: 'Arquivo na pasta "PLugins para modulos" — importado como ferramenta de catálogo.',
  },
  {
    name: 'Elementor',
    kind: 'plugin',
    category: 'Builder & Design',
    execution: 'wordpress_php',
    sourceRelativePath: 'PLugins para modulos\\elementor.4.4.2.zip',
    bytes: 24825930,
    modified: '2026-12-01',
    description: 'Construtor visual de páginas para WordPress.',
    capabilities: ['Editor visual', 'Widgets', 'Templates'],
    notes: 'Arquivo na pasta "PLugins para modulos" — importado como ferramenta de catálogo.',
  },
  {
    name: 'SupportCandy',
    kind: 'plugin',
    category: 'Atendimento & Comunicação',
    execution: 'wordpress_php',
    sourceRelativePath: 'PLugins para modulos\\supportcandy.3.5.7.zip',
    bytes: 4603134,
    modified: '2026-12-01',
    description: 'Sistema de tickets e suporte ao cliente no WordPress.',
    capabilities: ['Tickets', 'Fluxo de atendimento', 'E-mail'],
    notes: 'Arquivo na pasta "PLugins para modulos" — importado como ferramenta de catálogo.',
  },

  // Core
  {
    name: 'WordPress pt-BR 7.1',
    kind: 'core',
    category: 'Core WordPress',
    execution: 'wordpress_php',
    sourceRelativePath: 'wordpress-7.1-pt_BR.zip',
    bytes: 44694026,
    modified: '2026-08-25',
    description: 'Pacote core do WordPress em português do Brasil.',
    capabilities: ['CMS', 'Admin', 'REST API', 'Gutenberg'],
  },
  {
    name: 'WordPress pt-BR 7.1.3',
    kind: 'core',
    category: 'Core WordPress',
    execution: 'wordpress_php',
    sourceRelativePath: 'wordpress-7.1.3-pt_BR.zip',
    bytes: 44704799,
    modified: '2026-10-09',
    description: 'Pacote core do WordPress pt-BR (variante 7.1.3).',
    capabilities: ['CMS', 'Admin', 'REST API', 'Gutenberg'],
  },
  {
    name: 'WordPress pt-BR 7.1 (Pack Wordpress)',
    kind: 'core',
    category: 'Core WordPress',
    execution: 'wordpress_php',
    sourceRelativePath: 'Pack Wordpress\\wordpress-7.1-pt_BR.zip',
    bytes: 44694026,
    modified: '2026-09-15',
    description: 'Cópia do pacote core WordPress pt-BR na pasta Pack Wordpress.',
    capabilities: ['CMS', 'Admin', 'REST API', 'Gutenberg'],
    notes: 'Duplicata de inventário; manter apenas referência.',
  },

  // Plugins - builder
  {
    name: 'Elementor 4.3.4',
    kind: 'plugin',
    category: 'Builder & Design',
    execution: 'wordpress_php',
    sourceRelativePath: 'elementor.4.3.4.zip',
    bytes: 23614684,
    modified: '2026-10-09',
    description: 'Construtor visual de páginas (versão anterior no acervo).',
    capabilities: ['Editor visual', 'Widgets', 'Templates'],
  },
  {
    name: 'Elementor Pro 4.0.0',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'elementor-pro-v4.0.0.zip', bytes: 3734218, modified: '2026-04-08',
    description: 'Extensão premium do Elementor com widgets e recursos avançados.', capabilities: ['Theme Builder', 'Widgets Pro', 'Formulários'],
  },
  {
    name: 'Elementor Pro 4.0.1',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'elementor-pro-v4.0.1.zip', bytes: 3735506, modified: '2026-04-08',
    description: 'Extensão premium do Elementor (variante 4.0.1).', capabilities: ['Theme Builder', 'Widgets Pro', 'Formulários'],
  },
  {
    name: 'Elementor Pro 4.1.2',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'elementor-pro-v4.1.2.zip', bytes: 3907579, modified: '2026-07-20',
    description: 'Extensão premium do Elementor (variante 4.1.2).', capabilities: ['Theme Builder', 'Widgets Pro', 'Formulários'],
  },
  {
    name: 'Elementor Pro 4.2.1',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'elementor-pro-v4.2.1.zip', bytes: 3888261, modified: '2026-08-28',
    description: 'Extensão premium do Elementor (variante 4.2.1).', capabilities: ['Theme Builder', 'Widgets Pro', 'Formulários'],
  },
  {
    name: 'Elementor Pro 4.2.2',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'elementor-pro-v4.2.2.zip', bytes: 4078580, modified: '2026-08-28',
    description: 'Extensão premium do Elementor (variante 4.2.2).', capabilities: ['Theme Builder', 'Widgets Pro', 'Formulários'],
  },
  {
    name: 'Happy Addons for Elementor (Free)',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'happy-elementor-addons-free-v3.20.3.zip', bytes: 7923451, modified: '2026-04-04',
    description: 'Coleção de widgets e efeitos para Elementor.', capabilities: ['Widgets', 'Animações', 'Layouts'],
  },
  {
    name: 'Happy Addons for Elementor Pro',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'happy-elementor-addons-pro-v3.4.4.zip', bytes: 16326434, modified: '2026-04-04',
    description: 'Complemento premium do Happy Addons.', capabilities: ['Widgets Pro', 'Templates', 'Efeitos'],
  },
  {
    name: 'Essential Addons for Elementor',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'essential-addons-elementor-v6.7.10.zip', bytes: 3050482, modified: '2026-04-08',
    description: 'Biblioteca de elementos adicionais para Elementor.', capabilities: ['Widgets', 'Blocos', 'Layouts'],
  },
  {
    name: 'JetElements',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'jet-elements-v2.8.1.1s.zip', bytes: 2420987, modified: '2026-04-08',
    description: 'Addon de elementos visuais para Elementor (Crocoblock).', capabilities: ['Widgets', 'Listagens', 'Animações'],
  },
  {
    name: 'Unlimited Elements for Elementor (Premium)',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'unlimited-elements-for-elementor-premium-v2.0.5.zip', bytes: 7271536, modified: '2026-04-08',
    description: 'Pacote amplo de widgets para Elementor.', capabilities: ['Widgets', 'Templates', 'Efeitos'],
  },

  // Forms / CRM / Marketing
  {
    name: 'Fluent Forms Pro',
    kind: 'plugin', category: 'Formulários & CRM', execution: 'wordpress_php',
    sourceRelativePath: 'fluentformpro-v6.2.0.zip', bytes: 3416682, modified: '2026-04-08',
    description: 'Construtor de formulários avançado para WordPress.', capabilities: ['Formulários', 'Integrações', 'Automações'],
  },
  {
    name: 'JetSearch 3.5.16.1',
    kind: 'plugin', category: 'Formulários & CRM', execution: 'wordpress_php',
    sourceRelativePath: 'jet-search-v3.5.16.1.zip', bytes: 2166330, modified: '2026-04-08',
    description: 'Busca avançada/AJAX para conteúdos e listagens.', capabilities: ['Busca', 'Filtros', 'AJAX'],
  },
  {
    name: 'JetSearch 3.5.16.1 (cópia)',
    kind: 'plugin', category: 'Formulários & CRM', execution: 'wordpress_php',
    sourceRelativePath: 'jet-search-v3.5.16.1 (1).zip', bytes: 2166330, modified: '2026-04-08',
    description: 'Cópia de inventário do JetSearch.', capabilities: ['Busca', 'Filtros', 'AJAX'],
    notes: 'Duplicata de inventário.',
  },

  // SEO / Marketing
  {
    name: 'Yoast SEO Premium 26.9',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'wordpress-seo-premium-v26.9.zip', bytes: 1243354, modified: '2026-04-08',
    description: 'SEO on-page, schema e otimização de conteúdo.', capabilities: ['SEO', 'Schema', 'Redirects'],
  },
  {
    name: 'Yoast SEO Premium 27.4',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'wordpress-seo-premium-v27.4.zip', bytes: 1349372, modified: '2026-07-20',
    description: 'Yoast SEO Premium (variante 27.4).', capabilities: ['SEO', 'Schema', 'Redirects'],
  },
  {
    name: 'Yoast SEO 28.6',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'wordpress-seo.28.6.zip', bytes: 5107782, modified: '2026-10-09',
    description: 'Yoast SEO (versão do acervo).', capabilities: ['SEO', 'Schema', 'Análise de conteúdo'],
  },
  {
    name: 'Yoast Video SEO',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'wpseo-video.zip', bytes: 331333, modified: '2026-07-20',
    description: 'Extensão Yoast para SEO de vídeos.', capabilities: ['Vídeo SEO', 'Schema', 'Sitemap de vídeo'],
  },
  {
    name: 'PixelYourSite Pro',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'pixelyoursitepro-v12.4.1.1.zip', bytes: 4789237, modified: '2026-07-20',
    description: 'Gerenciamento de pixels e eventos de marketing.', capabilities: ['Pixel', 'Eventos', 'Conversões'],
  },
  {
    name: 'PixelYourSite Super Pack',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'pixelyoursite-super-pack-v6.2.0.zip', bytes: 97149, modified: '2026-07-20',
    description: 'Extensões complementares do PixelYourSite.', capabilities: ['Add-ons', 'Integrações', 'Eventos'],
  },

  // Commerce / booking
  {
    name: 'Bookly Pro 9.6',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'bookly-pro-v9.6.zip', bytes: 1652827, modified: '2026-08-28',
    description: 'Agendamento e reservas online.', capabilities: ['Agendamento', 'Reservas', 'Notificações'],
  },
  {
    name: 'Bookly Pro 9.6 (cópia)',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'bookly-pro-v9.6 (1).zip', bytes: 1652827, modified: '2026-08-28',
    description: 'Cópia de inventário do Bookly Pro.', capabilities: ['Agendamento', 'Reservas', 'Notificações'],
    notes: 'Duplicata de inventário.',
  },
  {
    name: 'CartFlows Free',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'cartflows-free-v2.1.14.zip', bytes: 8028056, modified: '2026-08-28',
    description: 'Funis e checkout para WooCommerce.', capabilities: ['Funis', 'Checkout', 'Upsell'],
  },
  {
    name: 'CartFlows Pro',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'cartflows-pro-v2.1.7.zip', bytes: 13575500, modified: '2026-08-28',
    description: 'Recursos premium para funis CartFlows.', capabilities: ['Funis', 'Order bumps', 'A/B'],
  },
  {
    name: 'OpenPOS Addons',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'openpos-addons.zip', bytes: 26983361, modified: '2026-08-28',
    description: 'Extensões POS para WooCommerce/OpenPOS.', capabilities: ['POS', 'Caixa', 'WooCommerce'],
  },
  {
    name: 'Gratora Donation Platform',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'gratora-donation-platform.1.2.1.zip', bytes: 7436907, modified: '2026-10-09',
    description: 'Plataforma de doações para WordPress.', capabilities: ['Doações', 'Campanhas', 'Pagamentos'],
  },

  // Admin / comms
  {
    name: 'Dashify Pro 1.4.2',
    kind: 'plugin', category: 'Performance & Admin', execution: 'wordpress_php',
    sourceRelativePath: 'dashify-pro-v1.4.2.zip', bytes: 34626, modified: '2026-08-28',
    description: 'Melhorias visuais no admin WooCommerce/WordPress.', capabilities: ['Admin UI', 'WooCommerce', 'Dashboard'],
  },
  {
    name: 'Dashify Pro 1.5.1',
    kind: 'plugin', category: 'Performance & Admin', execution: 'wordpress_php',
    sourceRelativePath: 'dashify-pro-v1.5.1.zip', bytes: 37065, modified: '2026-08-28',
    description: 'Dashify Pro (variante 1.5.1).', capabilities: ['Admin UI', 'WooCommerce', 'Dashboard'],
  },
  {
    name: 'WP Mail SMTP Pro',
    kind: 'plugin', category: 'Performance & Admin', execution: 'wordpress_php',
    sourceRelativePath: 'wp-mail-smtp-pro-v4.9.0.zip', bytes: 5079679, modified: '2026-08-28',
    description: 'Entrega confiável de e-mails transacionais via SMTP/API.', capabilities: ['SMTP', 'E-mail', 'Logs'],
  },
  {
    name: 'Alitayoko Conversations',
    kind: 'plugin', category: 'Atendimento & Comunicação', execution: 'wordpress_php',
    sourceRelativePath: 'alitayoko-conversations.1.3.0.zip', bytes: 77545, modified: '2026-10-09',
    description: 'Plugin de conversas/atendimento (acervo).', capabilities: ['Chat', 'Atendimento', 'Mensagens'],
  },

  // Templates / external modules / assets
  {
    name: 'JE External Modules',
    kind: 'bundle', category: 'Pacote / Referência', execution: 'reference_asset',
    sourceRelativePath: 'JE_External_Modules.zip', bytes: 266983, modified: '2026-04-08',
    description: 'Módulos externos/auxiliares (pacote de referência).', capabilities: ['Módulos', 'Referência'],
  },
  {
    name: 'JE External Modules (cópia)',
    kind: 'bundle', category: 'Pacote / Referência', execution: 'reference_asset',
    sourceRelativePath: 'JE_External_Modules (1).zip', bytes: 266983, modified: '2026-04-08',
    description: 'Cópia de inventário dos módulos externos.', capabilities: ['Módulos', 'Referência'],
    notes: 'Duplicata de inventário.',
  },
  {
    name: 'Kope Cafe Elementor Template Kit',
    kind: 'template', category: 'Template / Kit', execution: 'reference_asset',
    sourceRelativePath: 'kope-cafe-coffee-shop-bar-elementor-template-k-2024-10-16-05-15-21-utc (1).zip', bytes: 2304674, modified: '2026-04-13',
    description: 'Kit de templates Elementor para site de café/bar.', capabilities: ['Templates', 'Elementor', 'Landing pages'],
  },

  // Themes
  {
    name: 'Betheme 28.2.2',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'betheme-v28.2.2.zip', bytes: 10568383, modified: '2026-10-30',
    description: 'Tema multipropósito Betheme.', capabilities: ['Tema', 'Builder', 'Layouts'],
  },
  {
    name: 'Betheme 28.2.2 (temas)',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\betheme-v28.2.2.zip', bytes: 10568383, modified: '2026-04-22',
    description: 'Cópia de inventário do Betheme na pasta temas.', capabilities: ['Tema', 'Builder', 'Layouts'],
    notes: 'Duplicata de inventário.',
  },
  {
    name: 'Betheme 28.2.2 (Wordpress/Temas)',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'Wordpress\\Temas\\betheme-v28.2.2.zip', bytes: 10568383, modified: '2026-08-07',
    description: 'Cópia de inventário do Betheme na pasta Wordpress/Temas.', capabilities: ['Tema', 'Builder', 'Layouts'],
    notes: 'Duplicata de inventário.',
  },
  {
    name: 'Bridge 30.8.8.2',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\bridge-v30.8.8.2.zip', bytes: 33090495, modified: '2026-04-21',
    description: 'Tema Bridge (Qode).', capabilities: ['Tema', 'Portfólio', 'Layouts'],
  },
  {
    name: 'Bridge Child',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\bridge-child.zip', bytes: 550365, modified: '2026-04-21',
    description: 'Child theme do Bridge.', capabilities: ['Child theme', 'Customização'],
  },
  {
    name: 'Dentalia 2.2',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Dentalia-v2.2.zip', bytes: 27137307, modified: '2026-04-04',
    description: 'Tema WordPress para clínicas/serviços.', capabilities: ['Tema', 'Landing pages', 'Serviços'],
  },
  {
    name: 'Most (Creative Agency / Portfolio)',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\most-creative-agency-and-portfolio-theme-2024-06-22-06-50-26-utc.zip', bytes: 4772975, modified: '2026-04-04',
    description: 'Tema criativo para agência/portfólio.', capabilities: ['Tema', 'Portfólio', 'Agência'],
  },
  {
    name: 'Motors 5.6.80',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\motors-v5.6.80.zip', bytes: 54283003, modified: '2026-04-04',
    description: 'Tema automotivo/classificados.', capabilities: ['Tema', 'Listagens', 'Classificados'],
  },
  {
    name: 'Phlox Pro 5.17.7 (corrigido)',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\phlox-pro-v5.17.7-corrigido.zip', bytes: 77122601, modified: '2026-04-21',
    description: 'Tema Phlox Pro com pacote corrigido.', capabilities: ['Tema', 'Elementor', 'Portfólio'],
  },
  {
    name: 'Listeo 1.9.94',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\themeforest-listeo-directory-listings-wordpress-theme-1.9.94.zip', bytes: 44035783, modified: '2026-04-04',
    description: 'Tema de diretório/listagens.', capabilities: ['Tema', 'Diretório', 'Listagens'],
  },

  // Phlox bundle
  {
    name: 'Phlox Pro (tema)',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro.zip', bytes: 5692004, modified: '2025-06-28',
    description: 'Pacote do tema Phlox Pro (bundle interno).', capabilities: ['Tema', 'Elementor'],
    notes: 'Parte do pacote Phlox expandido.',
  },
  {
    name: 'Phlox Pro Download Package - Theme',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\theme\\phlox-pro.zip', bytes: 5751607, modified: '2025-03-11',
    description: 'Tema Phlox Pro dentro do download package.', capabilities: ['Tema', 'Elementor'],
  },
  {
    name: 'Phlox Pro Child Theme',
    kind: 'theme', category: 'Tema WordPress', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\child-theme\\phlox-pro-child.zip', bytes: 704918, modified: '2018-11-19',
    description: 'Child theme do Phlox Pro.', capabilities: ['Child theme', 'Customização'],
  },
  {
    name: 'Auxin Elements',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\auxin-elements.zip', bytes: 2845408, modified: '2024-12-15',
    description: 'Plugin Auxin Elements (bundle Phlox).', capabilities: ['Widgets', 'Elementor', 'Blocos'],
  },
  {
    name: 'Auxin Portfolio',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\auxin-portfolio.zip', bytes: 2064855, modified: '2024-12-14',
    description: 'Plugin de portfólio Auxin (bundle Phlox).', capabilities: ['Portfólio', 'CPT', 'Layouts'],
  },
  {
    name: 'Auxin Pro Tools',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\auxin-pro-tools.zip', bytes: 3343614, modified: '2025-06-28',
    description: 'Ferramentas pro Auxin (bundle Phlox).', capabilities: ['Ferramentas', 'Tema', 'Opções'],
  },
  {
    name: 'Auxin Shop',
    kind: 'plugin', category: 'Comércio & Agendamento', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\auxin-shop.zip', bytes: 2071202, modified: '2025-06-28',
    description: 'Integração de loja Auxin (bundle Phlox).', capabilities: ['WooCommerce', 'Loja', 'Templates'],
  },
  {
    name: 'Auxin The News',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\auxin-the-news.zip', bytes: 123896, modified: '2024-12-14',
    description: 'Plugin de notícias Auxin (bundle Phlox).', capabilities: ['Notícias', 'Posts', 'Widgets'],
  },
  {
    name: 'bdthemes Element Pack',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\bdthemes-element-pack.zip', bytes: 7491900, modified: '2024-07-07',
    description: 'Pacote de elementos bdthemes (bundle Phlox).', capabilities: ['Widgets', 'Elementor'],
  },
  {
    name: 'ConvertPlug',
    kind: 'plugin', category: 'SEO & Marketing', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\convertplug.zip', bytes: 5663644, modified: '2022-12-24',
    description: 'Popups e opt-ins (bundle Phlox).', capabilities: ['Popups', 'Leads', 'Conversão'],
  },
  {
    name: 'DZS ZoomSounds',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\dzs-zoomsounds.zip', bytes: 3931224, modified: '2024-07-07',
    description: 'Player de áudio (bundle Phlox).', capabilities: ['Áudio', 'Player', 'Mídia'],
  },
  {
    name: 'Go Pricing',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\go_pricing.zip', bytes: 5587739, modified: '2024-10-12',
    description: 'Tabelas de preço (bundle Phlox).', capabilities: ['Pricing', 'Tabelas', 'CTA'],
  },
  {
    name: 'WPBakery Page Builder (js_composer)',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\js_composer.zip', bytes: 6894223, modified: '2024-07-07',
    description: 'Construtor de páginas WPBakery (bundle Phlox).', capabilities: ['Builder', 'Shortcodes', 'Layouts'],
  },
  {
    name: 'LayerSlider',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\LayerSlider.zip', bytes: 3696289, modified: '2023-03-27',
    description: 'Sliders e animações (bundle Phlox).', capabilities: ['Slider', 'Animações', 'Banners'],
  },
  {
    name: 'Master Slider',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\masterslider.zip', bytes: 1333988, modified: '2019-02-26',
    description: 'Slider responsivo (bundle Phlox).', capabilities: ['Slider', 'Imagens', 'Responsivo'],
  },
  {
    name: 'Slider Revolution',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\revslider.zip', bytes: 10689497, modified: '2024-07-07',
    description: 'Slider avançado Revolution (bundle Phlox).', capabilities: ['Slider', 'Animações', 'Hero'],
  },
  {
    name: 'Ultimate Addons for WPBakery',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\Ultimate_VC_Addons.zip', bytes: 2994192, modified: '2023-10-21',
    description: 'Addons para WPBakery (bundle Phlox).', capabilities: ['Widgets', 'WPBakery', 'Efeitos'],
  },
  {
    name: 'Yellow Pencil Visual CSS Editor',
    kind: 'plugin', category: 'Builder & Design', execution: 'wordpress_php',
    sourceRelativePath: 'temas\\Plhox\\phlox-pro-download-package\\bundled-plugins\\waspthemes-yellow-pencil.zip', bytes: 5475886, modified: '2023-10-21',
    description: 'Editor visual de CSS (bundle Phlox).', capabilities: ['CSS', 'Editor visual', 'Estilo'],
  },
];

export const CMS_TOOL_CATALOG: CmsTool[] = raw.map((item, index) => {
  const version = inferVersion(item.name) ?? inferVersion(item.sourceRelativePath);
  const slug = slugify(item.name);
  return {
    ...item,
    id: `cms-tool-${String(index + 1).padStart(3, '0')}-${slug.slice(0, 32)}`,
    slug,
    version,
    sourceRoot: SOURCE_ROOT,
  };
});

export const CMS_TOOL_CATEGORIES: CmsCategory[] = [
  'Builder & Design',
  'Formulários & CRM',
  'SEO & Marketing',
  'Comércio & Agendamento',
  'Atendimento & Comunicação',
  'Performance & Admin',
  'Tema WordPress',
  'Core WordPress',
  'Template / Kit',
  'Pacote / Referência',
];

export function getCmsToolById(id: string): CmsTool | undefined {
  return CMS_TOOL_CATALOG.find((tool) => tool.id === id);
}
