import {themes as prismThemes} from 'prism-react-renderer';

const config = {
  title: 'JF Lava-Rápido',
  tagline: 'Sistema de Gestão para Lava-Rápidos e Estética Automotiva',
  favicon: 'img/favicon.ico',

  url: 'https://docs.jflavarapido.com',
  baseUrl: '/',

  organizationName: 'jf-lavarapido',
  projectName: 'jf-lavarapido-docs',

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/seu-usuario/jf-lavarapido-docs/tree/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      },
    ],
  ],

  themeConfig: {
    image: 'img/jf-social-card.jpg',
    navbar: {
      title: 'JF Lava-Rápido',
      logo: {
        alt: 'JF Lava-Rápido Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Documentação',
        },
        {
          href: 'https://github.com/seu-usuario/jf-lavarapido',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentação',
          items: [
            {
              label: 'Visão Geral',
              to: '/01-visao-geral/introducao',
            },
            {
              label: 'Arquitetura',
              to: '/04-arquitetura/visao-geral',
            },
            {
              label: 'API',
              to: '/06-api/autenticacao',
            },
          ],
        },
        {
          title: 'Projeto',
          items: [
            {
              label: 'Repositório',
              href: 'https://github.com/seu-usuario/jf-lavarapido',
            },
            {
              label: 'Issues',
              href: 'https://github.com/seu-usuario/jf-lavarapido/issues',
            },
          ],
        },
        {
          title: 'Empresa',
          items: [
            {
              label: 'JF Lava-Rápido',
              href: 'https://jflavarapido.com',
            },
            {
              label: 'Contato',
              href: 'mailto:contato@jflavarapido.com',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} JF Lava-Rápido. Desenvolvido com Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'sql'],
    },
  },

  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],
};

export default config;