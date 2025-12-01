<script setup lang="ts">
interface Props {
  name?: string
}

defineProps<Props>()
</script>

<template>
  <div class="bg-gradient-to-r from-slate-700 to-slate-800 border border-slate-600 rounded-lg p-4 hover:shadow-lg transition-all duration-200 hover:scale-[1.02] hover:border-amber-500 hover:shadow-amber-500/20">
    <div class="flex items-center space-x-2">
      <div class="w-1 h-6 bg-gradient-to-b from-amber-500 to-yellow-500 rounded-full"></div>
      <h3 class="text-xl font-bold text-amber-400 tracking-wide">
        {{ name || '未命名产品' }}
      </h3>
    </div>
  </div>
</template>

<style scoped>
/* 组件样式 */
</style>
