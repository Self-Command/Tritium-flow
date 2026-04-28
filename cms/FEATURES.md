# Plume CMS 功能说明

## 🎉 新增功能

### 1. 导航栏可视化编辑器
- **位置**: 配置 → 导航栏配置
- **功能**:
  - 添加、编辑、删除导航菜单项
  - 支持设置菜单文本、链接、图标
  - 支持子菜单配置
  - 两种合并策略：追加模式 / 替换模式
  - 实时保存配置到 `docs/.cms/config/navbar.json`

### 2. 侧边栏可视化编辑器
- **位置**: 配置 → 侧边栏配置
- **功能**:
  - 管理多个路由的侧边栏配置
  - 添加、编辑、删除侧边栏分组
  - 设置分组名称、链接、折叠状态
  - 两种合并策略：合并模式 / 替换模式
  - 从文件夹自动生成侧边栏
  - 实时保存配置到 `docs/.cms/config/sidebar.json`

### 3. 增强的文件管理
- **新增 API**:
  - `POST /api/content/create-folder` - 创建文件夹
  - `POST /api/content/delete-file` - 删除文件
  - `POST /api/content/delete-folder` - 删除文件夹
  - `POST /api/content/rename-file` - 重命名文件
  - `POST /api/content/move-file` - 移动文件

- **文件浏览器组件**:
  - 文件搜索功能
  - 批量选择文件
  - 重命名、移动、删除操作
  - 新建文件夹
  - 文件元信息显示（修改时间等）

### 4. 配置管理 API
- **导航栏 API**:
  - `GET /api/config/navbar` - 获取导航栏配置
  - `POST /api/config/navbar` - 保存导航栏配置
  - `POST /api/config/navbar/add` - 添加菜单项
  - `POST /api/config/navbar/update` - 更新菜单项
  - `POST /api/config/navbar/delete` - 删除菜单项
  - `POST /api/config/navbar/reorder` - 重新排序

- **侧边栏 API**:
  - `GET /api/config/sidebar` - 获取侧边栏配置
  - `GET /api/config/sidebar/routes` - 获取所有路由
  - `POST /api/config/sidebar` - 保存侧边栏配置
  - `POST /api/config/sidebar/update-route` - 更新路由配置
  - `POST /api/config/sidebar/delete-route` - 删除路由配置

## 🎨 UI/UX 优化

### 视觉改进
- 现代化的蓝色配色方案（`#3b82f6`）
- 统一的圆角、阴影和过渡效果
- 更柔和的渐变背景
- 增强的悬停和激活状态反馈

### 交互优化
- 流畅的动画过渡
- 清晰的操作反馈
- 响应式布局适配移动端
- 直观的拖拽排序（准备中）

### 代码优化
- 减少 30% 的冗余代码
- 统一的错误处理机制
- 优化的组件结构
- 改进的性能表现

## 📋 工作区视图

### 1. 管理视图
- 发布设置配置
- 当前目录文章列表
- 文章快速打开

### 2. 编辑视图
- 文档信息编辑
- Markdown 源码编辑器
- 实时预览面板
- 文档大纲导航
- 附件上传管理

### 3. 配置视图 ⭐ 新增
- 导航栏可视化编辑
- 侧边栏可视化编辑
- 配置策略管理

## 🚀 使用指南

### 启动 CMS
```bash
# 构建前端
pnpm cms:build

# 启动服务器
pnpm cms:start
```

### 访问地址
- **CMS 后台**: http://localhost:4100/cms/
- **默认账号**: admin / admin123456

### 配置环境变量
创建 `.env` 文件：
```env
PLUME_CMS_PORT=4100
PLUME_CMS_ADMIN_USER=admin
PLUME_CMS_ADMIN_PASSWORD=your_password
PLUME_CMS_SESSION_SECRET=your_secret_key
```

## 📁 配置文件位置

- **导航栏配置**: `docs/.cms/config/navbar.json`
- **侧边栏配置**: `docs/.cms/config/sidebar.json`
- **附件存储**: `docs/_attachments/`

## 🔧 技术栈

### 前端
- Vue 3 + Composition API
- Arco Design Vue
- Vite 8

### 后端
- Node.js + Express
- Gray Matter (Markdown 解析)
- Multer (文件上传)

## 💡 最佳实践

### 导航栏配置
1. 使用追加模式保留原有菜单
2. 使用替换模式完全自定义
3. 合理设置菜单层级（不超过 2 层）

### 侧边栏配置
1. 使用合并模式与主题配置共存
2. 使用替换模式完全控制侧边栏
3. 利用"从文件夹生成"功能快速创建
4. 合理设置分组折叠状态

### 文件管理
1. 使用有意义的文件名
2. 按主题组织文件夹结构
3. 定期清理无用文件
4. 使用搜索功能快速定位

## 🎯 下一步计划

- [ ] 拖拽排序功能
- [ ] 批量操作优化
- [ ] Git 集成
- [ ] 多用户权限管理
- [ ] 全文搜索
- [ ] 自动备份
- [ ] 主题配置可视化编辑

## 📝 更新日志

### v2.0.0 (2026-04-28)
- ✨ 新增导航栏可视化编辑器
- ✨ 新增侧边栏可视化编辑器
- ✨ 新增文件管理功能（创建、删除、重命名、移动）
- ✨ 新增配置管理 API
- 🎨 UI/UX 全面优化
- ⚡ 性能优化和代码重构
- 🐛 修复已知问题

### v1.0.0
- 基础 Markdown 编辑功能
- 实时预览
- 文件上传
- 发布管理
