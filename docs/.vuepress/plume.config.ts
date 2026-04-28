import { defineThemeConfig } from 'vuepress-theme-plume'
import { navbar } from './navbar'
import sidebar from './sidebar'

export default defineThemeConfig({
  home: '/',
  logo: '/images/identity/avatar.jpg',
  logoDark: '/images/identity/avatar.jpg',
  appearance: true,

  social: [
    { icon: 'github', link: 'https://github.com/self-command' },
  ],
  navbarSocialInclude: ['github'],

  aside: true,
  outline: [2, 3],
  prevPage: true,
  nextPage: true,
  createTime: true,
  copyright: true,
  bulletin: {
    layout: 'top-right',
    title: 'Tritium Flow',
    contentType: 'markdown',
    content: '已启用搜索、代码复制、时间线、折叠、聊天块、公式、图表、Mermaid、Markmap、PlantUML、Playground、水印等增强能力。',
  },
  transition: {
    page: true,
    postList: true,
    appearance: 'fade',
  },

  footer: {
    message: '以 VuePress + Plume 构建的个人知识库，持续沉淀 AI、课程学习与生活系统。',
    copyright: 'Copyright © 2025-present Tritium Flow',
  },

  autoFrontmatter: {
    permalink: false,
    createTime: true,
    title: true,
  },

  profile: {
    name: 'Tritium Flow',
    description: 'AI 第二大脑 / 课程学习 / 学习方法 / 生活管理 / 站点运维',
    avatar: '/images/identity/avatar.jpg',
    circle: true,
    layout: 'right',
  },

  navbar,
  sidebar,
})
