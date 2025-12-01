<script setup lang="ts">
import {onMounted, ref, nextTick, onUnmounted, watch} from "vue"
import productApi from "@/common/apis/web-site/productApi"
import {IHomePageSeriesItem} from "@/common/apis/base/interface"
import {useDeviceInfo} from "@/composition/useIsMobile"
import SerisesBg from "@/views/pages/web-site/series/serises-bg.vue"
import router from "@/plugin/router"
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

// 全局类型声明
declare global {
  interface Window {
    seriesTimeouts?: number[];
  }
}

const { t } = useI18n()
const list = ref<IHomePageSeriesItem[]>([])
const visibleItems = ref<boolean[]>([])
const visibilityRatios = ref<number[]>([]) // 新增：存储每个item的可见比例
const itemsRefs = ref<any[]>([])
const showItems = ref<boolean[]>([])
const {isMobile} = useDeviceInfo()
const route = useRoute()

// 移动端分页加载优化
const itemsPerPage = ref(isMobile.value ? 5 : 10) // 移动端每页显示更少项目
const currentPage = ref(1)
const displayedItems = ref<IHomePageSeriesItem[]>([])

const loading = ref(true)
const loadingMore = ref(false) // 加载更多的状态
const scrollY = ref(0)
const mouseX = ref(0)
const mouseY = ref(0)
const isMounted = ref(false) // 组件挂载状态

// 存储观察器实例
let intersectionObserver: IntersectionObserver | null = null;

// 获取系列列表
const getSeriesList = async (parentId?: number) => {
  const res = await productApi.getSeriesList(parentId)
  if (res.isSuccess) {
    list.value = res.data.series
    
    // 初始化显示项目（分页）
    updateDisplayedItems()
    
    visibleItems.value = displayedItems.value.map(() => false)
    visibilityRatios.value = displayedItems.value.map(() => 0)
    showItems.value = displayedItems.value.map(() => false)

    // 延迟显示动画，移动端减少延迟
    const delay = isMobile.value ? 100 : 200
    displayedItems.value.forEach((_, i) => {
      const timeoutId = setTimeout(() => {
        // 检查组件状态
        if (isMounted.value && showItems.value && i < showItems.value.length) {
          showItems.value[i] = true
        }
      }, i * delay)
      
      // 存储timeout ID以便清理
      if (!window.seriesTimeouts) window.seriesTimeouts = []
      window.seriesTimeouts.push(timeoutId)
    })
  }
  loading.value = false
}

// 更新显示的项目
const updateDisplayedItems = () => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value
  const endIndex = startIndex + itemsPerPage.value
  displayedItems.value = list.value.slice(startIndex, endIndex)
}

// 加载更多项目
const loadMoreItems = () => {
  if (loadingMore.value || currentPage.value * itemsPerPage.value >= list.value.length) {
    return
  }
  
  loadingMore.value = true
  
  // 模拟网络延迟，实际项目中这里可能是API调用
  const timeoutId = setTimeout(() => {
    // 检查组件是否仍然存在
    if (!loadingMore.value) return; // 如果loadingMore被重置，说明组件可能已卸载
    
    currentPage.value++
    const startIndex = (currentPage.value - 1) * itemsPerPage.value
    const endIndex = startIndex + itemsPerPage.value
    const newItems = list.value.slice(startIndex, endIndex)
    
    displayedItems.value.push(...newItems)
    visibleItems.value.push(...newItems.map(() => false))
    visibilityRatios.value.push(...newItems.map(() => 0))
    showItems.value.push(...newItems.map(() => false))
    
    // 延迟显示新项目
    const delay = isMobile.value ? 100 : 200
    const startShowIndex = displayedItems.value.length - newItems.length
    newItems.forEach((_, i) => {
      const showTimeoutId = setTimeout(() => {
        // 再次检查组件状态
        if (isMounted.value && showItems.value && startShowIndex + i < showItems.value.length) {
          showItems.value[startShowIndex + i] = true
        }
      }, i * delay)
      
      // 存储timeout ID以便清理
      if (!window.seriesTimeouts) window.seriesTimeouts = []
      window.seriesTimeouts.push(showTimeoutId)
    })
    
    loadingMore.value = false
    
    // 重新设置观察器
    nextTick(() => setupObserver())
  }, 300) // 300ms延迟模拟加载
  
  // 存储主timeout ID
  if (!window.seriesTimeouts) window.seriesTimeouts = []
  window.seriesTimeouts.push(timeoutId)
}

// 设置交叉观察器 - 移动端优化配置
const setupObserver = () => {
  if (!isMounted.value) return;
  
  // 清理之前的观察器
  if (intersectionObserver) {
    intersectionObserver.disconnect();
    intersectionObserver = null;
  }
  
  const options = {
    root: null,
    rootMargin: isMobile.value ? "100px" : "50px", // 提前触发加载
    // 增加更多阈值点，确保能准确捕获可见比例变化
    threshold: isMobile.value ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0] : [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
  }

  // 节流处理，避免频繁回调
  let throttleTimer: number | null = null;
  
  intersectionObserver = new IntersectionObserver((entries) => {
    if (!isMounted.value || throttleTimer) return;
    
    throttleTimer = window.setTimeout(() => {
      if (!isMounted.value) return; // 再次检查组件状态
      
      entries.forEach((entry) => {
        const index = itemsRefs.value.findIndex((el) => el === entry.target)
        if (index !== -1 && visibleItems.value && visibilityRatios.value) {
          // 更新可见性状态
          visibleItems.value[index] = entry.isIntersecting

          // 统一使用intersectionRatio，简化计算
          if (entry.isIntersecting) {
            // 直接使用浏览器计算的intersectionRatio
            visibilityRatios.value[index] = entry.intersectionRatio;
          } else {
            visibilityRatios.value[index] = 0
          }
        }
      })
      throttleTimer = null;
    }, 50); // 减少延迟，提升响应速度
  }, options)

  itemsRefs.value.forEach((el) => {
    if (el && intersectionObserver) {
      intersectionObserver.observe(el)
    }
  })
}

// 移动端触摸手势支持
const touchStartY = ref(0)
const touchStartTime = ref(0)

// 处理触摸开始
const handleTouchStart = (event: TouchEvent) => {
  touchStartY.value = event.touches[0].clientY
  touchStartTime.value = Date.now()
}

// 处理触摸结束
const handleTouchEnd = (event: TouchEvent) => {
  const touchEndY = event.changedTouches[0].clientY
  const touchEndTime = Date.now()
  const deltaY = touchEndY - touchStartY.value
  const deltaTime = touchEndTime - touchStartTime.value

  // 快速滑动检测
  if (Math.abs(deltaY) > 50 && deltaTime < 300) {
    // 可以在这里添加快速滑动的处理逻辑
  }
}

// 检测是否在微信环境
const isWeixin = () => /MicroMessenger/i.test(navigator.userAgent);

// 性能优化：节流滚动处理 + 无限滚动
let scrollTimeout: number | null = null
const throttledScrollHandler = () => {
  if (scrollTimeout) return

  scrollTimeout = window.setTimeout(() => {
    handleScroll()
    
    // 微信环境下，滚动时尝试播放所有应该播放的视频
    if (isWeixin()) {
      // 延迟一点时间让IntersectionObserver先更新状态
      setTimeout(() => {
        try {
          const videos = document.querySelectorAll('video')
          videos.forEach((video, index) => {
            if (visibleItems.value[index] && visibilityRatios.value[index] >= 0.3) {
              if (video.paused) {
                video.muted = true;
                video.playsInline = true;
                video.play().catch(() => {
                  // 静默处理错误
                });
              }
            }
          })
        } catch (error) {
          // 静默处理错误
        }
      }, 100)
    }
    
    // 无限滚动检测（仅移动端）
    if (isMobile.value) {
      const scrollPosition = window.scrollY + window.innerHeight
      const documentHeight = document.documentElement.scrollHeight
      
      // 当滚动到距离底部200px时加载更多
      if (scrollPosition >= documentHeight - 200) {
        loadMoreItems()
      }
    }
    
    scrollTimeout = null
  }, 16) // 约60fps
}

// 处理滚动事件，实现视差效果
const handleScroll = () => {
  scrollY.value = window.scrollY
}

// 处理鼠标移动，实现跟随效果（仅桌面端）
const handleMouseMove = (event: MouseEvent) => {
  if (!isMobile.value) {
    mouseX.value = event.clientX
    mouseY.value = event.clientY
  }
}

// 计算视差偏移（移动端禁用以提升性能）
const getParallaxOffset = (index: number) => {
  if (isMobile.value) return 0; // 移动端禁用视差效果
  const baseOffset = scrollY.value * 0.1
  const itemOffset = index * 0.05
  return baseOffset + itemOffset
}

// 计算鼠标跟随效果（仅桌面端）
const getMouseFollowTransform = (index: number) => {
  if (isMobile.value) return 'none'; // 移动端禁用鼠标跟随
  const centerX = window.innerWidth / 2
  const centerY = window.innerHeight / 2
  const deltaX = (mouseX.value - centerX) * 0.02
  const deltaY = (mouseY.value - centerY) * 0.02

  return `translate(${deltaX * (index + 1) * 0.1}px, ${deltaY * (index + 1) * 0.1}px)`
}

onMounted(async () => {
  isMounted.value = true
  
  // 获取路由参数中的parentId
  const parentId = route.query.parentId ? Number(route.query.parentId) : undefined
  await getSeriesList(parentId)
  nextTick(() => setupObserver())

  // 添加事件监听器
  window.addEventListener('scroll', throttledScrollHandler, {passive: true})
  
  // 桌面端才添加鼠标事件
  if (!isMobile.value) {
    window.addEventListener('mousemove', handleMouseMove, {passive: true})
  }

  // 移动端触摸事件
  if (isMobile.value) {
    document.addEventListener('touchstart', handleTouchStart, {passive: true})
    document.addEventListener('touchend', handleTouchEnd, {passive: true})
  }
})

// 监听路由参数变化
watch(() => route.query.parentId, async (newParentId) => {
  if (isMounted.value) {
    const parentId = newParentId ? Number(newParentId) : undefined
    await getSeriesList(parentId)
    // 重新设置观察器
    nextTick(() => setupObserver())
  }
})

onUnmounted(() => {
  isMounted.value = false
  
  // 清理IntersectionObserver
  if (intersectionObserver) {
    intersectionObserver.disconnect()
    intersectionObserver = null
  }
  
  // 清理事件监听器
  window.removeEventListener('scroll', throttledScrollHandler)
  
  if (!isMobile.value) {
    window.removeEventListener('mousemove', handleMouseMove)
  }

  if (isMobile.value) {
    document.removeEventListener('touchstart', handleTouchStart)
    document.removeEventListener('touchend', handleTouchEnd)
  }

  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
  }
  
  // 清理所有延迟执行的timeout
  if (window.seriesTimeouts) {
    window.seriesTimeouts.forEach(id => clearTimeout(id))
    window.seriesTimeouts = []
  }
})

const goToProductList = (seriesId: number) => {
  router.push({
    name: 'ProductList',
    query: {seriesId}
  })
}

// 跳转到子系列页面
const goToSubSeries = (parentId: number) => {
  console.log(parentId)
  router.push({
    name: 'Series',
    query: { parentId: parentId.toString() }
  })
}
</script>

<template>
  <ASpin :spinning="loading">
    <div class="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <!-- 动态背景装饰 -->
      <div class="fixed inset-0 overflow-hidden pointer-events-none">
        <div
            class="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)]"></div>
        <div
            class="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.15),transparent_50%)]"></div>
        <div
            class="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,rgba(147,51,234,0.1),transparent_50%)]"></div>
      </div>

      <div :class="[
        'py-12 px-6 pb-24 relative z-10',
        isMobile ? 'series-box--mobile' : 'series-box--desktop'
      ]">
        <!-- 页面标题 -->
        <div class="text-center mb-16">
          <h1 class="text-5xl md:text-7xl font-bold text-white mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            {{ t('common.series') }}
          </h1>
          <p class="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            {{ t('home.subtitle') }}
          </p>
        </div>

        <div
            v-for="(item, index) in displayedItems"
            :key="item.sortOrder"
            :ref="(el) => { if (el) itemsRefs[index] = el }"
            :class="[
            isMobile ? 'series-item--mobile' : 'series-item--desktop',
            isMobile ? 'transition-opacity duration-700' : 'transition-all duration-1000 ease-out',
            'relative group',
            showItems[index] ? 'opacity-100' : 'opacity-0',
            !isMobile && showItems[index] ? 'translate-y-0 scale-100' : '',
            !isMobile && !showItems[index] ? 'translate-y-16 scale-95' : ''
          ]"
            :style="!isMobile ? {
            transform: `translateY(${getParallaxOffset(index)}px) ${getMouseFollowTransform(index)}`
          } : {}"
        >
          <!-- 背景图/视频组件 - 传递可见性信息 -->
          <SerisesBg
              :imgUrl="item.imgUrl"
              :videoUrl="item.videoUrl"
              :isVisible="visibleItems[index]"
              :visibilityRatio="visibilityRatios[index]"
              :class="[
                'absolute inset-0 z-0',
                isMobile ? '' : 'transition-transform duration-700 group-hover:scale-110'
              ]"
          />

          <!-- 高级遮罩效果 -->
          <div class="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

          <!-- 光晕效果（仅桌面端） -->
          <div 
              v-if="!isMobile"
              class="absolute inset-0 z-[5] opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          >
            <div
                class="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 blur-xl"></div>
          </div>

          <!-- 文本层 -->
          <div class="absolute inset-0 p-6 md:p-8 z-20 text-white flex flex-col justify-end">
            <!-- 系列名称 -->
            <h3
                :class="[
                  'text-4xl md:text-3xl font-bold mb-4 break-words leading-tight',
                  isMobile ? 'transition-opacity duration-500' : 'transition-all duration-1000 ease-out',
                  visibleItems[index] ? 'opacity-100' : 'opacity-0',
                  !isMobile && visibleItems[index] ? 'translate-y-0' : '',
                  !isMobile && !visibleItems[index] ? 'translate-y-8' : ''
                ]"
            >
              {{ item.name }}
            </h3>

            <!-- 系列描述 -->
            <p
                :class="[
                  'text-base md:text-lg break-words overflow-hidden leading-relaxed',
                  isMobile ? 'transition-opacity duration-500' : 'transition-all duration-1000 ease-out',
                  visibleItems[index] ? 'opacity-100' : 'opacity-0',
                  !isMobile && visibleItems[index] ? 'max-h-32' : '',
                  !isMobile && !visibleItems[index] ? 'max-h-0' : ''
                ]"
            >
              {{ item.description }}
            </p>

            <!-- 悬停时的额外信息（桌面端）/ 移动端始终显示 -->
            <div
                :class="[
                  'mt-6',
                  isMobile ? 'opacity-100 transform-none' : 'opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0'
                ]"
            >
              <div class="flex items-center space-x-4 text-sm">
                <span class="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full border border-white/30 cursor-pointer"
                      @click="goToProductList(item.id)">
                  商品 >
                </span>
                <span
                    class="px-3 py-1 bg-gradient-to-r from-purple-500/80 to-pink-500/80 backdrop-blur-sm rounded-full cursor-pointer"
                    @click="goToSubSeries(item.id)">
                  子系列 >
                </span>
              </div>
            </div>
          </div>

          <!-- 边框光效（仅桌面端） -->
          <div 
              v-if="!isMobile"
              class="absolute inset-0 z-[15] opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          >
            <div
                class="absolute inset-0 rounded-lg border border-white/20 shadow-[0_0_30px_rgba(147,51,234,0.3)]"></div>
          </div>
        </div>

        <!-- 加载更多指示器（移动端） -->
        <div 
            v-if="isMobile && loadingMore" 
            class="flex justify-center items-center py-8"
        >
          <div class="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
          <span class="ml-3 text-white/70">加载更多...</span>
        </div>
        
        <!-- 没有更多内容提示（移动端） -->
        <div 
            v-if="isMobile && currentPage * itemsPerPage >= list.length && list.length > 0" 
            class="text-center py-8"
        >
          <span class="text-white/50">已显示全部内容</span>
        </div>
      </div>
    </div>
  </ASpin>
</template>

<style scoped lang="scss">
.series-box--mobile {
  @apply flex flex-col gap-16;
}

.series-box--desktop {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12;
}

.series-item--mobile {
  @apply relative rounded-2xl overflow-hidden shadow-lg cursor-pointer inline-block w-full aspect-[9/16] min-h-[60vh];

  &::before {
    content: '';
    @apply absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent;
    z-index: 5;
  }

  // 移动端触摸反馈（简化）
  &:active {
    opacity: 0.9;
    transition: opacity 0.1s ease;
  }

  // 移动端性能优化
  will-change: opacity;
  transform: translateZ(0); // 启用硬件加速
  
  // 减少重绘重排
  contain: layout style paint;
  isolation: isolate;
}

.series-item--desktop {
  @apply relative rounded-2xl overflow-hidden shadow-2xl cursor-pointer w-full aspect-[9/16];

  &::before {
    content: '';
    @apply absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent;
    z-index: 5;
  }
}

// 高级动画效果
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(147, 51, 234, 0.3);
  }
  50% {
    box-shadow: 0 0 40px rgba(147, 51, 234, 0.6);
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% center;
  }
  100% {
    background-position: 200% center;
  }
}

// 移动端可见比例指示器样式
.visibility-indicator {
  @apply bg-black/50 backdrop-blur-sm border border-white/20;
  animation: fade-in-out 2s ease-in-out infinite;
}

@keyframes fade-in-out {
  0%, 100% {
    opacity: 0.7;
  }
  50% {
    opacity: 1;
  }
}

// 响应式优化
@media (max-width: 768px) {
  .series-item--mobile {
    @apply rounded-xl;

    h3 {
      @apply text-3xl;
    }

    p {
      @apply text-sm;
    }

    // 移动端触摸优化
    -webkit-tap-highlight-color: transparent;
    touch-action: pan-y;

    // 移动端性能优化
    backface-visibility: hidden;
  }

  // 移动端滚动优化
  .series-box--mobile {
    -webkit-overflow-scrolling: touch;
    scroll-behavior: auto; // 改为auto，减少浏览器计算
  }
  
  // 移动端禁用不必要的动画
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  
  // 但保留必要的过渡效果
  .series-item--mobile {
    transition-duration: 0.3s !important;
  }
}

// 平滑滚动
html {
  scroll-behavior: smooth;
}

// 自定义滚动条
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(45deg, #9333ea, #ec4899);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(45deg, #7c3aed, #db2777);
}

// 移动端触摸反馈增强（简化）
@media (hover: none) and (pointer: coarse) {
  .series-item--mobile {
    &:active {
      opacity: 0.8;
    }
  }
}

// 移动端视频加载优化
@media (max-width: 768px) {
  video {
    object-fit: cover;
    object-position: center;
  }
}
</style>
