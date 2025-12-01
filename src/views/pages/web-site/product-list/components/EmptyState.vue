<script setup lang="ts">
// 组件名称
defineOptions({
  name: 'EmptyState'
})
// Props
interface Props {
  type: 'noProducts' | 'noMoreData' | 'performanceHint'
  total?: number
  currentCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  total: 0,
  currentCount: 0
})
</script>

<template>
  <!-- 无产品状态 -->
  <div v-if="type === 'noProducts'" class="empty-state flex-1 flex flex-col justify-center items-center w-full min-h-[400px] relative">
    <!-- 优雅的背景装饰 -->
    <div class="absolute inset-0 bg-gradient-to-br from-amber-50/30 via-transparent to-stone-50/30 pointer-events-none"></div>
    
    <div class="relative z-10 text-center">
      <div class="relative mb-10">
        <!-- 主图标容器 -->
        <div class="w-32 h-32 mx-auto bg-gradient-to-br from-amber-50 via-white to-stone-50 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-amber-100/50 border border-amber-100/30">
          <div class="text-amber-500 text-5xl">✨</div>
        </div>
        
        <!-- 装饰性光环 -->
        <div class="absolute inset-0 bg-gradient-to-t from-transparent via-amber-50/20 to-transparent rounded-full blur-2xl"></div>
        <div class="absolute -inset-4 bg-gradient-radial from-amber-100/20 via-transparent to-transparent rounded-full animate-pulse"></div>
      </div>
      
      <h3 class="text-3xl font-light text-stone-700 mb-4 tracking-wide">
        精品策展中
      </h3>
      <p class="text-stone-500 font-light leading-relaxed text-lg max-w-md mx-auto">
        我们正在精心筛选最优质的艺术作品<br>
        <span class="text-amber-600">即将为您呈现独特的收藏</span>
      </p>
      
      <!-- 装饰性分隔线 -->
      <div class="mt-8 flex items-center justify-center">
        <div class="h-px w-16 bg-gradient-to-r from-transparent via-amber-300 to-transparent"></div>
        <div class="mx-4 w-2 h-2 bg-amber-400 rounded-full"></div>
        <div class="h-px w-16 bg-gradient-to-r from-transparent via-amber-300 to-transparent"></div>
      </div>
    </div>
  </div>

  <!-- 没有更多数据 -->
  <div v-else-if="type === 'noMoreData'" class="text-center py-12 relative">
    <!-- 优雅的结束标记 -->
    <div class="flex items-center justify-center">
      <div class="h-px w-20 bg-gradient-to-r from-transparent via-stone-300 to-transparent"></div>
      <div class="mx-6 flex items-center gap-2">
        <div class="w-1.5 h-1.5 bg-stone-300 rounded-full"></div>
        <div class="w-2 h-2 bg-stone-400 rounded-full"></div>
        <div class="w-1.5 h-1.5 bg-stone-300 rounded-full"></div>
      </div>
      <div class="h-px w-20 bg-gradient-to-r from-transparent via-stone-300 to-transparent"></div>
    </div>
    <div class="mt-4 text-stone-400 text-sm font-light tracking-wider">
      -- --
    </div>
  </div>

  <!-- 性能提示 -->
  <div v-else-if="type === 'performanceHint'" class="text-center py-6">
    <div class="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-amber-50 via-white to-amber-50 rounded-2xl border border-amber-200/50 shadow-sm backdrop-blur-sm">
      <div class="text-amber-500 text-lg">⚡</div>
      <div class="flex flex-col items-start">
        <span class="text-xs text-amber-700 font-medium">智能优化已启用</span>
        <span class="text-xs text-stone-500 font-light">已展示 {{ currentCount }} 件精选作品</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 径向渐变背景 */
.bg-gradient-radial {
  background: radial-gradient(circle at center, var(--tw-gradient-stops));
}

/* 空状态动画 */
.empty-state {
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 优雅的悬浮动画 */
.empty-state > div:first-child {
  animation: gentleFloat 4s ease-in-out infinite;
}

@keyframes gentleFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}

/* 性能提示的微妙动画 */
div[class*="performanceHint"] {
  animation: slideInUp 0.6s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 结束标记的淡入效果 */
div[class*="noMoreData"] {
  animation: fadeIn 1s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
