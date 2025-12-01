<script setup lang="ts">
import {watch} from 'vue'

const props = defineProps<{
  imgList: string[]
  skuName: string
}>()

// 调试信息
watch(() => props.imgList, (newList) => {
}, {immediate: true})

watch(() => props.skuName, (newName) => {
}, {immediate: true})
</script>

<template>
  <div class="w-full">
    <!-- SKU图片轮播 -->
    <div class="w-full  overflow-hidden rounded-lg shadow-lg bg-gray-100 sticky top">
      <div v-if="imgList.length > 0" class="w-full h-full">
        <ACarousel class="w-full h-full" autoplay>
          <div v-for="(img, index) in imgList" :key="index" class="w-full h-full flex items-center justify-center">
            <img
                :src="img"
                :alt="`${skuName} 图片 ${index + 1}`"
                class="object-contain w-full h-full max-w-full max-h-full"
            />
          </div>
        </ACarousel>
      </div>
    </div>

    <!-- SKU名称 -->
    <div class="flex  items-center gap-2">
      <h3 class="text-xs font-medium mt-3 mb-2 text-gray-400">已选:</h3>
      <h3 class="text-sm font-medium mt-3 mb-2 text-gray-700"> {{ skuName }}</h3>
    </div>
    <ADivider/>

  </div>
</template>

<style scoped>
:deep(.slick-dots) {
  bottom: 10px;
  display: flex !important;
  justify-content: center;
  gap: 8px;
}

:deep(.slick-dots li button) {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #ccc;
  opacity: 1;
}

:deep(.slick-dots li.slick-active button) {
  background-color: #1890ff;
}

:deep(.slick-prev),
:deep(.slick-next) {
  z-index: 10;
}

:deep(.slick-prev) {
  left: 10px;
}

:deep(.slick-next) {
  right: 10px;
}
</style>
