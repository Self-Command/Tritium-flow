import { createApp } from 'vue';
import ArcoVue from '@arco-design/web-vue';
import '@arco-design/web-vue/dist/arco.css';
import App from './App.vue';
import '../../../node_modules/vuepress-theme-plume/lib/client/styles/index.css';
import '../../../node_modules/vuepress-plugin-md-power/lib/client/styles/index.css';
import '../../../node_modules/katex/dist/katex.min.css';
import '../../../node_modules/@vuepress/plugin-markdown-math/lib/client/styles/katex.css';
import '../../../node_modules/@vuepress/plugin-markdown-image/lib/client/styles/figure.css';
import '../../../node_modules/@vuepress/plugin-markdown-image/lib/client/styles/mark.css';
import './style.css';

const app = createApp(App);

app.use(ArcoVue);

app.mount('#app');
