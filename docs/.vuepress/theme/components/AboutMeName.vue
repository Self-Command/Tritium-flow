<script setup>

</script>

<template>
  <div class="about-me-name">
    <p>你好，很高兴认识你！👋</p>
    <p class="about-me-card-text-big">你可以叫我 Self_Command .</p>
    <p>正心修身 克己复礼</p>
  </div>
</template>

<style scoped>
.about-me-name{
  border-radius: 12px;
  justify-content: center;
  padding: 2rem;
  color: #fff ;
  background-size: 200% 200%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background-image: var(--vp-bg-home-hero-name, linear-gradient(315deg, hotpink 30%, var(--vp-c-brand-2) 50%, var(--vp-c-brand-2) 100%));
  background-size: 200%;
  animation: gradient 15s ease infinite;
  >p{
    /* color: var(--vp-c-text-1); */
    color: #fff ;
  }
}

@keyframes gradient {
    0% {
        background-position: 0% 50%;
    }

    50% {
        background-position: 100% 50%;
    }

    100% {
        background-position: 0% 50%;
    }
}
</style>
