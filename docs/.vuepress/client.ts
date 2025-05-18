import { defineClientConfig } from '@vuepress/client'
import { onMounted } from 'vue'
import './theme/styles/custom.css'
import './theme/styles/index.css'
import Custom from './theme/components/Custom.vue'
import AllFriendContent from './theme/components/AllFriendContent.vue'

export default defineClientConfig({
  enhance({ app }) {
    // 注册自定义组件
    app.component('Custom', Custom)
    app.component('AllFriendContent', AllFriendContent)
  },
})
