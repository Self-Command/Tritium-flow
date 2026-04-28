# Plume 发帖后台

这是一个为 `VuePress + vuepress-theme-plume` 站点提供的外挂发帖后台。

核心原则：

- 不修改 Plume 主题源码
- 文章和附件仍然写入当前仓库
- 只保留发帖核心流程

## 当前功能

- 远程登录后台
- 选择目录发布 Markdown 文章
- 使用源码输入框直接编写 Markdown
- 上传图片和附件，并自动插入到正文中
- 设置侧边栏路由前缀、分组名称、文章显示名称
- 保存文章时自动同步侧边栏配置
- 实时调用 Plume 渲染链进行预览

## 目录结构

```text
cms/
  server/     # Express API
  web/        # 独立 Vue 管理台
docs/.cms/
  config/
    navbar.json
    sidebar.json
```

## 启动方式

```bash
pnpm install
pnpm cms:build
pnpm cms:start
```

开发时分别启动：

```bash
pnpm cms:dev:server
pnpm cms:dev:client
```

默认后台地址：

```text
http://localhost:4100/cms/
```

## 环境变量

参考根目录的 `.env.cms.example`：

- `PLUME_CMS_PORT`: CMS 服务端口
- `PLUME_CMS_ADMIN_USER`: CMS 登录用户名
- `PLUME_CMS_ADMIN_PASSWORD`: CMS 登录密码
- `PLUME_CMS_SESSION_SECRET`: 会话签名密钥

## 说明

- 侧边栏配置会写入 `docs/.cms/config/sidebar.json`
- CMS 会通过 `/cms/files/*` 暴露原始附件，方便后台即时预览上传内容
- Plume 实时预览通过服务端复用 VuePress/Plume 的 Markdown 渲染链实现
- 原有主题文件没有被直接改造成后台页面，CMS 仍然是外挂结构
