<script setup>
import {
  IconApps,
  IconCheckCircleFill,
  IconCopy,
  IconEdit,
  IconEye,
  IconFile,
  IconFolder,
  IconInfoCircle,
  IconMenuFold,
  IconMenuUnfold,
  IconPlus,
  IconPoweroff,
  IconRefresh,
  IconSafe,
  IconSearch,
  IconSettings,
  IconUpload,
  IconUser,
} from '@arco-design/web-vue/es/icon';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import MarkdownRichEditor from './components/MarkdownRichEditor.vue';
import PlumeRuntimePreview from './components/PlumeRuntimePreview.vue';
import ConfigManager from './components/ConfigManager.vue';

const API_BASE = import.meta.env.DEV ? '/cms/api' : 'api';
const UPLOAD_ROOT_NAME = '_attachments';
const SCROLL_SYNC_KEY = 'plume-cms-scroll-sync';
const WORKSPACE_VIEW_KEY = 'plume-cms-workspace-view';
const PREVIEW_VISIBLE_KEY = 'plume-cms-preview-visible';
const OUTLINE_VISIBLE_KEY = 'plume-cms-outline-visible';
const MOBILE_COMPOSER_PANES = {
  editor: 'editor',
  preview: 'preview',
};
const WORKSPACE_VIEWS = {
  manage: 'manage',
  editor: 'editor',
  config: 'config',
};

const TEXT = {
  pageTitle: 'Plume 内容后台',
  pageSubtitle: '纯源码 Markdown 写作，预览独立显示，上传资源按文章路径镜像存放。',
  loginTitle: '登录后台',
  loginSubtitle: '进入目录管理、Markdown 写作与实时预览工作台。',
  username: '用户名',
  password: '密码',
  usernamePlaceholder: 'admin',
  passwordPlaceholder: '请输入后台密码',
  loginButton: '登录',
  logoutButton: '退出登录',
  loginSuccess: '登录成功。',
  logoutSuccess: '已退出登录。',
  newDraft: '新建草稿',
  publish: '保存并发布',
  publishSuccess: '文章已保存，侧边栏配置已同步。',
  publishSettings: '发布设置',
  folder: '发布目录',
  sidebarRouteBase: '侧边栏路由前缀',
  sidebarGroup: '侧边栏分组名称',
  sidebarCollapsed: '侧边栏默认折叠',
  currentFolderArticles: '当前目录文章',
  searchPlaceholder: '搜索标题或文件名',
  articleTitle: '文章标题',
  fileName: '文件名',
  sidebarTitle: '侧边栏显示名称',
  route: '文章路由',
  routePending: '保存后生成',
  copy: '复制',
  insertLink: '插入链接',
  copyPath: '复制路径',
  uploadHint: '上传按钮已内置在编辑器工具栏中，上传后会按当前 md 路径镜像存放并插入到光标位置。',
  uploadPathCopied: '附件路径已复制。',
  routeCopied: '文章路由已复制。',
  previewPanelTitle: '实时预览',
  previewLoading: '渲染中',
  previewReady: '已同步',
  previewErrorState: '预览异常',
  previewFallbackTitle: 'Plume 实时预览',
  workspaceManage: '管理',
  workspaceEditor: '编辑',
  workspaceConfig: '配置',
  workspaceManageHint: '目录与发布配置',
  workspaceEditorHint: '源码编辑与预览',
  workspaceConfigHint: '导航栏与侧边栏配置',
  currentFolderLabel: '当前目录',
  folderPending: '未选择',
  titlePlaceholder: '请输入文章标题',
  fileNamePlaceholder: '例如：01.示例文章.md',
  sidebarTitlePlaceholder: '默认使用文章标题',
  loadedArticle: '已载入：{file}',
  selectFolderFirst: '请先选择发布目录。',
  titleOrFileFirst: '请先填写文章标题或文件名，再上传附件。',
  titleRequired: '请先填写文章标题。',
  clipboardFailed: '复制失败，请检查浏览器权限。',
  requestFailed: '请求失败。',
  invalidServerResponse: '服务端返回了无法解析的内容。',
  articleListEmpty: '当前目录暂无文章',
  recentUploads: '最近上传',
  noRecentUploads: '还没有最近上传的附件',
  shellBrand: 'Plume CMS',
  shellHint: '内容工作台',
  shellOverview: '目录管理、源码编辑、独立预览和资源上传都在同一个后台里完成。',
  refreshPreview: '刷新预览',
};

const editorRef = ref(null);
const previewScrollRef = ref(null);
const syncScrollEnabled = ref(true);
const mobileComposerPane = ref(MOBILE_COMPOSER_PANES.editor);
const editorFullscreen = ref(false);
const workspaceView = ref(WORKSPACE_VIEWS.editor);
const shellCollapsed = ref(false);
const isMobile = ref(false);
const previewVisible = ref(false);
const outlineVisible = ref(false);
let previewTimer = null;
let scrollReleaseFrame = 0;
let scrollSetupFrame = 0;
let scrollSyncSource = '';
let removeEditorScrollListener = null;
let removePreviewScrollListener = null;

const state = reactive({
  loading: false,
  authenticated: false,
  loginForm: {
    username: 'admin',
    password: '',
  },
  notice: {
    type: 'info',
    message: '',
  },
  uploadFeedback: {
    type: '',
    message: '',
  },
  directoryTree: [],
  fileTree: [],
  articleList: [],
  articleFilter: '',
  article: createDraft(),
  preview: {
    html: '',
    srcdoc: '',
    title: '',
    loading: false,
    error: '',
  },
  fileManager: {
    showCreateFileDialog: false,
    showDeleteFileDialog: false,
    showDeleteFolderDialog: false,
    showCreateFolderDialog: false,
    newFileName: '',
    newFileTitle: '',
    newFolderName: '',
    newFolderTargetDir: '',
    deletingFilePath: '',
    deletingFolderPath: '',
    createFileTargetDir: '',
  },
});

function createDraft(targetDir = '') {
  return {
    targetDir,
    title: '',
    fileName: '',
    autoFileName: true,
    createTime: nowTimestamp(),
    sidebarTitle: '',
    sidebarRouteBase: '',
    sidebarGroupText: '',
    sidebarCollapsed: false,
    content: '',
    route: '',
    filePath: '',
    recentUploads: [],
  };
}

function nowTimestamp() {
  const date = new Date();
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  const hour = `${date.getHours()}`.padStart(2, '0');
  const minute = `${date.getMinutes()}`.padStart(2, '0');
  const second = `${date.getSeconds()}`.padStart(2, '0');
  return `${year}/${month}/${day} ${hour}:${minute}:${second}`;
}

function formatText(template, params = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? '');
}

function setNotice(message, type = 'info') {
  state.notice = { message, type };
}

function clearNotice() {
  state.notice = { message: '', type: 'info' };
}

function setUploadFeedback(message, type = 'info') {
  state.uploadFeedback = { message, type };
}

function clearUploadFeedback() {
  state.uploadFeedback = { message: '', type: '' };
}

async function request(endpoint, options = {}) {
  const init = {
    method: options.method || 'GET',
    credentials: 'include',
    headers: options.formData ? {} : { 'Content-Type': 'application/json' },
  };

  if (options.body !== undefined && !options.formData) {
    init.body = JSON.stringify(options.body);
  }

  if (options.formData) {
    init.body = options.formData;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, init);
  const payload = await response.json().catch(() => ({ ok: false, message: TEXT.invalidServerResponse }));

  if (!response.ok || payload.ok === false) {
    if (response.status === 401) {
      state.authenticated = false;
    }

    throw new Error(payload.message || TEXT.requestFailed);
  }

  return payload;
}

function flattenDirectoryTree(nodes, depth = 0, result = []) {
  for (const node of nodes) {
    result.push({
      value: node.value,
      label: `${'  '.repeat(depth)}${node.label}`,
      rawLabel: node.label,
    });

    if (Array.isArray(node.children) && node.children.length > 0) {
      flattenDirectoryTree(node.children, depth + 1, result);
    }
  }

  return result;
}

function buildOutline(content = '') {
  const lines = String(content || '').split('\n');
  const headings = [];
  let inCodeBlock = false;

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inCodeBlock = !inCodeBlock;
      return;
    }

    if (inCodeBlock) {
      return;
    }

    const match = line.match(/^(#{1,6})\s+(.*)$/);
    if (!match) {
      return;
    }

    headings.push({
      depth: match[1].length,
      line: index + 1,
      text: match[2].trim() || `标题 ${index + 1}`,
    });
  });

  return headings;
}

const directoryOptions = computed(() => flattenDirectoryTree(state.directoryTree));
const filteredArticles = computed(() => {
  const keyword = state.articleFilter.trim().toLowerCase();

  if (!keyword) {
    return state.articleList;
  }

  return state.articleList.filter((item) => {
    return item.title.toLowerCase().includes(keyword) || item.fileName.toLowerCase().includes(keyword);
  });
});
const workspaceTabs = computed(() => ([
  {
    value: WORKSPACE_VIEWS.manage,
    label: TEXT.workspaceManage,
    hint: TEXT.workspaceManageHint,
    icon: IconSettings,
  },
  {
    value: WORKSPACE_VIEWS.editor,
    label: TEXT.workspaceEditor,
    hint: TEXT.workspaceEditorHint,
    icon: IconEdit,
  },
  {
    value: WORKSPACE_VIEWS.config,
    label: TEXT.workspaceConfig,
    hint: TEXT.workspaceConfigHint,
    icon: IconMenuUnfold,
  },
]));
const currentWorkspaceMeta = computed(() => {
  return workspaceTabs.value.find((item) => item.value === workspaceView.value) || workspaceTabs.value[0];
});
const previewTitle = computed(() => state.preview.title || state.article.title || TEXT.previewFallbackTitle);
const previewFrontmatter = computed(() => buildPreviewPayload().frontmatter);
const currentFolderLabel = computed(() => {
  if (!state.article.targetDir) {
    return TEXT.folderPending;
  }

  return getDirectoryLabel(state.article.targetDir) || state.article.targetDir;
});
const articleCount = computed(() => state.articleList.length);
const recentUploadCount = computed(() => state.article.recentUploads.length);
const noticeClass = computed(() => `is-${state.notice.type}`);
const previewStatusClass = computed(() => {
  if (state.preview.error) {
    return 'is-danger';
  }

  if (state.preview.loading) {
    return 'is-warning';
  }

  return 'is-success';
});
const previewStatusText = computed(() => {
  if (state.preview.error) {
    return TEXT.previewErrorState;
  }

  return state.preview.loading ? TEXT.previewLoading : TEXT.previewReady;
});
const outlineItems = computed(() => buildOutline(state.article.content));
const hasEditorRail = computed(() => previewVisible.value || outlineVisible.value);
const canSyncScroll = computed(() => previewVisible.value && !isMobile.value);
const isMobileEditorPaneVisible = computed(() => {
  if (!isMobile.value) {
    return true;
  }

  if (!previewVisible.value) {
    return true;
  }

  return mobileComposerPane.value === MOBILE_COMPOSER_PANES.editor;
});
const isMobilePreviewPaneVisible = computed(() => {
  if (!previewVisible.value) {
    return false;
  }

  return !isMobile.value || mobileComposerPane.value === MOBILE_COMPOSER_PANES.preview;
});
const attachmentStoragePath = computed(() => {
  const targetDir = state.article.targetDir ? state.article.targetDir.replace(/\\/g, '/') : '';
  const fileName = (state.article.fileName.trim() || buildDefaultFileName(state.article.title)).replace(/\\/g, '/');
  const articleName = fileName.replace(/\.md$/i, '') || 'untitled';

  if (!targetDir) {
    return `${UPLOAD_ROOT_NAME}/<目录>/<文章名>/`;
  }

  return `${UPLOAD_ROOT_NAME}/${targetDir}/${articleName}/`;
});

function getDirectoryLabel(targetDir) {
  return directoryOptions.value.find((item) => item.value === targetDir)?.rawLabel || targetDir.split('/').pop() || '';
}

function buildDefaultSidebarRouteBase(targetDir) {
  return targetDir ? `/${targetDir.replace(/\\/g, '/')}/` : '';
}

function buildDefaultFileName(title) {
  const safeName = String(title || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .trim();

  return safeName ? `${safeName}.md` : 'untitled.md';
}

function buildPreviewPayload() {
  const targetDir = state.article.targetDir || 'preview';
  const fileName = state.article.fileName.trim() || buildDefaultFileName(state.article.title);

  return {
    content: state.article.content || '',
    frontmatter: {
      title: state.article.title.trim() || TEXT.previewFallbackTitle,
      sidebarTitle: state.article.sidebarTitle.trim() || state.article.title.trim() || TEXT.previewFallbackTitle,
      createTime: state.article.createTime || nowTimestamp(),
      article: true,
      draft: false,
    },
    filePathRelative: `${targetDir}/${fileName}`,
  };
}

function persistWorkspaceView(nextView) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(WORKSPACE_VIEW_KEY, nextView);
}

function restoreWorkspaceView() {
  if (typeof window === 'undefined') return;
  const savedView = window.localStorage.getItem(WORKSPACE_VIEW_KEY);
  if (savedView && Object.values(WORKSPACE_VIEWS).includes(savedView)) {
    workspaceView.value = savedView;
  }
}

function persistScrollSync(enabled) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SCROLL_SYNC_KEY, enabled ? '1' : '0');
}

function restoreScrollSync() {
  if (typeof window === 'undefined') return;
  const savedValue = window.localStorage.getItem(SCROLL_SYNC_KEY);
  if (savedValue === '0' || savedValue === '1') {
    syncScrollEnabled.value = savedValue === '1';
  }
}

function persistPreviewVisible(visible) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PREVIEW_VISIBLE_KEY, visible ? '1' : '0');
}

function restorePreviewVisible() {
  if (typeof window === 'undefined') return;
  const savedValue = window.localStorage.getItem(PREVIEW_VISIBLE_KEY);
  if (savedValue === '0' || savedValue === '1') {
    previewVisible.value = savedValue === '1';
  }
}

function persistOutlineVisible(visible) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(OUTLINE_VISIBLE_KEY, visible ? '1' : '0');
}

function restoreOutlineVisible() {
  if (typeof window === 'undefined') return;
  const savedValue = window.localStorage.getItem(OUTLINE_VISIBLE_KEY);
  if (savedValue === '0' || savedValue === '1') {
    outlineVisible.value = savedValue === '1';
  }
}

function syncViewport() {
  if (typeof window === 'undefined') return;
  const nextIsMobile = window.innerWidth <= 960;
  if (isMobile.value !== nextIsMobile) {
    isMobile.value = nextIsMobile;
    if (!nextIsMobile) {
      mobileComposerPane.value = MOBILE_COMPOSER_PANES.editor;
    }
  }
  scheduleScrollSyncSetup();
}

function setWorkspaceView(nextView) {
  if (!Object.values(WORKSPACE_VIEWS).includes(nextView)) return;
  workspaceView.value = nextView;
  persistWorkspaceView(nextView);
  if (nextView === WORKSPACE_VIEWS.editor) {
    nextTick(() => editorRef.value?.focusEditor?.());
  }
}

function getScrollRatio(element) {
  if (!element) {
    return 0;
  }

  const maxScrollTop = element.scrollHeight - element.clientHeight;
  return maxScrollTop > 0 ? element.scrollTop / maxScrollTop : 0;
}

function releaseScrollSync(source) {
  if (typeof window === 'undefined') {
    scrollSyncSource = '';
    return;
  }
  window.cancelAnimationFrame(scrollReleaseFrame);
  scrollReleaseFrame = window.requestAnimationFrame(() => {
    if (scrollSyncSource === source) scrollSyncSource = '';
  });
}

function syncScrollPosition(sourceElement, targetElement, source) {
  if (!syncScrollEnabled.value || !sourceElement || !targetElement) return;
  const targetMaxScrollTop = targetElement.scrollHeight - targetElement.clientHeight;
  if (targetMaxScrollTop <= 0) return;
  scrollSyncSource = source;
  targetElement.scrollTop = getScrollRatio(sourceElement) * targetMaxScrollTop;
  releaseScrollSync(source);
}

function clearScrollSyncListeners() {
  removeEditorScrollListener?.();
  removePreviewScrollListener?.();
  removeEditorScrollListener = null;
  removePreviewScrollListener = null;
  scrollSyncSource = '';
  if (typeof window !== 'undefined') {
    window.cancelAnimationFrame(scrollReleaseFrame);
    window.cancelAnimationFrame(scrollSetupFrame);
  }
}

function syncPreviewToEditor() {
  const editorScrollElement = editorRef.value?.getScrollElement?.();
  const previewScrollElement = previewScrollRef.value;
  if (!editorScrollElement || !previewScrollElement) return;
  syncScrollPosition(editorScrollElement, previewScrollElement, 'editor');
}

function setupScrollSync() {
  clearScrollSyncListeners();
  if (isMobile.value || !previewVisible.value) return;

  const editorScrollElement = editorRef.value?.getScrollElement?.();
  const previewScrollElement = previewScrollRef.value;
  if (!editorScrollElement || !previewScrollElement) return;

  const handleEditorScroll = () => {
    if (!syncScrollEnabled.value || scrollSyncSource === 'preview') return;
    syncScrollPosition(editorScrollElement, previewScrollElement, 'editor');
  };

  const handlePreviewScroll = () => {
    if (!syncScrollEnabled.value || scrollSyncSource === 'editor') return;
    syncScrollPosition(previewScrollElement, editorScrollElement, 'preview');
  };

  editorScrollElement.addEventListener('scroll', handleEditorScroll, { passive: true });
  previewScrollElement.addEventListener('scroll', handlePreviewScroll, { passive: true });

  removeEditorScrollListener = () => editorScrollElement.removeEventListener('scroll', handleEditorScroll);
  removePreviewScrollListener = () => previewScrollElement.removeEventListener('scroll', handlePreviewScroll);

  if (syncScrollEnabled.value) syncPreviewToEditor();
}

function scheduleScrollSyncSetup() {
  if (typeof window === 'undefined') return;
  window.cancelAnimationFrame(scrollSetupFrame);
  nextTick(() => {
    scrollSetupFrame = window.requestAnimationFrame(() => {
      scrollSetupFrame = window.requestAnimationFrame(() => setupScrollSync());
    });
  });
}

function handleEditorReady() {
  scheduleScrollSyncSetup();
}

function togglePreviewVisible() {
  previewVisible.value = !previewVisible.value;

  if (!previewVisible.value && mobileComposerPane.value === MOBILE_COMPOSER_PANES.preview) {
    mobileComposerPane.value = MOBILE_COMPOSER_PANES.editor;
  }

  if (previewVisible.value) {
    schedulePreview(0);
  }
}

function toggleOutlineVisible() {
  outlineVisible.value = !outlineVisible.value;
}

function showMobilePreviewPane() {
  if (!isMobile.value) {
    return;
  }

  if (!previewVisible.value) {
    previewVisible.value = true;
  }

  mobileComposerPane.value = MOBILE_COMPOSER_PANES.preview;
  schedulePreview(0);
}

function showMobileEditorPane() {
  if (!isMobile.value) {
    return;
  }

  mobileComposerPane.value = MOBILE_COMPOSER_PANES.editor;

  nextTick(() => {
    editorRef.value?.focusEditor?.();
  });
}

function handleEditorFullscreenChange(nextValue) {
  editorFullscreen.value = Boolean(nextValue);
  scheduleScrollSyncSetup();
}

function jumpToHeading(item) {
  if (!item?.line) {
    return;
  }

  editorRef.value?.scrollToLine?.(item.line);

  if (isMobile.value) {
    mobileComposerPane.value = MOBILE_COMPOSER_PANES.editor;
  }
}

function toggleShellCollapsed() {
  shellCollapsed.value = !shellCollapsed.value;
}

function setDocumentScrollLocked(locked) {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.style.overflow = locked ? 'hidden' : '';
  document.body.style.overflow = locked ? 'hidden' : '';
}

function appendMarkdown(markdown) {
  if (editorRef.value?.insertMarkdown) {
    editorRef.value.insertMarkdown(markdown);
    return;
  }

  const currentValue = state.article.content || '';
  state.article.content = `${currentValue}${currentValue && !currentValue.endsWith('\n') ? '\n' : ''}${markdown}`;
}

function isImageAttachment(fileName = '') {
  return /\.(png|jpe?g|gif|svg|webp|bmp|avif)$/i.test(fileName);
}

function getAttachmentMarkdownPath(file) {
  return file?.relativeMarkdownPath || file?.markdownPath || file?.publicPath || '';
}

function getAttachmentMarkdownTarget(file) {
  const targetPath = getAttachmentMarkdownPath(file);
  return targetPath ? `<${targetPath}>` : '';
}

function buildAttachmentMarkdown(file) {
  const target = getAttachmentMarkdownTarget(file);

  if (!target) {
    return '';
  }

  if (isImageAttachment(file?.name || '')) {
    return `![${file.name}](${target})`;
  }

  return `[${file.name}](${target})`;
}

function schedulePreview(delay = 240) {
  if (!state.authenticated || !previewVisible.value) {
    return;
  }

  if (previewTimer) {
    clearTimeout(previewTimer);
  }

  previewTimer = setTimeout(() => {
    previewTimer = null;
    renderPreview();
  }, delay);
}

async function renderPreview() {
  if (!state.authenticated) {
    return;
  }

  state.preview.loading = true;
  state.preview.error = '';

  try {
    const data = await request('/preview/render', {
      method: 'POST',
      body: buildPreviewPayload(),
    });

    state.preview.html = data.preview?.html || '';
    state.preview.srcdoc = data.preview?.srcdoc || '';
    state.preview.title = data.preview?.title || '';
  } catch (error) {
    state.preview.error = error.message;
  } finally {
    state.preview.loading = false;
  }
}

async function bootstrap() {
  state.loading = true;

  try {
    const data = await request('/bootstrap');
    state.authenticated = Boolean(data.authenticated);
    state.directoryTree = data.directoryTree || [];

    if (!state.article.targetDir && directoryOptions.value.length > 0) {
      const firstDir = directoryOptions.value[0].value;
      state.article.targetDir = firstDir;
      state.article.sidebarRouteBase = buildDefaultSidebarRouteBase(firstDir);
      state.article.sidebarGroupText = getDirectoryLabel(firstDir);
    }

    if (state.authenticated) {
      await Promise.all([loadArticles(), loadFileTree()]);
      if (previewVisible.value) {
        schedulePreview(0);
      }
    }
  } catch (error) {
    setNotice(error.message, 'error');
  } finally {
    state.loading = false;
  }
}

async function loadFileTree() {
  try {
    const data = await request('/content/file-tree');
    state.fileTree = data.fileTree || [];
  } catch (error) {
    console.error('Failed to load file tree:', error);
  }
}

async function login() {
  clearNotice();

  try {
    await request('/auth/login', {
      method: 'POST',
      body: state.loginForm,
    });

    state.authenticated = true;
    setNotice(TEXT.loginSuccess, 'success');
    await loadArticles();

    if (previewVisible.value) {
      schedulePreview(0);
    }
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' });
  } finally {
    state.authenticated = false;
    setNotice(TEXT.logoutSuccess, 'info');
  }
}

async function loadArticles() {
  if (!state.article.targetDir) {
    state.articleList = [];
    return;
  }

  const data = await request(`/content/articles?dir=${encodeURIComponent(state.article.targetDir)}`);
  state.articleList = data.items || [];
}

function resetDraft() {
  const targetDir = state.article.targetDir;
  const nextDraft = createDraft(targetDir);
  nextDraft.sidebarRouteBase = buildDefaultSidebarRouteBase(targetDir);
  nextDraft.sidebarGroupText = getDirectoryLabel(targetDir);
  state.article = nextDraft;
  clearUploadFeedback();
  setWorkspaceView(WORKSPACE_VIEWS.editor);

  if (previewVisible.value) {
    schedulePreview(0);
  }
}

async function openArticle(articlePath) {
  try {
    const data = await request(`/content/article?path=${encodeURIComponent(articlePath)}`);
    const article = data.article;

    state.article = {
      ...createDraft(article.directory),
      targetDir: article.directory,
      title: article.frontmatter?.title || '',
      fileName: article.fileName || '',
      autoFileName: false,
      createTime: article.frontmatter?.createTime || nowTimestamp(),
      sidebarTitle: article.frontmatter?.sidebarTitle || article.frontmatter?.title || '',
      sidebarRouteBase: buildDefaultSidebarRouteBase(article.directory),
      sidebarGroupText: getDirectoryLabel(article.directory),
      sidebarCollapsed: false,
      content: article.content || '',
      route: article.route || '',
      filePath: article.path || '',
      recentUploads: [],
    };

    clearUploadFeedback();
    setNotice(formatText(TEXT.loadedArticle, { file: article.fileName }), 'success');
    setWorkspaceView(WORKSPACE_VIEWS.editor);

    if (previewVisible.value) {
      schedulePreview(0);
    }
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function handleTitleInput(value) {
  state.article.title = value;

  if (state.article.autoFileName) {
    state.article.fileName = buildDefaultFileName(value);
  }

  if (!state.article.sidebarTitle.trim()) {
    state.article.sidebarTitle = value;
  }

  if (previewVisible.value) {
    schedulePreview();
  }
}

function handleFileNameInput(value) {
  state.article.fileName = value;
  state.article.autoFileName = false;

  if (previewVisible.value) {
    schedulePreview();
  }
}

async function uploadFiles(files, options = {}) {
  setUploadFeedback(`正在上传 ${files.length} 个文件...`, 'uploading');

  if (!state.article.targetDir) {
    setUploadFeedback(TEXT.selectFolderFirst, 'error');
    throw new Error(TEXT.selectFolderFirst);
  }

  if (!state.article.fileName.trim() && !state.article.title.trim()) {
    setUploadFeedback(TEXT.titleOrFileFirst, 'error');
    throw new Error(TEXT.titleOrFileFirst);
  }

  const formData = new FormData();
  formData.append('targetDir', state.article.targetDir);
  formData.append('articleFileName', state.article.fileName || state.article.title);

  for (const file of files) {
    formData.append('files', file);
  }

  const data = await request('/content/upload', {
    method: 'POST',
    formData,
  });

  const uploadedFiles = data.files || [];
  state.article.recentUploads = [...uploadedFiles, ...state.article.recentUploads]
    .filter((item, index, array) => array.findIndex((target) => target.previewPath === item.previewPath) === index)
    .slice(0, 12);

  if (options.insertIntoEditor) {
    const markdown = uploadedFiles
      .map((file) => buildAttachmentMarkdown(file))
      .filter(Boolean)
      .join('\n');

    if (markdown) {
      appendMarkdown(markdown);
    }

    if (previewVisible.value) {
      schedulePreview(0);
    }
  }

  if (uploadedFiles.length > 0) {
    const samplePath = getAttachmentMarkdownPath(uploadedFiles[0]);
    setUploadFeedback(
      `上传成功，已写入 ${uploadedFiles.length} 个文件，并插入编辑器。${samplePath ? ` 示例路径：${samplePath}` : ''}`,
      'success',
    );
  } else {
    setUploadFeedback('上传完成，但服务端没有返回文件信息。', 'error');
  }

  return uploadedFiles;
}

async function handleEditorUpload(files) {
  if (!Array.isArray(files) || files.length === 0) {
    return;
  }

  try {
    await uploadFiles(files, { insertIntoEditor: true });
    setNotice(`已上传 ${files.length} 个附件，并插入到正文中。`, 'success');
  } catch (error) {
    setUploadFeedback(error.message, 'error');
    setNotice(error.message, 'error');
  }
}

async function copyText(value, successMessage) {
  try {
    await navigator.clipboard.writeText(value);
    setNotice(successMessage, 'success');
  } catch {
    setNotice(TEXT.clipboardFailed, 'error');
  }
}

function openAssetPreview(file) {
  const previewTarget = file.previewPath || file.publicPath || file.markdownPath;

  if (previewTarget) {
    window.open(previewTarget, '_blank', 'noopener,noreferrer');
  }
}

async function publishArticle() {
  clearNotice();

  try {
    if (!state.article.targetDir) {
      throw new Error(TEXT.selectFolderFirst);
    }

    if (!state.article.title.trim()) {
      throw new Error(TEXT.titleRequired);
    }

    if (!state.article.fileName.trim()) {
      state.article.fileName = buildDefaultFileName(state.article.title);
    }

    if (!state.article.sidebarRouteBase.trim()) {
      state.article.sidebarRouteBase = buildDefaultSidebarRouteBase(state.article.targetDir);
    }

    if (!state.article.sidebarGroupText.trim()) {
      state.article.sidebarGroupText = getDirectoryLabel(state.article.targetDir);
    }

    const payload = {
      targetDir: state.article.targetDir,
      fileName: state.article.fileName,
      title: state.article.title.trim(),
      frontmatter: {
        title: state.article.title.trim(),
        createTime: state.article.createTime || nowTimestamp(),
        article: true,
        draft: false,
        sidebarTitle: state.article.sidebarTitle.trim() || state.article.title.trim(),
      },
      content: state.article.content || '',
      sidebar: {
        sourceDir: state.article.targetDir,
        routeBase: state.article.sidebarRouteBase.trim(),
        groupText: state.article.sidebarGroupText.trim(),
        collapsed: state.article.sidebarCollapsed,
      },
    };

    const data = await request('/content/publish', {
      method: 'POST',
      body: payload,
    });

    state.article.route = data.article?.route || '';
    state.article.filePath = data.article?.filePath || '';
    setNotice(TEXT.publishSuccess, 'success');
    await loadArticles();

    if (previewVisible.value) {
      schedulePreview(0);
    }
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function showCreateFileDialog(targetDir) {
  state.fileManager.createFileTargetDir = targetDir || state.article.targetDir || '';
  state.fileManager.newFileName = '';
  state.fileManager.newFileTitle = '';
  state.fileManager.showCreateFileDialog = true;
}

async function createNewFile() {
  try {
    if (!state.fileManager.newFileName.trim() && !state.fileManager.newFileTitle.trim()) {
      throw new Error('请输入文件名或标题。');
    }

    const data = await request('/content/create-file', {
      method: 'POST',
      body: {
        targetDir: state.fileManager.createFileTargetDir,
        fileName: state.fileManager.newFileName.trim(),
        title: state.fileManager.newFileTitle.trim(),
        content: '',
      },
    });

    setNotice(`文件创建成功: ${data.file.fileName}`, 'success');
    state.fileManager.showCreateFileDialog = false;
    await Promise.all([loadArticles(), loadFileTree()]);
    await openArticle(data.file.filePath);
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function showCreateFolderDialog(targetDir) {
  state.fileManager.newFolderTargetDir = targetDir || state.article.targetDir || '';
  state.fileManager.newFolderName = '';
  state.fileManager.showCreateFolderDialog = true;
}

async function createNewFolder() {
  try {
    if (!state.fileManager.newFolderName.trim()) {
      throw new Error('请输入文件夹名称。');
    }

    await request('/content/create-folder', {
      method: 'POST',
      body: {
        targetDir: state.fileManager.newFolderTargetDir,
        folderName: state.fileManager.newFolderName.trim(),
      },
    });

    setNotice('文件夹创建成功', 'success');
    state.fileManager.showCreateFolderDialog = false;
    await Promise.all([loadArticles(), loadFileTree()]);
    const data = await request('/bootstrap');
    state.directoryTree = data.directoryTree || [];
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function showDeleteFileDialog(filePath) {
  state.fileManager.deletingFilePath = filePath;
  state.fileManager.showDeleteFileDialog = true;
}

async function deleteSelectedFile() {
  try {
    await request('/content/delete-file', {
      method: 'POST',
      body: { filePath: state.fileManager.deletingFilePath },
    });

    setNotice('文件删除成功', 'success');
    state.fileManager.showDeleteFileDialog = false;
    await Promise.all([loadArticles(), loadFileTree()]);
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

function showDeleteFolderDialog(folderPath) {
  state.fileManager.deletingFolderPath = folderPath;
  state.fileManager.showDeleteFolderDialog = true;
}

async function deleteSelectedFolder() {
  try {
    await request('/content/delete-folder', {
      method: 'POST',
      body: { folderPath: state.fileManager.deletingFolderPath },
    });

    setNotice('文件夹删除成功', 'success');
    state.fileManager.showDeleteFolderDialog = false;
    await Promise.all([loadArticles(), loadFileTree()]);
    const data = await request('/bootstrap');
    state.directoryTree = data.directoryTree || [];
  } catch (error) {
    setNotice(error.message, 'error');
  }
}

watch(
  () => state.article.targetDir,
  async (nextValue, previousValue) => {
    if (!nextValue || !state.authenticated) {
      return;
    }

    if (nextValue !== previousValue) {
      state.article.sidebarRouteBase = buildDefaultSidebarRouteBase(nextValue);
      state.article.sidebarGroupText = getDirectoryLabel(nextValue);
      clearUploadFeedback();
    }

    await loadArticles();

    if (previewVisible.value) {
      schedulePreview();
    }
  },
);

watch(
  () => [state.article.content, state.article.title, state.article.fileName, state.article.sidebarTitle],
  () => {
    if (previewVisible.value) {
      schedulePreview();
    }
  },
);

watch(syncScrollEnabled, (enabled) => {
  persistScrollSync(enabled);
  scheduleScrollSyncSetup();
});

watch(previewVisible, (visible) => {
  persistPreviewVisible(visible);

  if (!visible && mobileComposerPane.value === MOBILE_COMPOSER_PANES.preview) {
    mobileComposerPane.value = MOBILE_COMPOSER_PANES.editor;
  }

  if (visible) {
    schedulePreview(0);
  }

  scheduleScrollSyncSetup();
});

watch(outlineVisible, (visible) => {
  persistOutlineVisible(visible);
});

watch(
  () => [state.preview.html, state.preview.srcdoc],
  () => {
    scheduleScrollSyncSetup();
  },
);

watch(editorFullscreen, (nextValue) => {
  setDocumentScrollLocked(nextValue);
});

onMounted(() => {
  restoreWorkspaceView();
  restoreScrollSync();
  restorePreviewVisible();
  restoreOutlineVisible();
  syncViewport();
  window.addEventListener('resize', syncViewport, { passive: true });
  bootstrap();
});

onBeforeUnmount(() => {
  if (previewTimer) {
    clearTimeout(previewTimer);
    previewTimer = null;
  }

  clearScrollSyncListeners();
  setDocumentScrollLocked(false);

  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncViewport);
  }
});

// FileTreeNode component
const FileTreeNode = {
  name: 'FileTreeNode',
  props: {
    node: Object,
    filter: String,
    activePath: String,
  },
  emits: ['open-file', 'create-file', 'create-folder', 'delete-file', 'delete-folder'],
  setup(props, { emit }) {
    const expanded = ref(true);

    const isVisible = computed(() => {
      if (!props.filter) return true;
      const keyword = props.filter.toLowerCase();

      function matchesNode(node) {
        if (node.type === 'file') {
          return node.name.toLowerCase().includes(keyword) || node.label.toLowerCase().includes(keyword);
        }
        if (node.type === 'directory') {
          return node.children.some(matchesNode);
        }
        return false;
      }

      return matchesNode(props.node);
    });

    const visibleChildren = computed(() => {
      if (!props.node.children) return [];
      if (!props.filter) return props.node.children;

      const keyword = props.filter.toLowerCase();
      return props.node.children.filter(child => {
        if (child.type === 'file') {
          return child.name.toLowerCase().includes(keyword) || child.label.toLowerCase().includes(keyword);
        }
        if (child.type === 'directory') {
          return child.children.some(node => {
            if (node.type === 'file') {
              return node.name.toLowerCase().includes(keyword) || node.label.toLowerCase().includes(keyword);
            }
            return false;
          });
        }
        return false;
      });
    });

    watch(() => props.filter, (newFilter) => {
      if (newFilter) {
        expanded.value = true;
      }
    });

    function toggleExpanded() {
      expanded.value = !expanded.value;
    }

    function handleFileClick(path) {
      emit('open-file', path);
    }

    function handleCreateFile(targetDir) {
      emit('create-file', targetDir);
    }

    function handleCreateFolder(targetDir) {
      emit('create-folder', targetDir);
    }

    function handleDeleteFile(filePath) {
      emit('delete-file', filePath);
    }

    function handleDeleteFolder(folderPath) {
      emit('delete-folder', folderPath);
    }

    return {
      expanded,
      isVisible,
      visibleChildren,
      toggleExpanded,
      handleFileClick,
      handleCreateFile,
      handleCreateFolder,
      handleDeleteFile,
      handleDeleteFolder,
    };
  },
  template: `
    <div v-if="isVisible" class="tree-node">
      <div v-if="node.type === 'directory'" class="tree-directory">
        <div class="tree-directory-header-wrapper">
          <button type="button" class="tree-directory-header" @click="toggleExpanded">
            <icon-folder v-if="!expanded" />
            <icon-folder v-else style="opacity: 0.6" />
            <span>{{ node.label }}</span>
            <span class="tree-count">({{ visibleChildren.length }})</span>
          </button>
          <div class="tree-directory-actions">
            <a-button size="mini" type="text" @click.stop="handleCreateFile(node.path)">
              <template #icon><icon-plus /></template>
            </a-button>
            <a-button size="mini" type="text" @click.stop="handleCreateFolder(node.path)">
              <template #icon><icon-folder /></template>
            </a-button>
            <a-button size="mini" type="text" status="danger" @click.stop="handleDeleteFolder(node.path)">
              <template #icon><icon-delete /></template>
            </a-button>
          </div>
        </div>
        <div v-show="expanded" class="tree-directory-children">
          <FileTreeNode
            v-for="child in visibleChildren"
            :key="child.path"
            :node="child"
            :filter="filter"
            :active-path="activePath"
            @open-file="handleFileClick"
            @create-file="handleCreateFile"
            @create-folder="handleCreateFolder"
            @delete-file="handleDeleteFile"
            @delete-folder="handleDeleteFolder"
          />
        </div>
      </div>
      <div v-else class="tree-file-wrapper">
        <button
          type="button"
          class="tree-file"
          :class="{ 'is-active': node.path === activePath }"
          @click="handleFileClick(node.path)"
        >
          <icon-file />
          <span>{{ node.label }}</span>
        </button>
        <a-button size="mini" type="text" status="danger" class="tree-file-delete" @click.stop="handleDeleteFile(node.path)">
          <template #icon><icon-delete /></template>
        </a-button>
      </div>
    </div>
  `,
};
</script>

<template>
  <div class="cms-shell">
    <template v-if="!state.authenticated">
      <section class="login-shell">
        <div class="login-hero">
          <a-tag color="arcoblue" bordered>{{ TEXT.shellHint }}</a-tag>
          <h1>{{ TEXT.pageTitle }}</h1>
          <p>{{ TEXT.shellOverview }}</p>

          <div class="login-hero-grid">
            <div class="login-hero-card">
              <icon-settings />
              <div>
                <strong>目录与发布分区</strong>
                <span>管理视图和编辑视图分开，不再把所有东西挤在一个页面里。</span>
              </div>
            </div>
            <div class="login-hero-card">
              <icon-edit />
              <div>
                <strong>纯源码编辑</strong>
                <span>输入区只保留 Markdown 原文，不在编辑区内做任何渲染。</span>
              </div>
            </div>
            <div class="login-hero-card">
              <icon-upload />
              <div>
                <strong>路径镜像上传</strong>
                <span>附件会按当前文章路径镜像落盘，上传完成后直接插入到光标位置。</span>
              </div>
            </div>
          </div>
        </div>

        <a-card class="login-card" :bordered="false">
          <div class="login-card-header">
            <h2>{{ TEXT.loginTitle }}</h2>
            <p>{{ TEXT.loginSubtitle }}</p>
          </div>

          <div v-if="state.notice.message" class="notice-banner" :class="noticeClass">
            <icon-info-circle />
            <span>{{ state.notice.message }}</span>
          </div>

          <div class="login-form">
            <label class="field-block">
              <span>{{ TEXT.username }}</span>
              <a-input v-model="state.loginForm.username" allow-clear :placeholder="TEXT.usernamePlaceholder">
                <template #prefix>
                  <icon-user />
                </template>
              </a-input>
            </label>

            <label class="field-block">
              <span>{{ TEXT.password }}</span>
              <a-input v-model="state.loginForm.password" type="password" :placeholder="TEXT.passwordPlaceholder" @keydown.enter="login">
                <template #prefix>
                  <icon-safe />
                </template>
              </a-input>
            </label>

            <a-button type="primary" long size="large" @click="login">
              {{ TEXT.loginButton }}
            </a-button>
          </div>
        </a-card>
      </section>
    </template>

    <template v-else>
      <div class="admin-shell" :class="{ 'is-collapsed': shellCollapsed }">
        <aside class="admin-sider">
          <div class="admin-brand">
            <div class="brand-mark">
              <icon-apps />
            </div>
            <div v-show="!shellCollapsed" class="brand-copy">
              <strong>{{ TEXT.shellBrand }}</strong>
              <span>{{ TEXT.pageTitle }}</span>
            </div>
          </div>

          <nav class="admin-nav">
            <button
              v-for="tab in workspaceTabs"
              :key="tab.value"
              type="button"
              class="nav-item"
              :class="{ 'is-active': workspaceView === tab.value }"
              @click="setWorkspaceView(tab.value)"
            >
              <component :is="tab.icon" class="nav-item-icon" />
              <div v-show="!shellCollapsed" class="nav-item-copy">
                <strong>{{ tab.label }}</strong>
                <span>{{ tab.hint }}</span>
              </div>
            </button>
          </nav>

          <div v-show="!shellCollapsed" class="admin-sider-footer">
            <a-tag bordered color="gray">{{ TEXT.currentFolderLabel }}</a-tag>
            <strong>{{ currentFolderLabel }}</strong>
            <p>附件存储目录：{{ attachmentStoragePath }}</p>
          </div>
        </aside>

        <div class="admin-main">
          <header class="admin-header">
            <div class="admin-header-left">
              <a-button type="text" class="collapse-btn" @click="toggleShellCollapsed">
                <template #icon>
                  <component :is="shellCollapsed ? IconMenuUnfold : IconMenuFold" />
                </template>
              </a-button>

              <div class="header-copy">
                <a-breadcrumb>
                  <a-breadcrumb-item>内容后台</a-breadcrumb-item>
                  <a-breadcrumb-item>{{ currentWorkspaceMeta.label }}</a-breadcrumb-item>
                </a-breadcrumb>
                <strong>{{ currentWorkspaceMeta.label }}</strong>
                <span>{{ currentWorkspaceMeta.hint }}</span>
              </div>
            </div>

            <div class="admin-header-actions">
              <a-tag bordered color="arcoblue">{{ currentFolderLabel }}</a-tag>
              <a-button type="primary" @click="resetDraft">
                <template #icon><icon-plus /></template>
                {{ TEXT.newDraft }}
              </a-button>
              <a-button status="success" @click="publishArticle">
                <template #icon><icon-check-circle-fill /></template>
                {{ TEXT.publish }}
              </a-button>
              <a-button @click="logout">
                <template #icon><icon-poweroff /></template>
                {{ TEXT.logoutButton }}
              </a-button>
            </div>
          </header>

          <main class="content-stage">
            <section class="overview-grid">
              <a-card class="overview-card" :bordered="false">
                <div class="overview-stat">
                  <span>{{ TEXT.currentFolderLabel }}</span>
                  <strong>{{ currentFolderLabel }}</strong>
                </div>
              </a-card>
              <a-card class="overview-card" :bordered="false">
                <div class="overview-stat">
                  <span>目录文章</span>
                  <strong>{{ articleCount }}</strong>
                </div>
              </a-card>
              <a-card class="overview-card" :bordered="false">
                <div class="overview-stat">
                  <span>{{ TEXT.recentUploads }}</span>
                  <strong>{{ recentUploadCount }}</strong>
                </div>
              </a-card>
              <a-card class="overview-card" :bordered="false">
                <div class="overview-stat">
                  <span>当前模块</span>
                  <strong>{{ currentWorkspaceMeta.label }}</strong>
                </div>
              </a-card>
            </section>

            <div v-if="state.notice.message" class="notice-banner workspace-notice" :class="noticeClass">
              <icon-info-circle />
              <span>{{ state.notice.message }}</span>
            </div>

            <section v-show="workspaceView === WORKSPACE_VIEWS.manage" class="workspace-grid workspace-manage-grid">
              <a-card class="panel-card" :bordered="false">
                <div class="panel-header">
                  <div class="panel-title">
                    <icon-settings />
                    <div>
                      <h3>{{ TEXT.publishSettings }}</h3>
                      <p>配置目录、路由前缀和侧边栏分组。</p>
                    </div>
                  </div>
                </div>

                <div class="form-grid">
                  <label class="field-block">
                    <span>{{ TEXT.folder }}</span>
                    <a-select v-model="state.article.targetDir" allow-search placeholder="请选择目录">
                      <a-option
                        v-for="item in directoryOptions"
                        :key="item.value"
                        :value="item.value"
                      >
                        {{ item.label }}
                      </a-option>
                    </a-select>
                  </label>

                  <label class="field-block">
                    <span>{{ TEXT.sidebarRouteBase }}</span>
                    <a-input v-model="state.article.sidebarRouteBase" placeholder="/notes/example/" />
                  </label>

                  <label class="field-block">
                    <span>{{ TEXT.sidebarGroup }}</span>
                    <a-input v-model="state.article.sidebarGroupText" :placeholder="TEXT.sidebarGroup" />
                  </label>

                  <label class="checkbox-row">
                    <a-switch v-model="state.article.sidebarCollapsed" />
                    <span>{{ TEXT.sidebarCollapsed }}</span>
                  </label>
                </div>
              </a-card>

              <a-card class="panel-card" :bordered="false">
                <div class="panel-header panel-header-stack">
                  <div class="panel-title">
                    <icon-file />
                    <div>
                      <h3>文件浏览器</h3>
                      <p>浏览所有 Markdown 文件，点击打开编辑。</p>
                    </div>
                  </div>

                  <a-input v-model="state.articleFilter" allow-clear class="article-search" :placeholder="TEXT.searchPlaceholder">
                    <template #prefix>
                      <icon-search />
                    </template>
                  </a-input>
                </div>

                <div class="file-tree">
                  <FileTreeNode
                    v-for="node in state.fileTree"
                    :key="node.path"
                    :node="node"
                    :filter="state.articleFilter"
                    :active-path="state.article.filePath"
                    @open-file="openArticle"
                    @create-file="showCreateFileDialog"
                    @create-folder="showCreateFolderDialog"
                    @delete-file="showDeleteFileDialog"
                    @delete-folder="showDeleteFolderDialog"
                  />
                </div>
              </a-card>
            </section>

            <section v-show="workspaceView === WORKSPACE_VIEWS.editor" class="workspace-grid workspace-editor-redesign">
              <a-card class="panel-card editor-document-card" :bordered="false">
                <div class="panel-header">
                  <div class="panel-title">
                    <icon-file />
                    <div>
                      <h3>文档信息</h3>
                      <p>标题、文件名和侧边栏标题集中处理，正文区域只保留创作本身。</p>
                    </div>
                  </div>
                </div>

                <div class="editor-meta-grid">
                  <label class="field-block">
                    <span>{{ TEXT.articleTitle }}</span>
                    <a-input :model-value="state.article.title" :placeholder="TEXT.titlePlaceholder" @input="handleTitleInput" />
                  </label>

                  <label class="field-block">
                    <span>{{ TEXT.fileName }}</span>
                    <a-input :model-value="state.article.fileName" :placeholder="TEXT.fileNamePlaceholder" @input="handleFileNameInput" />
                  </label>

                  <label class="field-block field-span-2">
                    <span>{{ TEXT.sidebarTitle }}</span>
                    <a-input v-model="state.article.sidebarTitle" :placeholder="TEXT.sidebarTitlePlaceholder" />
                  </label>
                </div>

                <div class="editor-info-strip redesigned-info-strip">
                  <div class="info-chip">
                    <span>{{ TEXT.currentFolderLabel }}</span>
                    <strong>{{ currentFolderLabel }}</strong>
                  </div>
                  <div class="info-chip">
                    <span>{{ TEXT.route }}</span>
                    <strong>{{ state.article.route || TEXT.routePending }}</strong>
                  </div>
                  <div class="info-chip">
                    <span>附件目录</span>
                    <strong>{{ attachmentStoragePath }}</strong>
                  </div>
                  <a-button v-if="state.article.route" type="text" @click="copyText(state.article.route, TEXT.routeCopied)">
                    <template #icon><icon-copy /></template>
                    {{ TEXT.copy }}
                  </a-button>
                </div>
              </a-card>

              <div class="editor-workbench-shell" :class="{ 'is-fullscreen': editorFullscreen }">
                <div class="editor-workbench-toolbar">
                  <div class="editor-workbench-toolbar-left">
                    <div class="editor-panel-switches">
                      <button
                        type="button"
                        class="editor-panel-toggle"
                        :class="{ 'is-active': previewVisible }"
                        @click="togglePreviewVisible"
                      >
                        <icon-eye />
                        <span>预览</span>
                      </button>
                      <button
                        type="button"
                        class="editor-panel-toggle"
                        :class="{ 'is-active': outlineVisible }"
                        @click="toggleOutlineVisible"
                      >
                        <icon-menu-unfold />
                        <span>大纲</span>
                      </button>
                    </div>

                    <div class="editor-mode-copy">
                      <strong>纯源码编辑</strong>
                      <span>上传按钮已经放进编辑器工具栏里，上传成功后直接插入到当前光标位置。</span>
                    </div>
                  </div>

                  <div class="editor-workbench-toolbar-right">
                    <label v-if="canSyncScroll" class="sync-scroll-toggle">
                      <span>同步滚动</span>
                      <a-switch v-model="syncScrollEnabled" size="small" />
                    </label>
                    <a-button @click="renderPreview">
                      <template #icon><icon-refresh /></template>
                      {{ TEXT.refreshPreview }}
                    </a-button>
                  </div>
                </div>

                <div class="editor-workbench-banner">
                  <div class="editor-workbench-banner-copy">
                    <strong>工作区提示</strong>
                    <span>{{ TEXT.uploadHint }}</span>
                  </div>
                  <a-tag bordered :class="previewStatusClass">{{ previewStatusText }}</a-tag>
                </div>

                <div class="editor-workbench-stage" :class="{ 'has-rail': hasEditorRail }">
                  <div v-show="isMobileEditorPaneVisible" class="editor-source-column">
                    <div class="editor-source-header">
                      <div>
                        <span>源码输入区</span>
                        <strong>只写 Markdown 原文，不在输入区内渲染</strong>
                      </div>
                      <a-button
                        v-if="isMobile && previewVisible"
                        class="mobile-editor-preview-button"
                        type="primary"
                        @click="showMobilePreviewPane"
                      >
                        <template #icon><icon-eye /></template>
                        预览
                      </a-button>
                    </div>

                    <MarkdownRichEditor
                      ref="editorRef"
                      v-model="state.article.content"
                      :compact="isMobile"
                      :uploading="state.uploadFeedback.type === 'uploading'"
                      :upload-feedback="state.uploadFeedback"
                      placeholder="在这里直接输入 Markdown 源码，编辑区不会渲染标题、公式或其它语法。"
                      @ready="handleEditorReady"
                      @fullscreen-change="handleEditorFullscreenChange"
                      @upload-files="handleEditorUpload"
                    />
                  </div>

                  <div v-if="hasEditorRail" class="editor-rail">
                    <a-card v-if="outlineVisible" class="panel-card outline-card" :bordered="false">
                      <div class="panel-title">
                        <icon-menu-unfold />
                        <div>
                          <h3>文档大纲</h3>
                          <p>默认关闭，需要时再展开，不和编辑区抢空间。</p>
                        </div>
                      </div>

                      <div v-if="outlineItems.length" class="outline-list">
                        <button
                          v-for="item in outlineItems"
                          :key="`${item.line}-${item.text}`"
                          type="button"
                          class="outline-item"
                          :style="{ paddingLeft: `${12 + (item.depth - 1) * 14}px` }"
                          @click="jumpToHeading(item)"
                        >
                          <span>H{{ item.depth }}</span>
                          <strong>{{ item.text }}</strong>
                        </button>
                      </div>
                      <a-empty v-else description="当前文档还没有标题层级" />
                    </a-card>

                    <div v-if="previewVisible" v-show="isMobilePreviewPaneVisible" class="editor-preview-column">
                      <div class="composer-preview-toolbar">
                        <div class="composer-preview-heading">
                          <span>{{ TEXT.previewPanelTitle }}</span>
                          <strong>{{ previewTitle }}</strong>
                        </div>
                        <div class="composer-preview-actions">
                          <a-tag bordered :class="previewStatusClass">{{ previewStatusText }}</a-tag>
                          <a-button v-if="isMobile" size="small" @click="showMobileEditorPane">
                            <template #icon><icon-edit /></template>
                            编辑
                          </a-button>
                        </div>
                      </div>

                      <div v-if="state.preview.error" class="notice-banner is-error preview-notice">
                        <icon-info-circle />
                        <span>{{ state.preview.error }}</span>
                      </div>

                      <div ref="previewScrollRef" class="inline-preview-surface redesigned-preview-surface">
                        <PlumeRuntimePreview
                          v-if="state.preview.html || state.preview.srcdoc"
                          :html="state.preview.html"
                          :srcdoc="state.preview.srcdoc"
                          :frontmatter="previewFrontmatter"
                        />
                        <a-empty v-else :description="previewStatusText" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="editor-support-grid">
                <a-card class="panel-card support-card" :bordered="false">
                  <div class="panel-title">
                    <icon-folder />
                    <div>
                      <h3>当前目录</h3>
                      <p>发布路径、目录状态和资源数量统一放在辅助信息区。</p>
                    </div>
                  </div>

                  <div class="side-stat-list">
                    <div class="side-stat-item">
                      <span>{{ TEXT.currentFolderLabel }}</span>
                      <strong>{{ currentFolderLabel }}</strong>
                    </div>
                    <div class="side-stat-item">
                      <span>{{ TEXT.recentUploads }}</span>
                      <strong>{{ recentUploadCount }}</strong>
                    </div>
                  </div>
                </a-card>

                <a-card class="panel-card support-card" :bordered="false">
                  <div class="panel-title">
                    <icon-upload />
                    <div>
                      <h3>{{ TEXT.recentUploads }}</h3>
                      <p>附件上传成功后可以立即插入、复制或预览。</p>
                    </div>
                  </div>

                  <div v-if="state.article.recentUploads.length" class="upload-list redesigned-upload-list">
                    <div v-for="file in state.article.recentUploads" :key="file.previewPath" class="upload-item">
                      <div class="upload-item-main">
                        <strong>{{ file.name }}</strong>
                        <span>{{ getAttachmentMarkdownPath(file) }}</span>
                      </div>
                      <div class="upload-item-actions">
                        <a-button type="text" size="small" @click="appendMarkdown(buildAttachmentMarkdown(file))">
                          {{ TEXT.insertLink }}
                        </a-button>
                        <a-button type="text" size="small" @click="copyText(getAttachmentMarkdownPath(file), TEXT.uploadPathCopied)">
                          {{ TEXT.copyPath }}
                        </a-button>
                        <a-button type="text" size="small" @click="openAssetPreview(file)">
                          {{ TEXT.previewPanelTitle }}
                        </a-button>
                      </div>
                    </div>
                  </div>

                  <a-empty v-else :description="TEXT.noRecentUploads" />
                </a-card>
              </div>
            </section>

            <section v-show="workspaceView === WORKSPACE_VIEWS.config" class="workspace-grid">
              <ConfigManager />
            </section>
          </main>
        </div>
      </div>

      <div class="mobile-action-bar">
        <button
          v-for="tab in workspaceTabs"
          :key="tab.value"
          type="button"
          class="mobile-action-item"
          :class="{ 'is-active': workspaceView === tab.value }"
          @click="setWorkspaceView(tab.value)"
        >
          <component :is="tab.icon" />
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </template>
  </div>

  <a-modal
    v-model:visible="state.fileManager.showCreateFileDialog"
    title="创建新文件"
    @ok="createNewFile"
  >
    <div class="form-grid">
      <label class="field-block">
        <span>文件标题</span>
        <a-input v-model="state.fileManager.newFileTitle" placeholder="请输入文件标题" />
      </label>
      <label class="field-block">
        <span>文件名（可选）</span>
        <a-input v-model="state.fileManager.newFileName" placeholder="例如：01.示例文章.md" />
      </label>
      <label class="field-block">
        <span>目标目录</span>
        <a-input v-model="state.fileManager.createFileTargetDir" disabled />
      </label>
    </div>
  </a-modal>

  <a-modal
    v-model:visible="state.fileManager.showCreateFolderDialog"
    title="创建新文件夹"
    @ok="createNewFolder"
  >
    <div class="form-grid">
      <label class="field-block">
        <span>文件夹名称</span>
        <a-input v-model="state.fileManager.newFolderName" placeholder="请输入文件夹名称" />
      </label>
      <label class="field-block">
        <span>目标目录</span>
        <a-input v-model="state.fileManager.newFolderTargetDir" disabled />
      </label>
    </div>
  </a-modal>

  <a-modal
    v-model:visible="state.fileManager.showDeleteFileDialog"
    title="确认删除文件"
    status="warning"
    @ok="deleteSelectedFile"
  >
    <p>确定要删除文件吗？此操作不可恢复。</p>
    <p><strong>{{ state.fileManager.deletingFilePath }}</strong></p>
  </a-modal>

  <a-modal
    v-model:visible="state.fileManager.showDeleteFolderDialog"
    title="确认删除文件夹"
    status="warning"
    @ok="deleteSelectedFolder"
  >
    <p>确定要删除文件夹及其所有内容吗？此操作不可恢复。</p>
    <p><strong>{{ state.fileManager.deletingFolderPath }}</strong></p>
  </a-modal>
</template>

<style scoped>
.file-tree {
  max-height: 600px;
  overflow-y: auto;
}

.tree-node {
  margin: 0;
}

.tree-directory {
  margin-bottom: 4px;
}

.tree-directory-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-1);
  transition: background 0.2s;
  text-align: left;
}

.tree-directory-header:hover {
  background: var(--color-fill-2);
}

.tree-count {
  margin-left: auto;
  font-size: 12px;
  color: var(--color-text-3);
}

.tree-directory-children {
  padding-left: 20px;
  margin-top: 4px;
}

.tree-file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: var(--color-text-2);
  transition: all 0.2s;
  text-align: left;
  margin-bottom: 2px;
}

.tree-file:hover {
  background: var(--color-fill-2);
  color: var(--color-text-1);
}

.tree-file.is-active {
  background: rgb(var(--primary-6));
  color: white;
}

.tree-file.is-active:hover {
  background: rgb(var(--primary-5));
}

.tree-directory-header-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tree-directory-header-wrapper .tree-directory-header {
  flex: 1;
}

.tree-directory-actions {
  display: none;
  gap: 2px;
}

.tree-directory-header-wrapper:hover .tree-directory-actions {
  display: flex;
}

.tree-file-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 2px;
}

.tree-file-wrapper .tree-file {
  flex: 1;
  margin-bottom: 0;
}

.tree-file-delete {
  display: none;
}

.tree-file-wrapper:hover .tree-file-delete {
  display: inline-flex;
}

.form-grid {
  display: grid;
  gap: 16px;
}
</style>
