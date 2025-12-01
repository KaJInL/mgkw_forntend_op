<script setup lang="ts">
// 组件名称
defineOptions({
  name: 'ProductCard'
})
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { IProductListItem } from '@/common/apis/web-site/productApi'

// Props
interface Props {
  product: IProductListItem
  currentImageIndex: number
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

// Router
const router = useRouter()

// Methods
const goToProductDetail = (productId: number) => {
  router.push({
    name: 'ProductDetail',
    params: { id: productId }
  })
}

const handlePrevImage = (event: Event) => {
  emit('prevImage', props.product, event)
}

const handleNextImage = (event: Event) => {
  emit('nextImage', props.product, event)
}

const handleImageError = (event: Event) => {
  emit('imageError', event)
}

const handleImageLoad = (event: Event) => {
  emit('imageLoad', event)
}

// 获取当前显示的图片URL
const getCurrentImageUrl = () => {
  if (!props.product.imgUrls || props.product.imgUrls.length === 0) {
    return props.product.coverImgUrl || '/vite.svg'
  }
  return props.product.imgUrls[props.currentImageIndex] || props.product.coverImgUrl || '/vite.svg'
}
</script>

<template>
  <div
    class="product-card bg-white/95 backdrop-blur-sm overflow-hidden hover:shadow-2xl hover:shadow-amber-500/10 hover:scale-[1.02] transition-all duration-700 cursor-pointer group relative rounded-2xl border border-stone-100/50"
    @click="goToProductDetail(product.id)"
  >
    <!-- 产品图片轮播 -->
    <div class="product-image aspect-square overflow-hidden relative flex items-center justify-center rounded-t-2xl">
      <!-- 银白色渐变背景层 -->
      <div class="absolute inset-0 silver-gradient"></div>
      
      <!-- 微妙的光泽效果 -->
      <div class="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-700"></div>
      
      <img
        :src="getCurrentImageUrl()"
        :alt="product.name"
        class="relative z-10 w-full h-full object-contain group-hover:scale-105 transition-transform duration-700 ease-out"
        loading="lazy"
        decoding="async"
        @error="handleImageError"
        @load="handleImageLoad"
      />

      <!-- 左右切换箭头 -->
      <template v-if="product.imgUrls && product.imgUrls.length > 1">
        <!-- 左箭头 -->
        <button
          @click="handlePrevImage"
          class="absolute left-3 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-gradient-to-r from-stone-800 to-stone-700 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:from-amber-600 hover:to-amber-500 hover:scale-110 backdrop-blur-sm shadow-lg z-20"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
          </svg>
        </button>

        <!-- 右箭头 -->
        <button
          @click="handleNextImage"
          class="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-gradient-to-r from-stone-800 to-stone-700 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:from-amber-600 hover:to-amber-500 hover:scale-110 backdrop-blur-sm shadow-lg z-20"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </button>

        <!-- 图片指示器 -->
        <div class="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
          <div
            v-for="(_, index) in product.imgUrls"
            :key="index"
            :class="[
              'w-2.5 h-2.5 rounded-full transition-all duration-300 backdrop-blur-sm border',
              index === currentImageIndex
                ? 'bg-amber-400 border-amber-300 shadow-lg shadow-amber-400/50 scale-125'
                : 'bg-white/70 border-white/50 hover:bg-white/90 hover:border-white/70'
            ]"
          ></div>
        </div>
      </template>
    </div>

    <!-- 产品信息 -->
    <div class="product-info p-6 bg-gradient-to-b from-white/95 via-white/98 to-stone-50/95 backdrop-blur-sm border-t border-stone-100/30">
      <h3 class="text-lg font-medium text-stone-800 mb-2 line-clamp-2 tracking-wide leading-relaxed group-hover:text-amber-700 transition-colors duration-300">
        {{ product.name }}
      </h3>
      <div class="flex items-center justify-between">
        <div class="h-0.5 w-0 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 group-hover:w-16 transition-all duration-500 ease-out rounded-full"></div>
        <div class="text-xs text-stone-400 font-light opacity-0 group-hover:opacity-100 transition-opacity duration-300">查看详情</div>
      </div>
    </div>

    <!-- 高级感叠加元素 -->
    <div class="absolute inset-0 bg-gradient-to-t from-stone-900/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"></div>
    
    <!-- 微妙的高光效果 -->
    <div class="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none rounded-2xl"></div>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card {
  position: relative;
  background: linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%);
  border: 1px solid rgba(226,232,240,0.3);
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
}

.product-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 
    0 25px 50px -12px rgba(0, 0, 0, 0.25),
    0 0 0 1px rgba(251, 191, 36, 0.1) inset,
    0 0 20px rgba(251, 191, 36, 0.1);
  border-color: rgba(251, 191, 36, 0.2);
}

.product-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(251, 191, 36, 0.01) 50%, transparent 100%);
  opacity: 0;
  transition: opacity 0.7s ease;
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;
}

.product-card:hover::before {
  opacity: 1;
}

.aspect-square {
  aspect-ratio: 1 / 1;
}

/* 银白色渐变背景 */
.silver-gradient {
  background: linear-gradient(to bottom, 
    #e2e8f0 0%,     /* slate-200 - 银色顶部 */
    #f1f5f9 20%,    /* slate-100 */
    #f8fafc 40%,    /* slate-50 */
    #ffffff 70%,    /* white - 中部过渡 */
    #ffffff 100%    /* white - 底部纯白 */
  );
  transition: all 0.7s ease;
}

/* 悬停时的银白色渐变加深 */
.product-card:hover .silver-gradient {
  background: linear-gradient(to bottom, 
    #cbd5e1 0%,     /* slate-300 - 更深的银色 */
    #e2e8f0 20%,    /* slate-200 */
    #f1f5f9 40%,    /* slate-100 */
    #f8fafc 70%,    /* slate-50 */
    #ffffff 100%    /* white */
  );
}

/* 产品图片容器基础样式 */
.product-image {
  position: relative;
  overflow: hidden;
}

/* 增强的磨砂玻璃效果 */
@supports (backdrop-filter: blur(20px)) {
  .product-card {
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
  }
}
</style>
