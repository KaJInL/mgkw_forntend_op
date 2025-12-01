<script setup lang="ts">
import { onMounted } from 'vue'
import { useManagementSeriesStore } from '@/store/managementSeriesStore'
import SeriesTree from './components/series-tree.vue'
import SeriesPreview from './components/series-preview.vue'

const store = useManagementSeriesStore()

onMounted(() => {
  store.fetchSeriesList()
})
</script>

<template>
  <div class="h-full flex">
    <!-- 左侧树状结构 -->
    <div class="w-1/2 border-r border-gray-200 overflow-y-auto">
      <div class="p-4">
        <SeriesTree />
      </div>
    </div>

    <!-- 右侧预览 -->
    <div class="w-1/2 overflow-y-auto">
      <div class="p-4">
        <SeriesPreview />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 主页面样式
</style>