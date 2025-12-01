<script setup lang="ts">
// 组件名称
defineOptions({
  name: 'LoadingStates'
})
// Props
interface Props {
  type: 'initial' | 'loadingMore'
  total?: number
}

const props = withDefaults(defineProps<Props>(), {
  total: 0
})
</script>

<template>
  <!-- 初始加载状态 -->
  <div v-if="type === 'initial'" class="flex flex-col justify-center items-center py-20 w-full min-h-[300px]">
    <div class="relative mb-6">
      <!-- 外圈 -->
      <div class="animate-spin rounded-full h-20 w-20 border-2 border-stone-100"></div>
      <!-- 主要加载圈 -->
      <div class="animate-spin rounded-full h-20 w-20 border-2 border-transparent border-t-amber-400 border-r-amber-300 absolute top-0 left-0" style="animation-duration: 1.5s;"></div>
      <!-- 内圈装饰 -->
      <div class="animate-spin rounded-full h-12 w-12 border-2 border-transparent border-t-stone-300 absolute top-4 left-4" style="animation-duration: 2s; animation-direction: reverse;"></div>
      <!-- 中心点 -->
      <div class="absolute inset-0 flex items-center justify-center">
        <div class="w-4 h-4 bg-gradient-to-r from-amber-400 to-amber-500 rounded-full animate-pulse shadow-lg shadow-amber-400/50"></div>
      </div>
    </div>
    <!-- 加载文字 -->
    <div class="text-stone-600 font-light tracking-wider text-lg">
      精心策展中...
    </div>
    <div class="text-stone-400 text-sm mt-2 font-light">
      为您呈现最佳作品
    </div>
  </div>

  <!-- 加载更多状态 -->
  <div v-else-if="type === 'loadingMore'" class="loading-container flex flex-col items-center justify-center py-8 min-h-[80px] w-full loadingMore">
    <!-- 优雅的背景 -->
    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-transparent backdrop-blur-sm rounded-2xl"></div>
    
    <div class="relative z-10 flex items-center gap-4">
      <div class="relative">
        <!-- 外圈 -->
        <div class="animate-spin rounded-full h-8 w-8 border-2 border-stone-200"></div>
        <!-- 主加载圈 -->
        <div class="animate-spin rounded-full h-8 w-8 border-2 border-transparent border-t-amber-400 border-r-amber-300 absolute top-0 left-0"></div>
        <!-- 内圈装饰 -->
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
        </div>
      </div>
      
      <div class="flex flex-col">
        <span class="text-stone-600 font-light tracking-wide text-sm">发现更多精品</span>
        <div class="flex gap-1 mt-1">
          <div class="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style="animation-delay: 0ms;"></div>
          <div class="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style="animation-delay: 150ms;"></div>
          <div class="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style="animation-delay: 300ms;"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 加载动画样式 */
.loading-container {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
  z-index: 10;
  position: relative;
}

/* 确保加载状态不被其他元素遮挡 */
div[class*="loadingMore"] {
  position: relative;
  z-index: 10;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%);
  border-radius: 16px;
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  border: 1px solid rgba(226, 232, 240, 0.3);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* 高级感的动画效果 */
@keyframes luxuryFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-2px); }
}

.loading-container {
  animation: luxuryFloat 3s ease-in-out infinite;
}

/* 优雅的脉冲效果 */
@keyframes luxuryPulse {
  0%, 100% { 
    opacity: 1;
    transform: scale(1);
  }
  50% { 
    opacity: 0.8;
    transform: scale(1.05);
  }
}

.loading-container .animate-pulse {
  animation: luxuryPulse 2s ease-in-out infinite;
}
</style>
