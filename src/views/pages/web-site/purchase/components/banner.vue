
<script setup lang="ts">
const props = defineProps<{
  imgList: string[]
}>()
</script>
<template>
  <div class="w-[35rem] aspect-w-16 aspect-h-9 overflow-hidden">
    <ACarousel class="w-full h-full" autoplay>
      <div v-for="(img, index) in props.imgList" :key="index" class="w-full h-full">
        <img :src="img" alt="" class="object-cover w-full h-full" />
      </div>
    </ACarousel>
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
  background-color: #888;
}
</style>
