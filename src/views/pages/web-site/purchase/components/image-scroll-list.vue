<script setup lang="ts">
const props = defineProps<{
  imgList: string[]
}>()
</script>

<template>
  <div class="w-full h-full overflow-y-auto overflow-x-hidden scroll-container max-h-full">
    <div class="flex flex-col gap-1 p-4">
      <div 
        v-for="(img, index) in props.imgList" 
        :key="index" 
        class="w-full aspect-square overflow-hidden   hover:shadow-lg transition-shadow duration-300 flex-shrink-0"
      >
        <img 
          :src="img" 
          :alt="`产品图片 ${index + 1}`" 
          class="object-fill w-full h-full hover:scale-105 transition-transform duration-300 cursor-pointer"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.scroll-container {
  /* 确保滚动区域独立 */
  position: relative;
  z-index: 1;
}

/* 自定义滚动条样式 */
.scroll-container::-webkit-scrollbar {
  width: 8px;
}

.scroll-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.scroll-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.scroll-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
