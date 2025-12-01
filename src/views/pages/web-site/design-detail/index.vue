<template>
  <div class="h-full bg-luxury-pearl overflow-hidden relative" ref="pageContainer">
    <!-- 背景纹理层 -->
    <div class="absolute inset-0 opacity-[0.02] pointer-events-none">
      <div class="luxury-texture-pattern"></div>
    </div>
    <!-- 返回按钮 - 桌面端 -->
    <button 
      @click="goBack"
      class="hidden lg:block fixed top-10 left-10 z-50 w-14 h-14 bg-white/98 backdrop-blur-xl border border-white/40 rounded-full shadow-luxury-elegant hover:shadow-luxury-hover transition-all duration-500 flex items-center justify-center group luxury-button-elegant"
    >
      <LeftOutlined class="text-luxury-charcoal group-hover:transform group-hover:-translate-x-1 transition-all duration-500" />
    </button>

    <!-- 加载状态 -->
    <div v-if="loading" class="flex flex-col justify-center items-center flex-1 space-y-12">
      <div class="relative">
        <div class="w-20 h-20 border-2 border-luxury-champagne/20 rounded-full animate-spin border-t-luxury-champagne"></div>
        <div class="absolute inset-3 border border-luxury-cream/30 rounded-full animate-pulse"></div>
        <div class="absolute inset-6 border border-luxury-gold/40 rounded-full animate-ping"></div>
      </div>
      <div class="text-center space-y-4">
        <p class="text-luxury-charcoal text-sm font-light tracking-[0.3em] uppercase luxury-sans">Atelier Loading</p>
        <div class="w-24 h-px bg-gradient-to-r from-transparent via-luxury-champagne via-luxury-gold to-transparent mx-auto"></div>
      </div>
    </div>
    
    <!-- 主内容 -->
    <div v-else-if="designDetail" class="w-full h-full flex flex-col">
      <!-- 桌面端布局 -->
      <div class="hidden lg:block h-full">
        <div class="h-full flex">
          <!-- 左侧信息和选择器区域 -->
          <!-- 左侧信息区域 -->
          <div class="w-1/3 xl:w-2/5 bg-luxury-pearl border-r border-luxury-cream/60 h-full flex flex-col">
            <!-- 文字信息区域 - 固定高度 -->
            <div class="flex-shrink-0 p-8 xl:p-12">
              <!-- 装饰线条 -->
              <div class="w-16 h-0.5 bg-gradient-to-r from-luxury-champagne via-luxury-gold to-luxury-rose mb-4 luxury-accent-line"></div>
              
              <h1 class="luxury-serif text-3xl xl:text-4xl font-extralight text-luxury-charcoal mb-3 tracking-tight leading-[1.1] luxury-title-elegant">
            {{ designDetail.title }}
          </h1>
          
              <!-- 作品描述 -->
              <p class="text-base text-luxury-muted font-light leading-[1.6] mb-4 luxury-sans" v-if="designDetail.description">
            {{ designDetail.description }}
          </p>
              
              <!-- 创建信息 -->
              <div class="space-y-2">
                <div class="luxury-info-item">
                  <span class="text-xs uppercase tracking-[0.2em] text-luxury-champagne font-medium w-20 luxury-label">Artisan</span>
                  <div class="flex-1 h-px bg-gradient-to-r from-luxury-champagne/40 via-luxury-gold/30 to-transparent luxury-divider"></div>
                  <span class="text-sm text-luxury-charcoal font-light luxury-sans">{{ designDetail.designerName }}</span>
                </div>
                
                <div class="luxury-info-item">
                  <span class="text-xs uppercase tracking-[0.2em] text-luxury-champagne font-medium w-20 luxury-label">Époque</span>
                  <div class="flex-1 h-px bg-gradient-to-r from-luxury-champagne/40 via-luxury-gold/30 to-transparent luxury-divider"></div>
                  <span class="text-sm text-luxury-charcoal font-light luxury-sans">{{ formatDate(designDetail.createdAt) }}</span>
                </div>
                
              </div>
            </div>
              
            <!-- 桌面端图片选择器 - 可滚动区域 -->
            <div class="flex-1 border-t border-luxury-cream/30 bg-white/20 backdrop-blur-sm relative">
              <!-- 选择器标题 -->
              <div class="absolute top-0 left-0 right-0 flex items-center space-x-4 p-6 pb-4 bg-white/20 backdrop-blur-sm z-10">
                <div class="w-8 h-0.5 bg-luxury-champagne luxury-accent-line"></div>
                <h3 class="text-xs uppercase tracking-[0.2em] text-luxury-champagne font-medium luxury-label">Atelier</h3>
                <div class="flex-1 h-0.5 bg-gradient-to-r from-luxury-champagne/40 to-transparent luxury-accent-line"></div>
              </div>
              
              <!-- 缩略图网格 - 固定位置可滚动容器 -->
              <div class="absolute top-16 left-0 right-0 bottom-0 px-6 pb-6 overflow-y-auto custom-scrollbar-luxury" 
                   style="touch-action: pan-y; overscroll-behavior: contain;"
                   @wheel.passive="true">
                <div class="grid grid-cols-3 xl:grid-cols-4 gap-3 pt-4">
                  <div 
                    v-for="(image, index) in allImages" 
                    :key="index"
                    class="aspect-square overflow-hidden cursor-pointer transition-all duration-500 group luxury-thumbnail-elegant rounded-xl"
                    :class="{
                      'ring-2 ring-luxury-champagne ring-offset-2 ring-offset-white/80 shadow-luxury-strong': selectedImageIndex === index,
                      'opacity-80 hover:opacity-100 hover:ring-1 hover:ring-luxury-cream/60 hover:ring-offset-1': selectedImageIndex !== index
                    }"
                    @click="selectImage(index)"
                  >
                    <img 
                      :src="image" 
                      :alt="`Pièce ${index + 1}`" 
                      class="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 luxury-image-enhance"
                    />
                  </div>

                </div>
                <div class="h-20"></div>

              </div>
            </div>
          </div>
          
          <!-- 右侧大图展示区域 -->
          <div class="flex-1 bg-luxury-canvas h-full flex items-center justify-center luxury-main-gallery overflow-hidden">
            <div class="w-full h-full flex items-center justify-center p-4 xl:p-8">
              <div class="luxury-main-image-container-elegant max-w-full max-h-full">
                <div class="luxury-image-frame-elegant max-h-[calc(100vh-8rem)]">
                  <img 
                    :src="selectedImage" 
                    :alt="designDetail.title"
                    class="luxury-main-image-elegant w-auto h-auto max-w-full max-h-full object-contain"
                    style="max-height: calc(100vh - 12rem);"
                    @load="onMainImageLoad"
                  />
                </div>
                <!-- 阴影装饰 -->
                <div class="luxury-image-shadow"></div>
              </div>
            </div>
          </div>
          </div>
        </div>
        
      <!-- 移动端布局 -->
      <div class="block lg:hidden h-full flex flex-col overflow-hidden">
        <!-- 移动端浮动图片选择器 -->
        <div 
          v-if="allImages.length > 1"
          :class="[
            'fixed top-6 left-6 right-6 z-50 bg-white/95 backdrop-blur-xl border border-luxury-cream/40 rounded-3xl shadow-luxury-floating transition-all duration-500',
            isFloatingVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
          ]"
        >
          <div class="flex items-center gap-4 p-6">
          <!-- 左箭头 -->
          <button 
            v-show="showNavigation"
            class="flex-shrink-0 w-10 h-10 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-70 transition-all duration-300 flex items-center justify-center rounded-full bg-luxury-pearl/80 hover:bg-luxury-cream/60"
            @click="scrollLeft"
            :disabled="!canScrollLeft"
          >
              <LeftOutlined class="text-base text-luxury-charcoal" />
          </button>
          
          <!-- 图片选择器包装器 -->
          <div class="flex-1 overflow-hidden" ref="selectorWrapper">
            <div 
                class="flex gap-3 overflow-x-auto scrollbar-hide py-1 scroll-smooth" 
              ref="imageSelector"
              style="scrollbar-width: none; -ms-overflow-style: none;"
            >
              <div 
                v-for="(image, index) in allImages" 
                :key="index"
                  class="flex-shrink-0 w-12 h-12 overflow-hidden cursor-pointer transition-all duration-300 rounded-lg"
                :class="{
                    'ring-2 ring-black ring-offset-1': selectedImageIndex === index,
                    'opacity-60 hover:opacity-90': selectedImageIndex !== index
                }"
                @click="selectImage(index)"
              >
                <img 
                  :src="image" 
                    :alt="`Image ${index + 1}`" 
                    class="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
          
          <!-- 右箭头 -->
          <button 
            v-show="showNavigation"
            class="flex-shrink-0 w-8 h-8 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-70 transition-opacity duration-200 flex items-center justify-center"
            @click="scrollRight"
            :disabled="!canScrollRight"
          >
              <RightOutlined class="text-sm text-black" />
          </button>
        </div>
      </div>
      
        <div class="flex-1 overflow-y-auto">
          <!-- 移动端标题和信息区域 -->
          <div class="bg-luxury-pearl px-8 py-16 border-b border-luxury-cream/40">
            <!-- 装饰线条 -->
            <div class="w-20 h-0.5 bg-gradient-to-r from-luxury-champagne via-luxury-gold to-luxury-rose mb-8 luxury-accent-line"></div>
            
            <h1 class="luxury-serif text-4xl font-extralight text-luxury-charcoal mb-6 tracking-tight leading-[1.2] luxury-title-elegant">
              {{ designDetail.title }}
            </h1>
            
            <!-- 作品描述 -->
            <p class="text-lg text-luxury-muted font-light leading-[1.7] mb-10 luxury-sans" v-if="designDetail.description">
              {{ designDetail.description }}
            </p>
            
            <!-- 创建信息 -->
            <div class="space-y-4 text-sm font-light luxury-sans">
              <div class="flex items-center space-x-3">
                <span class="text-xs uppercase tracking-[0.2em] text-luxury-champagne font-medium w-20">Artisan</span>
                <div class="flex-1 h-px bg-gradient-to-r from-luxury-champagne/40 to-transparent"></div>
                <span class="text-luxury-charcoal">{{ designDetail.designerName }}</span>
              </div>
              <div class="flex items-center space-x-3">
                <span class="text-xs uppercase tracking-[0.2em] text-luxury-champagne font-medium w-20">Époque</span>
                <div class="flex-1 h-px bg-gradient-to-r from-luxury-champagne/40 to-transparent"></div>
                <span class="text-luxury-charcoal">{{ formatDate(designDetail.createdAt) }}</span>
              </div>
            </div>
          </div>
          
          <!-- 移动端图片选择器 (非浮动版本，在顶部显示) -->
          <div v-if="allImages.length > 1" class="bg-luxury-pearl border-t border-luxury-cream/40 px-8 py-8">
            <div class="flex items-center gap-4">
              <!-- 左箭头 -->
              <button 
                v-show="showNavigation"
                class="flex-shrink-0 w-10 h-10 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-70 transition-all duration-300 flex items-center justify-center rounded-full bg-luxury-cream/60 hover:bg-luxury-champagne/40"
                @click="scrollLeft"
                :disabled="!canScrollLeft"
              >
                <LeftOutlined class="text-base text-luxury-charcoal" />
              </button>
              
              <!-- 图片选择器包装器 -->
              <div class="flex-1 overflow-hidden">
                <div 
                  class="flex gap-3 overflow-x-auto scrollbar-hide py-1 scroll-smooth" 
                  style="scrollbar-width: none; -ms-overflow-style: none;"
                >
                  <div 
                    v-for="(image, index) in allImages" 
                    :key="index"
                    class="flex-shrink-0 w-20 h-20 overflow-hidden cursor-pointer transition-all duration-500 rounded-xl luxury-thumbnail-elegant"
                    :class="{
                      'ring-2 ring-luxury-champagne ring-offset-2 ring-offset-luxury-pearl shadow-luxury': selectedImageIndex === index,
                      'opacity-75 hover:opacity-100 hover:ring-1 hover:ring-luxury-cream/60 hover:ring-offset-1': selectedImageIndex !== index
                    }"
                    @click="selectImage(index)"
                  >
                    <img 
                      :src="image" 
                      :alt="`Pièce ${index + 1}`" 
                      class="w-full h-full object-cover transition-transform duration-500 hover:scale-110 luxury-image-enhance"
                    />
                  </div>
                </div>
              </div>
              
              <!-- 右箭头 -->
              <button 
                v-show="showNavigation"
                class="flex-shrink-0 w-10 h-10 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-70 transition-all duration-300 flex items-center justify-center rounded-full bg-luxury-cream/60 hover:bg-luxury-champagne/40"
                @click="scrollRight"
                :disabled="!canScrollRight"
              >
                <RightOutlined class="text-base text-luxury-charcoal" />
              </button>
            </div>
          </div>
          
          <!-- 移动端大图展示区域 -->
          <div class="bg-luxury-canvas px-8 py-16 min-h-[70vh] flex items-center justify-center luxury-mobile-gallery">
            <div class="luxury-mobile-image-container">
              <div class="luxury-mobile-image-frame">
          <img 
            :src="selectedImage" 
            :alt="designDetail.title"
                  class="max-w-full max-h-[60vh] object-contain luxury-mobile-image"
            @load="onMainImageLoad"
          />
              </div>
              <!-- 阴影装饰 -->
              <div class="luxury-mobile-image-shadow"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 错误状态 -->
    <div v-else class="flex flex-col justify-center items-center min-h-screen text-center bg-luxury-pearl">
      <div class="mb-12">
        <!-- 装饰线条 -->
        <div class="w-24 h-0.5 bg-gradient-to-r from-luxury-champagne via-luxury-gold to-luxury-rose mb-8 mx-auto luxury-accent-line"></div>
        
        <h2 class="luxury-serif text-4xl font-light text-luxury-charcoal mb-6 tracking-wide">Pièce Introuvable</h2>
        <p class="text-luxury-muted font-light text-xl luxury-sans">L'œuvre que vous cherchez n'existe pas dans notre atelier.</p>
      </div>
      <button 
        @click="goBack"
        class="px-12 py-4 border-2 border-luxury-champagne text-luxury-charcoal font-light hover:bg-luxury-champagne hover:text-luxury-charcoal transition-all duration-500 tracking-wider uppercase text-sm luxury-button-elegant rounded-full"
      >
        Retour
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LeftOutlined, RightOutlined } from '@ant-design/icons-vue'
import designApi, { type IDesignDetailRes } from '@/common/apis/web-site/designApi'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

// 响应式数据
const loading = ref(true)
const designDetail = ref<IDesignDetailRes | null>(null)
const selectedImageIndex = ref(0)
const selectorWrapper = ref<HTMLElement>()
const imageSelector = ref<HTMLElement>()
const pageContainer = ref<HTMLElement>()
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const showNavigation = ref(false)
const isFloatingVisible = ref(false)
const scrollY = ref(0)
const lastScrollY = ref(0)

// 计算属性
const allImages = computed(() => {
  if (!designDetail.value) return []
  return [designDetail.value.coverImgUrl, ...designDetail.value.imgUrls]
})

const selectedImage = computed(() => {
  return allImages.value[selectedImageIndex.value] || ''
})

// 方法
const fetchDesignDetail = async () => {
  try {
    loading.value = true
    const id = Number(route.params.id)
    
    if (!id || isNaN(id)) {
      designDetail.value = null
      return
    }
    
    const response = await designApi.getDesignDetail(id)
    
    if (response.isSuccess && response.data) {
      designDetail.value = response.data
      selectedImageIndex.value = 0
      
      await nextTick()
      updateScrollButtons()
    } else {
      designDetail.value = null
    }
  } catch (error) {
    console.error('获取设计作品详情失败:', error)
    designDetail.value = null
  } finally {
    loading.value = false
  }
}

const selectImage = (index: number) => {
  selectedImageIndex.value = index
}

const scrollLeft = () => {
  if (!imageSelector.value) return
  
  const scrollAmount = 200
  imageSelector.value.scrollBy({
    left: -scrollAmount,
    behavior: 'smooth'
  })
  
  setTimeout(updateScrollButtons, 300)
}

const scrollRight = () => {
  if (!imageSelector.value) return
  
  const scrollAmount = 200
  imageSelector.value.scrollBy({
    left: scrollAmount,
    behavior: 'smooth'
  })
  
  setTimeout(updateScrollButtons, 300)
}

const updateScrollButtons = () => {
  if (!imageSelector.value || !selectorWrapper.value) return
  
  const selector = imageSelector.value
  const wrapper = selectorWrapper.value
  
  canScrollLeft.value = selector.scrollLeft > 0
  canScrollRight.value = selector.scrollLeft < (selector.scrollWidth - wrapper.clientWidth)
  showNavigation.value = selector.scrollWidth > wrapper.clientWidth
}

const onMainImageLoad = () => {
  // 主图加载完成后的处理
}

const formatDate = (dateString: string) => {
  return dayjs(dateString).format('YYYY-MM-DD')
}

const goBack = () => {
  router.back()
}

// 移动端滚动处理
const handleScroll = () => {
  if (window.innerWidth >= 1024) return // 只在移动端处理
  
  scrollY.value = window.scrollY
  const currentScrollY = scrollY.value
  
  // 检测滚动方向
  const isScrollingDown = currentScrollY > lastScrollY.value
  const isScrollingUp = currentScrollY < lastScrollY.value
  
  // 滚动超过300px后显示浮动选择器
  if (currentScrollY > 300) {
    if (isScrollingUp) {
      isFloatingVisible.value = true
    } else if (isScrollingDown && currentScrollY > lastScrollY.value + 50) {
      isFloatingVisible.value = false
    }
  } else {
    isFloatingVisible.value = false
  }
  
  lastScrollY.value = currentScrollY
}

// 防抖函数
const debounce = (func: Function, wait: number) => {
  let timeout: ReturnType<typeof setTimeout>
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

const debouncedHandleScroll = debounce(handleScroll, 10)

// 生命周期
onMounted(() => {
  fetchDesignDetail()
  
  // 监听窗口大小变化和滚动
  window.addEventListener('resize', updateScrollButtons)
  window.addEventListener('scroll', debouncedHandleScroll, { passive: true })
})

// 清理
import { onUnmounted } from 'vue'
onUnmounted(() => {
  window.removeEventListener('resize', updateScrollButtons)
  window.removeEventListener('scroll', debouncedHandleScroll)
})
</script>

<style scoped>
/* 隐藏滚动条的自定义样式 */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* 文本截断样式 */
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 奢侈品风格的自定义样式 */
.luxury-text {
  font-family: 'Playfair Display', 'Times New Roman', serif;
}

/* 高级的模糊背景效果 */
.backdrop-blur-md {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* 精致的阴影效果 */
.luxury-shadow {
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* 图片悬停效果 */
.image-hover-effect {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.image-hover-effect:hover {
  transform: scale(1.02);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

/* 按钮悬停效果 */
.luxury-button {
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.luxury-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.luxury-button:hover::before {
  left: 100%;
}

/* 浮动选择器的进入/退出动画 */
@keyframes slideInDown {
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideOutUp {
  from {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: translateY(-100%);
    opacity: 0;
  }
}

.floating-selector-enter {
  animation: slideInDown 0.3s ease-out;
}

.floating-selector-exit {
  animation: slideOutUp 0.3s ease-out;
}

/* 加载动画 */
@keyframes luxury-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.luxury-spinner {
  animation: luxury-spin 1s linear infinite;
}

/* 自定义滚动条 - 桌面端 */
@media (min-width: 1024px) {
  .custom-scrollbar::-webkit-scrollbar {
    width: 4px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.05);
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 2px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.3);
  }
}

/* 响应式断点优化 */
@media (max-width: 768px) {
  .mobile-padding {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}

@media (max-width: 640px) {
  .mobile-text-sm {
    font-size: 0.875rem;
  }
  
  .mobile-text-base {
    font-size: 1rem;
  }
  
  .mobile-text-lg {
    font-size: 1.125rem;
  }
}

/* 触摸设备优化 */
@media (hover: none) {
  .touch-optimized {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
}

/* 图片网格布局优化 */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

@media (max-width: 640px) {
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
}

/* === 奢侈品配色方案 === */
:root {
  --luxury-gold: #D4AF37;
  --luxury-champagne: #F7E7CE;
  --luxury-rose: #E8B4B8;
  --luxury-charcoal: #1a1a1a;
  --luxury-pearl: #FEFEFE;
  --luxury-cream: #F9F7F4;
  --luxury-muted: #64748B;
  --luxury-canvas: #FBFAF9;
  --luxury-platinum: #E5E7EB;
  --luxury-bronze: #CD7F32;
}

/* === 奢侈品配色工具类 === */
.bg-luxury-gradient {
  background: linear-gradient(135deg, 
    #fafaf9 0%, 
    #f8f9fa 25%, 
    #ffffff 50%, 
    #f8f9fa 75%, 
    #fafaf9 100%);
  background-size: 300% 300%;
  animation: luxuryShift 20s ease-in-out infinite;
}

@keyframes luxuryShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.bg-luxury-pearl { background-color: var(--luxury-pearl); }
.bg-luxury-canvas { background-color: var(--luxury-canvas); }
.bg-luxury-cream { background-color: var(--luxury-cream); }
.text-luxury-charcoal { color: var(--luxury-charcoal); }
.text-luxury-gold { color: var(--luxury-gold); }
.text-luxury-champagne { color: var(--luxury-champagne); }
.text-luxury-muted { color: var(--luxury-muted); }
.border-luxury-cream { border-color: var(--luxury-cream); }
.border-luxury-gold { border-color: var(--luxury-gold); }
.ring-luxury-gold { --tw-ring-color: var(--luxury-gold); }
.ring-luxury-champagne { --tw-ring-color: var(--luxury-champagne); }
.ring-luxury-cream { --tw-ring-color: var(--luxury-cream); }
.ring-offset-luxury-pearl { --tw-ring-offset-color: var(--luxury-pearl); }

/* === 奢侈品字体系统 === */
.luxury-serif {
  font-family: 'Playfair Display', 'Cormorant Garamond', 'EB Garamond', 'Times New Roman', serif;
  font-feature-settings: 'liga', 'kern', 'swsh', 'calt';
  font-optical-sizing: auto;
}

.luxury-sans {
  font-family: 'Inter', 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif;
  font-feature-settings: 'liga', 'kern', 'calt';
}

.luxury-title {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  letter-spacing: -0.02em;
  animation: titleFadeIn 1.2s ease-out;
}

.luxury-title-elegant {
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  letter-spacing: -0.03em;
  animation: titleElegantFadeIn 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-label {
  font-family: 'Inter', sans-serif;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

@keyframes titleFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes titleElegantFadeIn {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.98);
    filter: blur(2px);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

/* === 奢侈品阴影系统 === */
.shadow-luxury {
  box-shadow: 
    0 10px 25px -3px rgba(0, 0, 0, 0.08),
    0 4px 6px -2px rgba(0, 0, 0, 0.03),
    0 0 0 1px rgba(0, 0, 0, 0.02);
}

.shadow-luxury-hover {
  box-shadow: 
    0 20px 40px -4px rgba(0, 0, 0, 0.12),
    0 8px 16px -4px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(0, 0, 0, 0.03);
}

.shadow-luxury-elegant {
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.06),
    0 4px 16px rgba(0, 0, 0, 0.04),
    0 2px 8px rgba(0, 0, 0, 0.03),
    0 0 0 1px rgba(255, 255, 255, 0.05);
}

.shadow-luxury-elevated {
  box-shadow: 
    0 16px 48px rgba(0, 0, 0, 0.1),
    0 8px 24px rgba(0, 0, 0, 0.08),
    0 4px 12px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(212, 175, 55, 0.1);
}

.shadow-luxury-floating {
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.08),
    0 8px 30px rgba(0, 0, 0, 0.06),
    0 4px 15px rgba(0, 0, 0, 0.04),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

/* === 主图容器效果 === */
.luxury-main-image-container {
  max-width: 85%;
  margin: 0 auto;
}

.luxury-main-image-container-elegant {
  max-width: 90%;
  margin: 0 auto;
  position: relative;
}

.luxury-image-frame {
  position: relative;
  padding: 24px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(250, 250, 249, 0.8));
  backdrop-filter: blur(20px);
  border: 1px solid rgba(213, 175, 55, 0.1);
  border-radius: 8px;
  box-shadow: 
    0 25px 50px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(255, 255, 255, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-image-frame-elegant {
  position: relative;
  padding: 24px;
  background: linear-gradient(145deg, 
    rgba(255, 255, 255, 0.98), 
    rgba(249, 247, 244, 0.95),
    rgba(255, 255, 255, 0.98));
  backdrop-filter: blur(30px);
  border: 2px solid rgba(247, 231, 206, 0.3);
  border-radius: 16px;
  box-shadow: 
    0 32px 64px rgba(0, 0, 0, 0.08),
    0 16px 32px rgba(0, 0, 0, 0.06),
    0 8px 16px rgba(0, 0, 0, 0.04),
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 2px 0 rgba(255, 255, 255, 0.4);
  transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  overflow: hidden;
  max-height: calc(100vh - 8rem);
}

.luxury-image-frame:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 
    0 40px 80px rgba(0, 0, 0, 0.12),
    0 0 0 1px rgba(213, 175, 55, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.luxury-image-frame-elegant:hover {
  transform: translateY(-12px) scale(1.03);
  box-shadow: 
    0 48px 96px rgba(0, 0, 0, 0.12),
    0 24px 48px rgba(0, 0, 0, 0.08),
    0 12px 24px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(247, 231, 206, 0.4),
    inset 0 4px 0 rgba(255, 255, 255, 0.5);
}

.luxury-main-image {
  border-radius: 4px;
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  filter: contrast(1.02) saturate(1.05) brightness(1.01);
}

.luxury-main-image-elegant {
  border-radius: 12px;
  transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  filter: contrast(1.03) saturate(1.08) brightness(1.02);
}

.luxury-main-image:hover {
  filter: contrast(1.05) saturate(1.08) brightness(1.02);
}

.luxury-main-image-elegant:hover {
  filter: contrast(1.06) saturate(1.12) brightness(1.04);
}

.luxury-image-shadow {
  position: absolute;
  bottom: -20px;
  left: 10%;
  right: 10%;
  height: 20px;
  background: radial-gradient(ellipse, rgba(0, 0, 0, 0.1) 0%, transparent 70%);
  z-index: -1;
  transition: all 1s ease;
}

.luxury-main-image-container-elegant:hover .luxury-image-shadow {
  bottom: -32px;
  background: radial-gradient(ellipse, rgba(0, 0, 0, 0.15) 0%, transparent 70%);
}

/* === 缩略图效果 === */
.luxury-thumbnail {
  position: relative;
  overflow: hidden;
  background: linear-gradient(145deg, #ffffff, #fafaf9);
}

.luxury-thumbnail-elegant {
  position: relative;
  overflow: hidden;
  background: linear-gradient(145deg, 
    rgba(255, 255, 255, 0.95), 
    rgba(249, 247, 244, 0.9),
    rgba(255, 255, 255, 0.95));
  border: 1px solid rgba(247, 231, 206, 0.2);
}

.luxury-thumbnail::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(213, 175, 55, 0.05) 50%, transparent 100%);
  opacity: 0;
  transition: opacity 0.6s ease;
}

.luxury-thumbnail-elegant::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    transparent 0%, 
    rgba(247, 231, 206, 0.08) 30%,
    rgba(213, 175, 55, 0.06) 50%,
    rgba(232, 180, 184, 0.04) 70%,
    transparent 100%);
  opacity: 0;
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-thumbnail:hover::after {
  opacity: 1;
}

.luxury-thumbnail-elegant:hover::after {
  opacity: 1;
}

.luxury-selected {
  transform: scale(1.02);
  z-index: 10;
}

.luxury-image-enhance {
  filter: contrast(1.02) saturate(1.05) brightness(1.01);
}

.luxury-image-enhance:hover {
  filter: contrast(1.08) saturate(1.15) brightness(1.03);
}

/* === 新增的奢侈品效果 === */

/* 背景纹理 */
.luxury-texture-pattern {
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(circle at 25% 25%, rgba(212, 175, 55, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(247, 231, 206, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(232, 180, 184, 0.02) 0%, transparent 50%);
  background-size: 200px 200px, 300px 300px, 150px 150px;
  animation: textureFloat 30s ease-in-out infinite;
}

@keyframes textureFloat {
  0%, 100% { 
    background-position: 0% 0%, 100% 100%, 50% 50%; 
    opacity: 0.6;
  }
  50% { 
    background-position: 100% 100%, 0% 0%, 25% 75%; 
    opacity: 1;
  }
}

/* 奢侈品按钮效果 */
.luxury-button-elegant {
  position: relative;
  overflow: hidden;
  transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-button-elegant::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, 
    transparent, 
    rgba(247, 231, 206, 0.3), 
    rgba(212, 175, 55, 0.2),
    rgba(247, 231, 206, 0.3),
    transparent);
  transition: left 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-button-elegant:hover::before {
  left: 100%;
}

.luxury-button-elegant:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.1),
    0 8px 20px rgba(212, 175, 55, 0.15);
}

/* 信息项目效果 */
.luxury-info-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  transition: all 0.4s ease;
  position: relative;
}

.luxury-info-item::before {
  content: '';
  position: absolute;
  left: -20px;
  right: -20px;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, 
    transparent, 
    rgba(247, 231, 206, 0.05), 
    transparent);
  opacity: 0;
  transition: opacity 0.4s ease;
  border-radius: 8px;
}

.luxury-info-item:hover::before {
  opacity: 1;
}

.luxury-info-item:hover {
  transform: translateX(4px);
}

/* 装饰线条效果 */
.luxury-accent-line {
  position: relative;
  overflow: hidden;
}

.luxury-accent-line::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, 
    transparent,
    rgba(255, 255, 255, 0.6),
    transparent);
  animation: shimmer 3s ease-in-out infinite;
}

@keyframes shimmer {
  0% { left: -100%; }
  50% { left: 100%; }
  100% { left: 100%; }
}

.luxury-divider {
  position: relative;
  height: 1px;
  background: linear-gradient(90deg, 
    transparent,
    rgba(247, 231, 206, 0.6),
    rgba(212, 175, 55, 0.4),
    rgba(232, 180, 184, 0.3),
    transparent);
  transition: all 0.4s ease;
}

.luxury-info-item:hover .luxury-divider {
  background: linear-gradient(90deg, 
    transparent,
    rgba(247, 231, 206, 0.8),
    rgba(212, 175, 55, 0.6),
    rgba(232, 180, 184, 0.5),
    transparent);
}

/* 主布局区域效果 */
.luxury-main-gallery {
  position: relative;
}

.luxury-main-gallery::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 20%, rgba(247, 231, 206, 0.02) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(232, 180, 184, 0.02) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}

/* 自定义滚动条 - 奢侈品风格 */
.custom-scrollbar-luxury::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar-luxury::-webkit-scrollbar-track {
  background: rgba(247, 231, 206, 0.1);
  border-radius: 3px;
}

.custom-scrollbar-luxury::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, 
    rgba(212, 175, 55, 0.3),
    rgba(247, 231, 206, 0.4),
    rgba(212, 175, 55, 0.3));
  border-radius: 3px;
  transition: all 0.3s ease;
}

.custom-scrollbar-luxury::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, 
    rgba(212, 175, 55, 0.5),
    rgba(247, 231, 206, 0.6),
    rgba(212, 175, 55, 0.5));
}

/* 高端的渐变背景 - 保持原有 */
.luxury-gradient {
  background: linear-gradient(135deg, 
    rgba(249, 250, 251, 1) 0%, 
    rgba(243, 244, 246, 1) 25%, 
    rgba(249, 250, 251, 1) 50%, 
    rgba(243, 244, 246, 1) 75%, 
    rgba(249, 250, 251, 1) 100%);
  background-size: 400% 400%;
  animation: luxuryGradient 8s ease infinite;
}

@keyframes luxuryGradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* === 移动端奢侈品效果 === */

.luxury-mobile-gallery {
  position: relative;
  background: linear-gradient(135deg, 
    rgba(251, 250, 249, 1), 
    rgba(249, 247, 244, 0.95),
    rgba(251, 250, 249, 1));
}

.luxury-mobile-gallery::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 30% 30%, rgba(247, 231, 206, 0.03) 0%, transparent 60%),
    radial-gradient(circle at 70% 70%, rgba(232, 180, 184, 0.02) 0%, transparent 60%);
  pointer-events: none;
}

.luxury-mobile-image-container {
  position: relative;
  max-width: 100%;
  margin: 0 auto;
}

.luxury-mobile-image-frame {
  position: relative;
  padding: 20px;
  background: linear-gradient(145deg, 
    rgba(255, 255, 255, 0.98), 
    rgba(249, 247, 244, 0.95),
    rgba(255, 255, 255, 0.98));
  backdrop-filter: blur(20px);
  border: 1px solid rgba(247, 231, 206, 0.2);
  border-radius: 20px;
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.06),
    0 8px 20px rgba(0, 0, 0, 0.04),
    0 4px 10px rgba(0, 0, 0, 0.03),
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 2px 0 rgba(255, 255, 255, 0.3);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.luxury-mobile-image {
  border-radius: 16px;
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  filter: contrast(1.02) saturate(1.05) brightness(1.01);
}

.luxury-mobile-image-shadow {
  position: absolute;
  bottom: -15px;
  left: 10%;
  right: 10%;
  height: 15px;
  background: radial-gradient(ellipse, rgba(0, 0, 0, 0.08) 0%, transparent 70%);
  z-index: -1;
  transition: all 0.8s ease;
}

/* 移动端响应式优化 */
@media (max-width: 640px) {
  .luxury-mobile-image-frame {
    padding: 16px;
    border-radius: 16px;
  }
  
  .luxury-mobile-image {
    border-radius: 12px;
  }
  
  .luxury-mobile-image-container {
    padding: 0 16px;
  }
}

@media (max-width: 480px) {
  .luxury-mobile-image-frame {
    padding: 12px;
    border-radius: 12px;
  }
  
  .luxury-mobile-image {
    border-radius: 8px;
  }
}
</style>
