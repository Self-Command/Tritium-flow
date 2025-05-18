<template>
  <div class="about-me-card-bg vp-blog-post-item about-me-life">
    <div style="margin-left: 20px">
    <p class="about-me-card-title-normal">Life</p>
    <p class="about-me-card-text-big">我的日常</p>
    </div>
  <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as echarts from 'echarts';

const chartRef = ref(null);

// 示例数据
const lifeData = [
  { name: '音乐', value: (200/1020).toFixed(2) },
  { name: '追剧', value: (180/1020).toFixed(2) },
  { name: '运动', value: (150/1020).toFixed(2) },
  { name: '学习', value: (400/1020).toFixed(2) },
  { name: '工作', value: (300/1020).toFixed(2) },
  { name: '社交', value: (250/1020).toFixed(2) }
];
onMounted(() => {
  const myChart = echarts.init(chartRef.value);

  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        name: '我的日常',
        type: 'pie',
        radius: ['50%', '80%'],
        center: ['50%', '60%'],
        startAngle: 180,
        endAngle: 360,
        data: lifeData
      }
    ]
  };

  myChart.setOption(option);

  // 响应式调整
  window.addEventListener('resize', () => {
    myChart.resize();
  });
});
</script>

<style scoped>

.about-me-life{
  height: 316px;
  padding: 20px 0;
  overflow: inherit;
}
.chart-container {
  height: 100%;
}
</style>
