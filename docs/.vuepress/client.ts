import { defineClientConfig } from '@vuepress/client'
import Swiper from 'vuepress-theme-plume/features/Swiper.vue'
import RepoCard from 'vuepress-theme-plume/features/RepoCard.vue'
import './theme/styles/custom.css'
import './theme/styles/index.css'
import Custom from './theme/components/Custom.vue'
import AllFriendContent from './theme/components/AllFriendContent.vue'

export default defineClientConfig({
  enhance({ app }) {
    app.component('Custom', Custom)
    app.component('AllFriendContent', AllFriendContent)
    app.component('RepoCard', RepoCard)
    app.component('Swiper', Swiper)
  },
})
