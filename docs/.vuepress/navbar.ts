import { defineNavbarConfig } from 'vuepress-theme-plume'
import { resolveCmsNavbar } from './cms/runtime'

export const navbar = defineNavbarConfig(resolveCmsNavbar([
  {
    text: '首页',
    link: '/',
    icon: 'twemoji:cactus',
  },
  {
    text: '博客',
    link: '/blog/',
    icon: 'twemoji:scroll',
  },
  {
    text: '知识地图',
    link: '/notes/',
    icon: 'twemoji:card-index-dividers',
  },
  {
    text: '第二大脑方法',
    icon: 'twemoji:brain',
    items: [
      { text: '方法总览', link: '/notes/00.第二大脑方法/', icon: 'twemoji:compass' },
      { text: '设计理论', link: '/notes/00.第二大脑方法/01.设计理论/', icon: 'twemoji:light-bulb' },
      { text: '工作流设计', link: '/notes/00.第二大脑方法/02.工作流设计/', icon: 'twemoji:gear' },
      { text: '资料标准', link: '/notes/00.第二大脑方法/03.资料标准/', icon: 'twemoji:notebook' },
    ],
  },
  {
    text: 'AI 第二大脑',
    icon: 'twemoji:robot-face',
    items: [
      { text: 'AI 总览', link: '/notes/10.AI-第二大脑/', icon: 'twemoji:robot-face' },
      { text: '研究地图', link: '/notes/10.AI-第二大脑/01.研究地图/', icon: 'twemoji:world-map' },
      { text: '模型与架构', link: '/notes/10.AI-第二大脑/02.模型与架构/', icon: 'twemoji:building-construction' },
      { text: '训练与对齐', link: '/notes/10.AI-第二大脑/03.训练与对齐/', icon: 'twemoji:bar-chart' },
      { text: '检索与 Agent', link: '/notes/10.AI-第二大脑/04.检索与Agent/', icon: 'twemoji:magnifying-glass-tilted-right' },
      { text: '论文索引', link: '/notes/10.AI-第二大脑/05.论文索引/', icon: 'twemoji:bookmark-tabs' },
      { text: '企业与实验室', link: '/notes/10.AI-第二大脑/06.企业与实验室/', icon: 'twemoji:office-building' },
    ],
  },
  {
    text: '学习与方法',
    icon: 'twemoji:open-book',
    items: [
      { text: '学习系统', link: '/notes/20.学习与方法/02.学习系统/', icon: 'twemoji:memo' },
      {
        text: '我的课程',
        icon: 'twemoji:blue-book',
        items: [
          { text: '高等数学', link: '/notes/20.学习与方法/01.我的课程/01.高等数学/', icon: 'twemoji:abacus' },
          { text: '大学英语', link: '/notes/20.学习与方法/01.我的课程/02.大学英语/', icon: 'twemoji:globe-with-meridians' },
        ],
      },
    ],
  },
  {
    text: '生活',
    icon: 'twemoji:house',
    items: [
      { text: '生活总览', link: '/notes/30.生活/', icon: 'twemoji:butterfly' },
      { text: '生活管理', link: '/notes/30.生活/01.生活管理/', icon: 'twemoji:seedling' },
    ],
  },
  {
    text: '网站',
    icon: 'twemoji:desktop-computer',
    items: [
      { text: '网站总览', link: '/notes/40.网站/', icon: 'twemoji:link' },
      { text: '站点架构', link: '/notes/40.网站/01.站点架构/', icon: 'twemoji:desktop-computer' },
      { text: '部署发布', link: '/notes/40.网站/02.部署发布/', icon: 'twemoji:rocket' },
      { text: '安全与权限', link: '/notes/40.网站/03.安全与权限/', icon: 'twemoji:shield' },
      { text: '数据与备份', link: '/notes/40.网站/04.数据与备份/', icon: 'twemoji:floppy-disk' },
      { text: '监控与恢复', link: '/notes/40.网站/05.监控与恢复/', icon: 'twemoji:chart-increasing' },
      { text: 'Plume 功能与插件', link: '/notes/40.网站/06.Plume功能与插件/', icon: 'twemoji:toolbox' },
    ],
  },
  {
    text: '关于我',
    icon: 'twemoji:bust-in-silhouette',
    items: [
      { text: '关于我首页', link: '/notes/50.关于我/', icon: 'twemoji:bust-in-silhouette' },
      { text: '友情链接', link: '/more/friends', icon: 'twemoji:handshake' },
    ],
  },
]))
