import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'

export default defineUserConfig({
  base: '/',
  lang: 'zh-CN',
  title: 'Tritium Flow',
  description: 'AI 第二大脑与学习系统',

  head: [
    ['link', { rel: 'icon', type: 'image/jpeg', href: '/images/identity/avatar.jpg' }],
  ],

  permalinkPattern: '/:raw',
  bundler: viteBundler(),
  shouldPrefetch: false,

  theme: plumeTheme({
    hostname: 'https://me.tometo.me/',

    plugins: {
      git: true,
    },

    editLink: false,

    contributors: {
      mode: 'block',
    },
    changelog: false,
    blog: true,

    cache: 'filesystem',
    autoFrontmatter: {
      permalink: true,
    },

    search: { provider: 'local' },


    codeHighlighter: {
      twoslash: true,
      whitespace: true,
      lineNumbers: true,
      themes: { light: 'github-light', dark: 'github-dark' },
    },

    readingTime: {
      wordPerMinute: 300,
    },

    markdown: {
      icon: {
        provider: 'iconify',
      },
      timeline: true,
      abbr: true,
      annotation: true,
      collapse: true,
      chat: true,
      field: true,
      codeTabs: {},
      repl: {
        go: true,
        kotlin: true,
        rust: true,
      },
      fileTree: true,
      codeTree: true,
      pdf: true,
      caniuse: true,
      plot: true,
      bilibili: true,
      youtube: true,
      artPlayer: true,
      audioReader: true,
      icons: true,
      codepen: true,
      replit: true,
      codeSandbox: true,
      jsfiddle: true,
      npmTo: true,
      demo: true,
      alert: true,
      hint: true,
      include: {},
      chartjs: true,
      echarts: true,
      mermaid: true,
      markmap: true,
      plantuml: true,
      flowchart: true,
      vuePlayground: true,
      kotlinPlayground: true,
      sandpack: true,
      math: {
        type: 'katex',
      },
      image: {
        figure: true,
        lazyload: true,
        mark: true,
        size: true,
      },
      imageSize: 'local',
    },

    comment: false,

    encrypt: {},

    watermark: {
      enabled: false,
      fullPage: true,
      watermarkOptions: {
        text: 'Tritium Flow',
        alpha: 0.08,
      },
    },
  }),
})
