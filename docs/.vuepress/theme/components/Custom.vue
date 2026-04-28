<template>
  <div class="container">
    <canvas ref="canvasRef"></canvas>
    <nav class="home-top-menu" aria-label="Homepage quick navigation">
      <VPLink
        v-for="item in quickNavItems"
        :key="item.text"
        class="home-top-menu-link"
        :href="item.link"
        no-icon
      >
        <icon v-if="item.icon" :name="item.icon" />
        <span>{{ item.text }}</span>
      </VPLink>
    </nav>
    <div class="head-social">
      <a href="https://github.com/Self-Command" target="_blank" class="head-social-btn">
        <icon name="mdi:github" />
      </a>
      <router-link to="/blog/" class="head-social-avatar"><img src="/images/identity/avatar.jpg" alt="avatar"></router-link>
      <a href="mailto:by9700@qq.com" target="_blank" class="head-social-btn">
        <icon class="head-social-btn" name="ic:baseline-email"></icon>
      </a>
    </div>
    <div class="about-me">
      <div class="card-content grid-row-3-2">
        <AboutMeName />
        <AboutMeText>
          <template #motto>
            <slot name="motto">
              <p class="about-me-card-title-normal">Motto</p>
              <p class="about-me-card-text-big">正心修身</p>
              <p class="about-me-card-text-big about-me-card-text-color">克己复礼</p>
            </slot>
          </template>
        </AboutMeText>
      </div>
      <div class="card-content grid-row-3-2">
        <AboutMeSkill />
        <AboutMeLife />
      </div>
      <div class="card-content grid-row-1-1">
        <AboutMeText>
          <template #motto>
            <slot name="motto">
              <p class="about-me-card-title-normal">In a word</p>
              <p class="about-me-card-text-big about-me-card-text-soft">明理修身以<span style="color: #3a5ccc">正心</span>
              </p>
              <p class="about-me-card-text-big">慎独去欲能<span style="color: #d53737">克己</span></p>
            </slot>
          </template>
        </AboutMeText>
        <AboutMeCharacter />
      </div>
      <div class="card-content grid-row-1">
        <AboutMeFriendLink />
      </div>
    </div>
  </div>
  <div  data-v-f46a8bf6="" class="macos-dock">
    <div  class="dock-container">
      <div  class="dock-item">
        <div  class="icon-wrapper"><a href="https://chat.deepseek.com" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/deepseek.png" alt="Deepseek"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      <div class="dock-item">
         <div  class="icon-wrapper"><a href="https://www.chatgpt.com" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/chatgpt.png" alt="ChatGPT"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      <div class="dock-item">
        <div  class="icon-wrapper"><a href="https://grok.com/" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/grok.svg" alt="Grok"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      <div class="dock-item">
         <div  class="icon-wrapper"><a href="https://github.com" target="_blank"><img data-v-b839b569=""
            src="https://api.iconify.design/skill-icons:github-dark.svg" alt="Github"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      
      <div class="dock-item">
         <div  class="icon-wrapper"><a href="https://copilot.microsoft.com" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/copilot.png" alt="New Bing"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      <div class="dock-item">
         <div  class="icon-wrapper"><a href="https://gemini.google.com" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/gemini.png" alt="Gemini"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
      <div class="dock-item">
         <div  class="icon-wrapper"><a href="https://chat.deepseek.com" target="_blank"><img data-v-b839b569=""
            src="/images/integrations/ai-dock/meta.png" alt="Meta"
            class="dock-icon"
            style="transform: scale(1) translateY(0px); transition: transform 0.15s ease-out; z-index: 1;"></a><!----></div>
      </div>
    </div>
  </div>


</template>



<style scoped>
.container {
  z-index: 1;
  width: 100%;
  height: 100%;
  padding-top: 12px;
  overflow-x: hidden !important;
  overflow-y: hidden !important;
}

.home-top-menu {
  display: none;
  align-items: center;
  gap: 10px;
  width: 94%;
  margin: 0 auto 16px;
  padding: 10px;
  overflow-x: auto;
  border: 1px solid var(--main-card-border);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(18px);
  box-shadow: 0 8px 12px -4px var(--main-border-shadow);
  scrollbar-width: none;
}

.home-top-menu::-webkit-scrollbar {
  display: none;
}

.home-top-menu-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 8px 12px;
  border-radius: 999px;
  white-space: nowrap;
  color: var(--vp-c-text-1);
  background: var(--home-action-bnt-bg);
  transition: color 0.2s, background-color 0.2s, transform 0.2s;

  &:hover {
    color: var(--vp-c-brand-1);
    background: var(--vp-c-bg-soft);
    transform: translateY(-1px);
  }
}

[data-theme="dark"] .home-top-menu {
  background: rgba(27, 28, 32, 0.78);
}

canvas {
  z-index: -1;
  position: fixed;
  top: -1px;
  left: -1px;
  pointer-events: none;
  /* 允许鼠标事件穿透 */
  overflow: hidden;
}

.head-social {
  display: flex;
  width: fit-content;
  margin: 0 auto;
  align-items: center;

  .head-social-avatar {
    margin: 20px;
    border-radius: 30%;
    overflow: hidden;
    width: 60px;
    transition: transform 0.2s;

    &:hover {
      transform: scale(1.1);
    }
  }

  .head-social-btn {
    cursor: pointer;
    font-size: 30px;
    margin: 0px;
    transition: transform 0.2s, color 0.3s;
    color: var(--vp-c-text-2);

    &:hover {
      color: var(--vp-c-brand-1);
      transform: scale(1.2);
    }
  }
}

.about-me {
  max-width: 1380px;
  margin: 0 auto;
  width: 90%;

  @media screen and (max-width: 770px) {
    width: 94%;
  }
}

.card-content {
  margin-top: 20px;
  display: grid;
  gap: 20px;

  @media screen and (max-width: 770px) {
    display: flex;
    flex-direction: column;
  }
}

.grid-row-3-2 {
  grid-template-columns: 3fr 2fr;
}

.grid-row-1-1 {
  grid-template-columns: 1fr 1fr;
}

.grid-row-1 {
  grid-template-columns: 1fr;
}

@media screen and (max-width: 959px) {
  .home-top-menu {
    display: flex;
  }
}
</style>


<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { VPLink, useNavbarData } from 'vuepress-theme-plume/client'
import AboutMeName from "./AboutMeName.vue";
import AboutMeText from "./AboutMeText.vue";
import AboutMeSkill from "./AboutMeSkill.vue";
import AboutMeCharacter from "./AboutMeCharacter.vue";
import AboutMeLife from "./AboutMeLife.vue";
import AboutMeFriendLink from "./AboutMeFriendLink.vue";

interface Comet {
  direction: 'horizontal' | 'vertical'
  position: number
  progress: number
  speed: number
}

const navbarItems = useNavbarData()
const quickNavItems = computed(() =>
  navbarItems.value
    .map((item: any) => {
      if ('link' in item) {
        return {
          text: item.text,
          link: item.link,
          icon: item.icon,
        }
      }

      const firstLinkItem = item.items?.find((child: any) => 'link' in child)
      return firstLinkItem
        ? {
            text: item.text,
            link: firstLinkItem.link,
            icon: item.icon,
          }
        : null
    })
    .filter((item): item is { text: string; link: string; icon?: string } => item !== null),
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
const ctx = ref<CanvasRenderingContext2D | null>(null)
const linesGap = 80
const comets = ref<Comet[]>([])
const mouseX = ref(-1)
const mouseY = ref(-1)
let animationFrameId: number

const initCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return

  ctx.value = canvas.getContext('2d')
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
}

const resizeCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas || !ctx.value) return

  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

const drawGrid = () => {
  const canvas = canvasRef.value
  const context = ctx.value
  if (!canvas || !context) return

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.lineWidth = 1

  // 绘制带渐变效果的网格
  const radius = 100 // 颜色影响半径
  const hasMouse = mouseX.value >= 0 && mouseY.value >= 0

  // 水平线
  for (let y = 0; y < canvas.height; y += linesGap) {
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(canvas.width, y)

    let alpha = 0.1
    if (hasMouse) {
      const dy = Math.abs(y - mouseY.value)
      if (dy < radius) {
        alpha = 0.1 + (1 - dy / radius) * 0.9
      }
    }
    context.strokeStyle = `rgba(80, 134, 161, ${alpha})`
    context.stroke()
  }

  // 垂直线
  for (let x = 0; x < canvas.width; x += linesGap) {
    context.beginPath()
    context.moveTo(x, 0)
    context.lineTo(x, canvas.height)

    let alpha = 0.1
    if (hasMouse) {
      const dx = Math.abs(x - mouseX.value)
      if (dx < radius) {
        alpha = 0.1 + (1 - dx / radius) * 0.9
      }
    }
    context.strokeStyle = `rgba(80, 134, 161, ${alpha})`
    context.stroke()
  }
}

// 彗星函数
const createComet = () => {
  const direction = Math.random() > 0.5 ? 'horizontal' : 'vertical'
  const maxPosition = direction === 'horizontal'
    ? Math.floor(window.innerHeight / linesGap)
    : Math.floor(window.innerWidth / linesGap)

  const position = Math.floor(Math.random() * maxPosition) * linesGap

  comets.value.push({
    direction,
    position,
    progress: 0,
    speed: Math.random() * 0.005 + 0.002,
  })
}

const drawComet = (comet: Comet) => {
  const context = ctx.value
  const canvas = canvasRef.value
  if (!context || !canvas) return

  const length = 80
  const { direction, position, progress } = comet

  if (direction === 'horizontal') {
    const x = progress * canvas.width
    const y = position

    const gradient = context.createLinearGradient(x - length, y, x, y)
    gradient.addColorStop(0, 'rgba(80, 134, 161, 0)')
    gradient.addColorStop(0.4, 'rgba(80,134,161,0.3)')
    gradient.addColorStop(1, '#4483a2')

    context.strokeStyle = gradient
    context.beginPath()
    context.moveTo(x - length, y)
    context.lineTo(x, y)
    context.stroke()
  } else {
    const x = position
    const y = progress * canvas.height

    const gradient = context.createLinearGradient(x, y - length, x, y)
    gradient.addColorStop(0, 'rgba(80, 134, 161, 0)')
    gradient.addColorStop(0.4, 'rgba(80,134,161,0.3)')
    gradient.addColorStop(1, '#4483a2')

    context.strokeStyle = gradient
    context.beginPath()
    context.moveTo(x, y - length)
    context.lineTo(x, y)
    context.stroke()
  }
}

const animate = () => {
  const canvas = canvasRef.value
  const context = ctx.value
  if (!canvas || !context) return

  context.clearRect(0, 0, canvas.width, canvas.height)
  drawGrid()

  comets.value = comets.value.filter(comet => {
    comet.progress += comet.speed
    drawComet(comet)
    return comet.progress < 1.2
  })

  animationFrameId = requestAnimationFrame(animate)
}

onMounted(() => {
  initCanvas()
  animate()
  setInterval(createComet, 1000)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
  cancelAnimationFrame(animationFrameId)
})



</script>
