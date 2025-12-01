<script setup lang="ts">
import {ref, reactive, onMounted, onUnmounted, watch} from 'vue'
import {useRoute} from 'vue-router'
import productApi, {
  type IProductListReq,
  type IProductListItem,
  type IProductListRes
} from '@/common/apis/web-site/productApi'

// 导入子组件
import ProductGrid from './components/ProductGrid.vue'
import LoadingStates from './components/LoadingStates.vue'
import EmptyState from './components/EmptyState.vue'

// 路由相关
const route = useRoute()

// 获取路由参数
const categoryName = ref<string | null>(null)
const seriesId = ref<number | null>(null)

// 响应式数据
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(true)
const productList = ref<IProductListItem[]>([])

// 性能优化相关
const MAX_ITEMS = 200 // 最大保留项目数，超过时清理旧数据
const isLowPerformanceDevice = ref(false)

// 图片轮播相关
const currentImageIndexes = ref<{ [key: number]: number }>({})

// 分页信息
const pagination = reactive({
  pageNo: 1,
  pageSize: 10,
  total: 0
})

// 获取产品列表
const fetchProductList = async (isLoadMore = false) => {
  try {
    if (isLoadMore) {
      loadingMore.value = true
    } else {
      loading.value = true
      pagination.pageNo = 1
      productList.value = []
      hasMore.value = true
    }

    const params: IProductListReq = {
      pageNo: pagination.pageNo.toString(),
      pageSize: pagination.pageSize.toString(),
      seriesId: seriesId.value || undefined,
      categoryName: categoryName.value || undefined
    }

    const response = await productApi.getProductList(params)

    if (response.isSuccess) {
      const data = response.data

      if (isLoadMore) {
        // 追加数据 - 性能优化：限制DOM节点数量
        const newList = [...productList.value, ...data.list]

        if (newList.length > MAX_ITEMS) {
          // 保留最新的MAX_ITEMS个项目，移除较旧的项目
          productList.value = newList.slice(-MAX_ITEMS)
          console.warn(`列表项目过多，已自动清理旧数据。当前显示最新 ${MAX_ITEMS} 个产品`)
        } else {
          productList.value = newList
        }
      } else {
        // 替换数据
        productList.value = data.list
      }

      // 初始化图片索引
      initImageIndexes()

      pagination.total = data.total

      // 检查是否还有更多数据
      const totalPages = Math.ceil(data.total / pagination.pageSize)
      hasMore.value = pagination.pageNo < totalPages

      console.log('数据加载完成', {
        isLoadMore,
        currentPage: pagination.pageNo,
        totalPages,
        hasMore: hasMore.value,
        currentListLength: productList.value.length,
        totalCount: data.total
      })
    } else {
      console.error('获取产品列表失败:', response.message)
      if (!isLoadMore) {
        productList.value = []
        pagination.total = 0
        hasMore.value = false
      }
    }
  } catch (error) {
    console.error('获取产品列表出错:', error)
    if (!isLoadMore) {
      productList.value = []
      pagination.total = 0
      hasMore.value = false
    }
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 加载更多数据
const loadMore = async () => {
  if (loadingMore.value || !hasMore.value) return

  pagination.pageNo++
  await fetchProductList(true)
}

// 性能优化：节流滚动处理
let scrollTimeout: number | null = null
let ticking = false

const throttledScrollHandler = () => {
  if (ticking) return

  ticking = true
  requestAnimationFrame(() => {
    handleScroll()
    ticking = false
  })
}

// 滚动监听 - 优化版本
const handleScroll = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  const windowHeight = window.innerHeight
  const documentHeight = document.documentElement.scrollHeight

  // 距离底部200px时触发加载，增加触发距离确保能够正常加载
  if (scrollTop + windowHeight >= documentHeight - 200) {
    if (hasMore.value && !loadingMore.value) {
      loadMore()
    }
  }
}

// 重新加载列表
const reloadList = () => {
  fetchProductList(false)
}

// 产品详情跳转已移到 ProductCard 组件中

// 图片加载错误处理
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = '/vite.svg' // 使用默认图片
}

// 图片加载完成处理
const handleImageLoad = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.opacity = '1'
  
  // 智能检测图片比例，自动调整显示方式
  const aspectRatio = img.naturalWidth / img.naturalHeight
  
  // 如果图片接近正方形（0.8-1.2之间），使用cover模式获得更好的视觉效果
  if (aspectRatio >= 0.8 && aspectRatio <= 1.2) {
    img.style.objectFit = 'cover'
  } else {
    // 长宽比差异较大时，使用contain确保完整显示
    img.style.objectFit = 'contain'
  }
}

// 获取当前显示的图片URL
const getCurrentImageUrl = (product: IProductListItem) => {
  if (!product.imgUrls || product.imgUrls.length === 0) {
    return product.coverImgUrl || '/vite.svg'
  }
  const currentIndex = currentImageIndexes.value[product.id] || 0
  return product.imgUrls[currentIndex] || product.coverImgUrl || '/vite.svg'
}

// 切换到上一张图片
const prevImage = (product: IProductListItem, event: Event) => {
  event.stopPropagation() // 阻止事件冒泡，避免触发产品详情跳转

  if (!product.imgUrls || product.imgUrls.length <= 1) return

  const currentIndex = currentImageIndexes.value[product.id] || 0
  const newIndex = currentIndex === 0 ? product.imgUrls.length - 1 : currentIndex - 1
  currentImageIndexes.value[product.id] = newIndex
}

// 切换到下一张图片
const nextImage = (product: IProductListItem, event: Event) => {
  event.stopPropagation() // 阻止事件冒泡，避免触发产品详情跳转

  if (!product.imgUrls || product.imgUrls.length <= 1) return

  const currentIndex = currentImageIndexes.value[product.id] || 0
  const newIndex = currentIndex === product.imgUrls.length - 1 ? 0 : currentIndex + 1
  currentImageIndexes.value[product.id] = newIndex
}

// 初始化图片索引
const initImageIndexes = () => {
  productList.value.forEach(product => {
    if (!currentImageIndexes.value.hasOwnProperty(product.id)) {
      currentImageIndexes.value[product.id] = 0
    }
  })
}

// 监听路由变化
watch(() => route.query, () => {
  categoryName.value = route.query.categoryName ? String(route.query.categoryName) : null
  seriesId.value = route.query.seriesId ? Number(route.query.seriesId) : null
  fetchProductList(false)
}, {immediate: false})

// 检测设备性能
const detectDevicePerformance = () => {
  // 基于设备内存和CPU核心数检测性能
  const memory = (navigator as any).deviceMemory || 4
  const cores = navigator.hardwareConcurrency || 4

  // 内存小于4GB或CPU核心数少于4认为是低性能设备
  isLowPerformanceDevice.value = memory < 4 || cores < 4

  if (isLowPerformanceDevice.value) {
    console.info('检测到低性能设备，已启用性能优化模式')
  }
}

// 组件挂载时初始化
onMounted(() => {
  detectDevicePerformance()

  categoryName.value = route.query.categoryName ? String(route.query.categoryName) : null
  seriesId.value = route.query.seriesId ? Number(route.query.seriesId) : null
  fetchProductList(false)

  // 添加滚动监听 - 使用节流版本和passive选项
  window.addEventListener('scroll', throttledScrollHandler, {passive: true})
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('scroll', throttledScrollHandler)
  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
  }
})
</script>
<template>
  <div class="product-list-page flex-1 w-full bg-gradient-to-br from-slate-50 via-stone-50 to-gray-100 flex flex-col overflow-y-auto relative">
    <!-- 优雅的背景装饰层 -->
    <div class="absolute inset-0 bg-gradient-radial from-amber-50/30 via-transparent to-transparent pointer-events-none"></div>
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(251,191,36,0.05),transparent_50%)] pointer-events-none"></div>
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(139,92,246,0.03),transparent_50%)] pointer-events-none"></div>
    
    <!-- 主内容区域 -->
    <div class="relative z-10 flex-1 flex flex-col">
      <!-- 初始加载状态 -->
      <LoadingStates v-if="loading" type="initial" />

      <!-- 产品网格 -->
      <ProductGrid
        v-else-if="productList.length > 0"
        :products="productList"
        :current-image-indexes="currentImageIndexes"
        @prev-image="prevImage"
        @next-image="nextImage"
        @image-error="handleImageError"
        @image-load="handleImageLoad"
      />

      <!-- 空状态 -->
      <EmptyState v-else type="noProducts" />

      <!-- 底部状态区域 -->
      <div v-if="productList.length > 0" class="load-more-section mt-auto w-full flex flex-col items-center relative z-20">
        <!-- 调试信息已移除 -->
        
        <!-- 加载更多状态 -->
        <LoadingStates v-if="loadingMore" type="loadingMore" />

        <!-- 没有更多数据 -->
        <EmptyState v-else-if="!hasMore && pagination.total > 0" type="noMoreData" :total="pagination.total" />

        <!-- 等待滚动状态 (当有更多数据但未在加载时显示) -->
        <div v-else-if="hasMore && !loadingMore" class="text-center py-6">
          <div class="text-stone-400 text-sm font-light tracking-wide">继续滚动加载更多</div>
        </div>

        <!-- 性能提示 (独立显示) -->
        <EmptyState
          v-if="isLowPerformanceDevice && productList.length > 100"
          type="performanceHint"
          :current-count="productList.length"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 主容器样式 */
.product-list-page {
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box;
  width: 100%;
}

/* 径向渐变背景 */
.bg-gradient-radial {
  background: radial-gradient(circle at center, var(--tw-gradient-stops));
}

/* 加载更多区域样式 */
.load-more-section {
  flex-shrink: 0;
}

/* 高级感背景纹理 */
.product-list-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 25% 25%, rgba(120, 119, 198, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(255, 176, 95, 0.03) 0%, transparent 50%);
  pointer-events: none;
  z-index: 1;
}
</style>
