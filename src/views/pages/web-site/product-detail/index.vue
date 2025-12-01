<script setup lang="ts">
import {ref, onMounted, defineAsyncComponent, computed, onUnmounted} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {message} from 'ant-design-vue'
import type {IProductDetailRes} from '@/common/apis/web-site/productApi'
import productApi from '@/common/apis/web-site/productApi'
import ProductDetailDrawer from './components/ProductDetailDrawer.vue'
import { useI18n } from 'vue-i18n'

// 动态导入组件
const Model3DViewer = defineAsyncComponent(() => import('@/components/Model3DViewer.vue'))

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

// 响应式数据
const loading = ref(false)
const productDetail = ref<IProductDetailRes | null>(null)
const drawerVisible = ref(false)
const drawerWidth = ref(0) // 抽屉当前宽度
const isTransitioning = ref(false) // 是否正在过渡动画中
const isMobile = ref(false) // 是否为移动端

// 抽屉配置
const DRAWER_WIDTH = 450 // 增加抽屉宽度以获得更好排版

// 3D模型区域始终占满整个父元素
const modelViewerStyle = computed(() => {
  return {
    width: '100%',
    height: '100%'
  }
})

// 检查是否为移动端
const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

// 窗口大小变化监听
let resizeObserver: () => void
onMounted(() => {
  checkMobile()
  resizeObserver = () => checkMobile()
  window.addEventListener('resize', resizeObserver)
  fetchProductDetail() // 获取产品详情
})

onUnmounted(() => {
  if (resizeObserver) {
    window.removeEventListener('resize', resizeObserver)
  }
})

// 切换抽屉
const toggleDrawer = () => {
  isTransitioning.value = true
  drawerVisible.value = !drawerVisible.value

  // 只在桌面端调整抽屉宽度
  if (!isMobile.value) {
    drawerWidth.value = drawerVisible.value ? DRAWER_WIDTH : 0
  }

  // 在动画结束后重置过渡状态
  setTimeout(() => {
    isTransitioning.value = false
  }, 300) // 匹配CSS过渡时间

  console.log('toggleDrawer:', {
    drawerVisible: drawerVisible.value,
    drawerWidth: drawerWidth.value,
    isMobile: isMobile.value
  })
}

// 关闭抽屉
const closeDrawer = () => {
  if (drawerVisible.value) {
    isTransitioning.value = true
    drawerVisible.value = false

    // 只在桌面端调整抽屉宽度
    if (!isMobile.value) {
      drawerWidth.value = 0
    }

    // 在动画结束后重置过渡状态
    setTimeout(() => {
      isTransitioning.value = false
    }, 300) // 匹配CSS过渡时间

    console.log('closeDrawer:', {
      drawerVisible: drawerVisible.value,
      drawerWidth: drawerWidth.value,
      isMobile: isMobile.value
    })
  }
}

// 获取产品详情
const fetchProductDetail = async () => {
  const productId = Number(route.params.id)

  if (!productId || isNaN(productId)) {
    message.error(t('product.invalidProductId'))
    return
  }

  try {
    loading.value = true
    const response = await productApi.getProductDetail(productId)

    if (response.isSuccess) {
      productDetail.value = response.data
    } else {
      message.error(response.message || t('product.fetchDetailsFailed'))
    }
  } catch (err) {
    message.error(t('product.fetchDetailsError'))
    console.error('获取产品详情失败:', err)
  } finally {
    loading.value = false
  }
}


// 跳转到购买页面
const goToPurchase = () => {
  if (!productDetail.value) {
    message.warning(t('product.loadingProduct'))
    return
  }

  // 跳转到购买页面，携带产品信息
  router.push({
    name: 'Purchase',
    query: {
      productId: productDetail.value.id,
    }
  })
}

// 组件挂载时获取数据 (合并到上面的onMounted中)
</script>

<template>
  <!-- 主容器 - 升级为深沉的高级暗色背景 -->
  <div class="w-full h-full overflow-hidden bg-[#0a0a0a] relative scrollbar-hidden font-serif">
    
    <!-- 背景纹理层 -->
    <div class="absolute inset-0 z-0 pointer-events-none opacity-20" 
         style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+');">
    </div>

    <!-- 产品详情抽屉组件 -->
    <ProductDetailDrawer
        :loading="loading"
        :product-detail="productDetail"
        :visible="drawerVisible"
        :width="DRAWER_WIDTH"
        @close="closeDrawer"
        @toggle="toggleDrawer"
    />

    <!-- 3D模型展示区域 - 占满整个屏幕 -->
    <div
        class="absolute inset-0 w-full h-full z-10"
        :style="modelViewerStyle"
    >
      <!-- 加载状态 - 极简雅致 -->
      <div v-if="loading" class="w-full h-full flex flex-col items-center justify-center bg-[#0a0a0a]">
        <div class="relative w-20 h-20">
           <div class="absolute inset-0 border-t-2 border-[#C5A059] rounded-full animate-spin"></div>
           <div class="absolute inset-2 border-r-2 border-[#C5A059] opacity-50 rounded-full animate-spin" style="animation-direction: reverse; animation-duration: 2s;"></div>
        </div>
        <div class="mt-4 text-[#C5A059] tracking-[0.2em] text-sm opacity-80 uppercase">{{ t('product.loading3DModel') }}</div>
      </div>

      <!-- 3D模型展示区域 -->
      <div v-else-if="productDetail?.model3DUrl" class="w-full h-full relative">
        <!-- 顶部渐变遮罩，增加层次感 -->
        <div class="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/60 to-transparent z-10 pointer-events-none"></div>
        
        <Model3DViewer
            :model-url="productDetail.model3DUrl"
            :auto-resize="!isTransitioning"
            :show-controls="true"
            background-color="#0a0a0a"
            default-view="diagonal"
            :position-offset="[0, 0, 0]"
            @load-start="() => message.info(t('product.loading3DModel'), 2)"
            @load-success="() => message.success(t('product.model3DSuccess'), 2)"
            @load-error="(error) => message.error(`${t('product.model3DError')}: ${error}`, 3)"
            class="w-full h-full relative z-0"
        />

        <!-- 购买按钮 - 升级为长条形高级按钮 -->
        <div class="fixed bottom-10 left-1/2 transform -translate-x-1/2 md:left-auto md:translate-x-0 md:right-10 z-40">
           <button
              @click="goToPurchase"
              class="group relative overflow-hidden bg-[#8B2323] hover:bg-[#a52a2a] text-[#f0f0f0] px-10 py-4 shadow-2xl transition-all duration-500 flex items-center gap-4 border border-[#C5A059]/30"
              :disabled="!productDetail"
          >
             <!-- 金色边框流光效果 -->
             <div class="absolute inset-0 border border-[#C5A059] opacity-30 group-hover:opacity-100 transition-opacity duration-500"></div>
             <div class="absolute inset-0 bg-gradient-to-r from-transparent via-[#C5A059]/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>

            <span class="font-serif tracking-[0.15em] text-lg">{{ t('product.purchaseNow') }}</span>
            <svg class="w-5 h-5 text-[#C5A059] group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 无3D模型状态 - 博物馆展品风格 -->
      <div v-else class="w-full h-full flex flex-col items-center justify-center bg-[#0a0a0a]">
        <div class="relative p-1 bg-gradient-to-br from-[#C5A059]/40 to-transparent p-[1px]">
          <div class="bg-[#121212] backdrop-blur-md p-16 max-w-lg relative overflow-hidden text-center">
            
            <!-- 装饰线条 -->
            <div class="absolute top-6 left-6 w-8 h-[1px] bg-[#C5A059]"></div>
            <div class="absolute top-6 left-6 h-8 w-[1px] bg-[#C5A059]"></div>
            <div class="absolute bottom-6 right-6 w-8 h-[1px] bg-[#C5A059]"></div>
            <div class="absolute bottom-6 right-6 h-8 w-[1px] bg-[#C5A059]"></div>

            <div class="text-6xl mb-8 text-[#C5A059] opacity-80 font-serif">器</div>
            
            <h2 class="text-3xl font-serif text-[#e5e5e5] mb-4 tracking-widest">{{ t('product.productDisplay') }}</h2>
            <p class="text-[#888] mb-10 leading-relaxed font-light">{{ t('product.no3DModel') }}</p>

            <button
                @click="goToPurchase"
                class="inline-flex items-center justify-center px-12 py-3 border border-[#C5A059] text-[#C5A059] hover:bg-[#C5A059] hover:text-[#000] transition-colors duration-300 font-serif tracking-widest uppercase text-sm"
            >
              {{ t('product.purchaseNow') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 隐藏所有滚动条但保持滚动功能 */
.scrollbar-hidden {
  scrollbar-width: none;
}
.scrollbar-hidden::-webkit-scrollbar {
  display: none;
}
</style>