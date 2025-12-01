<script setup lang="ts">
import { computed, onMounted, ref, nextTick } from "vue";
import { useDeviceInfo } from '@/composition/useIsMobile'
import { useWeixinVideoAutoplay } from "@/composition/useWeixinVideoAutoplay";
import { IHomePageFeaturedProductItem } from "@/common/apis/base/interface";

interface CompatibleFeaturedProductItem extends Omit<IHomePageFeaturedProductItem, 'sortOrder'> {
  sortOrder?: number;
}

const props = withDefaults(defineProps<{
  item: CompatibleFeaturedProductItem,
  isPreview?: boolean,
  refreshKey?: number
}>(), {
  isPreview: false,
  refreshKey: 0
})

const { isMobile } = useDeviceInfo()

const containerHeight = computed(() => {
  if (props.isPreview) return '600px'
  if (!isMobile.value) return '100vh'
  const windowHeight = window.innerHeight
  return windowHeight < 900 ? '900px' : `${windowHeight}px`
})

const windowHeight = ref(window.innerHeight)
const emit = defineEmits<{
  onDetailClick: [productId: number]
  onBuyClick: [productId: number]
}>()

// 鼠标事件处理
const handleMouseEnter = () => {
  imgZIndex.value = 30
  maskOpacity.value = 0.6 // hover时遮罩层变亮
}

const handleMouseLeave = () => {
  imgZIndex.value = 15
  maskOpacity.value = 0.7 // 默认遮罩层更暗
}

const handleDetailClick = () => emit('onDetailClick', props.item.productId)
const handleBuyClick = () => emit('onBuyClick', props.item.productId)

// 移动端点击动画处理
const handleMobileClick = () => {
  if (isMobile.value) {
    mobileAnimationActive.value = !mobileAnimationActive.value
    if (mobileAnimationActive.value) {
      imgZIndex.value = 30
      maskOpacity.value = 0.6
    } else {
      imgZIndex.value = 15
      maskOpacity.value = 0.7
    }
  }
  showDesc.value = !showDesc.value
}

// 图片 z-index 控制
const imgZIndex = ref(15) // 默认在遮罩层上面但低于其他内容
const imgRef = ref<HTMLElement | null>(null)
const showDesc = ref(false)
// 遮罩层透明度控制
const maskOpacity = ref(0.7) // 默认更暗一点
// 移动端点击动画状态
const mobileAnimationActive = ref(false)

onMounted(() => {
  if (!props.isPreview) {
    window.addEventListener('resize', () => {
      windowHeight.value = window.innerHeight
    })
    useWeixinVideoAutoplay()

    // 移动端不再使用 IntersectionObserver，改为点击触发动画
  }
})
</script>

<template>
  <div
    class="w-full min-h-screen relative overflow-hidden"
    :style="{ height: containerHeight }"
  >
    <!-- 背景视频 -->
    <video
      v-if="!isMobile && item.desktopBg"
      :key="`desktop-${refreshKey}-${item.desktopBg}`"
      class="absolute top-0 left-0 w-full h-full object-cover z-0"
      autoplay muted loop playsinline
    >
      <source :src="item.desktopBg" type="video/mp4" />
      您的浏览器不支持 video 标签。
    </video>
    <video
      v-else-if="isMobile && item.mobileBg"
      :key="`mobile-${refreshKey}-${item.mobileBg}`"
      class="absolute top-0 left-0 w-full h-full object-cover z-0"
      autoplay muted loop playsinline
    >
      <source :src="item.mobileBg" type="video/mp4" />
      您的浏览器不支持 video 标签。
    </video>
    <div
      v-if="!item.desktopBg && !item.mobileBg"
      class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 z-0"
    ></div>

    <!-- 遮罩层 -->
    <div 
      class="absolute top-0 left-0 w-full h-full bg-black z-10 transition-opacity duration-500 ease-out"
      :style="{ opacity: maskOpacity }"
    ></div>

    <!-- 内容区域 -->
    <div class="relative z-20 h-full w-full flex flex-col items-center justify-center text-white">
      <!-- 商品图片 -->
      <div
        ref="imgRef"
        class="group relative transition-all duration-700 ease-out transform"
        :class="{
          'elevated': (!isMobile && imgZIndex > 20) || (isMobile && mobileAnimationActive),
          'hover:scale-105 hover:brightness-110': !isMobile
        }"
        :style="{ 
          zIndex: imgZIndex,
          transform: ((!isMobile && imgZIndex > 20) || (isMobile && mobileAnimationActive)) ? 'translateY(-15px) scale(1.08)' : 'translateY(0) scale(1)',
          filter: ((!isMobile && imgZIndex > 20) || (isMobile && mobileAnimationActive)) ? 'brightness(1.15) contrast(1.15) saturate(1.2)' : 'brightness(1) contrast(1)'
        }"
        @mouseenter="!isMobile && handleMouseEnter()"
        @mouseleave="!isMobile && handleMouseLeave()"
        @click.stop="handleMobileClick"
      >
        <img
          v-if="item.img"
          :src="item.img"
          class="max-w-80 max-h-96 object-fill md:max-w-96 transition-all duration-700 ease-out"
          style="border: none; box-shadow: none;"
          alt="商品图"
        />
        <div
          v-else
          :class="[
            'flex items-center justify-center text-gray-300',
            isPreview ? 'w-64 h-64' : 'w-96 h-96',
          ]"
        >
          <span>暂无图片</span>
        </div>
      </div>

      <!-- 描述区域 -->
      <div
        class="overflow-hidden transition-all duration-500 ease-in-out max-w-md w-full"
        :class="showDesc && item.description  ? 'max-h-40 opacity-100 mt-4 mb-2' : 'max-h-0 opacity-0'"
      >
        <p class="text-white bg-black/70 px-4 py-2 rounded text-sm text-center">
          {{ item.description || '暂无描述' }}
        </p>
      </div>

      <!-- 标题 -->
      <h1 :class="[
        'font-extrabold mt-2 text-center',
        isPreview ? 'text-2xl' : 'text-3xl'
      ]">
        {{ item.title || '产品标题' }}
      </h1>

      <!-- 副标题 -->
      <p v-if="item.description" :class="[
        'text-gray-300 mt-2 max-w-xl text-center',
        isPreview ? 'text-base' : 'text-lg'
      ]">
        {{ item.subTitle || '产品副标题' }}
      </p>

      <!-- 按钮区域 -->
      <div :class="['flex gap-4 mb-6', isPreview ? 'mt-16' : 'mt-24']">
        <button
          class="rounded-full cursor-pointer border-2 text-yellow-400 border-yellow-400 bg-transparent font-semibold hover:text-yellow-300 hover:border-yellow-300 transition-colors duration-300"
          @click="handleDetailClick"
        >
          了解更多
        </button>
        <button
          class="rounded-full border-2 cursor-pointer text-[#d71345] border-[#d71345] bg-transparent font-semibold hover:text-white hover:bg-[#d71345] transition-colors duration-300"
          @click="handleBuyClick"
        >
          选购
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.group {
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
  
  img {
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
    transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  // 高级感的过渡效果
  &:hover:not(.mobile) {
    transform: translateY(-10px) scale(1.05);
    filter: brightness(1.1) contrast(1.1) saturate(1.1);
  }
}

// 提升状态的特殊效果
.group {
  &.elevated {
    transform: translateY(-15px) scale(1.08) !important;
    filter: brightness(1.15) contrast(1.15) saturate(1.2) !important;
    
    img {
      transform: scale(1.02);
    }
  }
}

// 移动端特殊动画效果
@media (max-width: 768px) {
  .group {
    transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1), filter 0.7s cubic-bezier(0.4, 0, 0.2, 1);
    
    &.elevated {
      animation: elevateImageMobile 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    
    &:not(.elevated) {
      animation: resetImageMobile 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
  }
}

@keyframes elevateImageMobile {
  0% {
    transform: translateY(0) scale(1);
    filter: brightness(1) contrast(1);
  }
  100% {
    transform: translateY(-15px) scale(1.08);
    filter: brightness(1.15) contrast(1.15) saturate(1.2);
  }
}

@keyframes resetImageMobile {
  0% {
    transform: translateY(-15px) scale(1.08);
    filter: brightness(1.15) contrast(1.15) saturate(1.2);
  }
  100% {
    transform: translateY(0) scale(1);
    filter: brightness(1) contrast(1);
  }
}
</style>
