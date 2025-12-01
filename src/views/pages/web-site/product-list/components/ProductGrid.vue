<script setup lang="ts">
// 组件名称
defineOptions({
  name: 'ProductGrid'
})
import ProductCard from './ProductCard.vue'
import type { IProductListItem } from '@/common/apis/web-site/productApi'

// Props
interface Props {
  products: IProductListItem[]
  currentImageIndexes: { [key: number]: number }
}

const props = defineProps<Props>()

// Emits
interface Emits {
  (e: 'prevImage', product: IProductListItem, event: Event): void
  (e: 'nextImage', product: IProductListItem, event: Event): void
  (e: 'imageError', event: Event): void
  (e: 'imageLoad', event: Event): void
}

const emit = defineEmits<Emits>()

// Methods
const handlePrevImage = (product: IProductListItem, event: Event) => {
  emit('prevImage', product, event)
}

const handleNextImage = (product: IProductListItem, event: Event) => {
  emit('nextImage', product, event)
}

const handleImageError = (event: Event) => {
  emit('imageError', event)
}

const handleImageLoad = (event: Event) => {
  emit('imageLoad', event)
}
</script>

<template>
  <div class="product-grid flex-1 w-full p-4">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full will-change-contents">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        v-memo="[product.id, product.name, product.imgUrls, currentImageIndexes[product.id]]"
        :product="product"
        :current-image-index="currentImageIndexes[product.id] || 0"
        @prev-image="handlePrevImage"
        @next-image="handleNextImage"
        @image-error="handleImageError"
        @image-load="handleImageLoad"
      />
    </div>
  </div>
</template>

<style scoped>
/* 产品网格样式 */
.product-grid {
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box;
}
</style>
