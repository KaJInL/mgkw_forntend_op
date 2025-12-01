<script setup lang="ts">
interface Props {
  description?: string
}

defineProps<Props>()
</script>

<template>
  <div class="bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 rounded-lg p-4 hover:shadow-lg transition-all duration-200 hover:scale-[1.02] hover:border-amber-500 hover:shadow-amber-500/20 relative overflow-hidden">
    <!-- 装饰性边框 -->
    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500"></div>
    
    <!-- 标题区域 -->
    <div class="flex items-center space-x-2 mb-3">
      <div class="w-2 h-2 rounded-full bg-amber-500"></div>
      <h3 class="text-lg font-semibold text-amber-400">产品描述</h3>
      <div class="flex-1 h-px bg-gradient-to-r from-amber-500 to-transparent"></div>
    </div>
    
    <!-- 描述内容 -->
    <div class="text-slate-300 leading-relaxed">
      <p class="text-sm whitespace-pre-wrap">
        {{ description || '暂无描述' }}
      </p>
    </div>
    
    <!-- 装饰性图案 -->
    <div class="absolute bottom-2 right-2 opacity-20">
      <svg class="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* 组件样式 */
</style>
