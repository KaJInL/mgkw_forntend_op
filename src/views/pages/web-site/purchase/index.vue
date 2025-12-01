<script setup lang="ts">
import {ref, watch, computed, onMounted} from "vue";
import {useRoute} from "vue-router";
import productApi, {IProductDetailRes, IProductSkuRes} from "@/common/apis/web-site/productApi";
import {useDeviceInfo} from "@/composition/useIsMobile";
import ImageScrollList from "@/views/pages/web-site/purchase/components/image-scroll-list.vue";
import SkuImageCarousel from "@/views/pages/web-site/purchase/components/sku-image-carousel.vue";
import SkuSelector from "@/views/pages/web-site/purchase/components/sku-selector.vue";
import { useI18n } from 'vue-i18n';

const route = useRoute()
const {isDesktop} = useDeviceInfo()
const { t } = useI18n()
const productId = ref(0)

// 加载商品购买数据
const data = ref<IProductDetailRes>({
  id: 4,
  category: "0",
  categoryId: 1,
  name: "",
  coverImgUrl: "",
  imgUrls: [ ],
  videoUrl: "",
  model3DUrl: "",
  description: "",
  seriesId: null,
  isEnabled: true,
  createUid: null,
  createdAt: "2025-08-05T11:17:56.204573+08:00",
  updatedAt: "2025-08-05T11:17:56.204605+08:00",
  specs: [],
  skus: []
})

// 先定义 selectedSku
const selectedSku = ref<IProductSkuRes>({
  id: 0,
  imageUrls: [],
  productId: 0,
  name: "", 
  attributes: { },
  price: "",
  stock: 20,
  isEnabled: true
})

// 获取产品信息的函数
const getPurchaseInfo = async (id: number) => {
  const res = await productApi.getProductDetail(id)

  if (res.isSuccess) {
    data.value = res.data
    // 默认选择第一个SKU
    if (res.data.skus && res.data.skus.length > 0) {
      selectedSku.value = res.data.skus[0]
    }
  }
}

// 监听数据变化，确保默认选择第一个SKU
watch(() => data.value.skus, (newSkus) => {
  if (newSkus && newSkus.length > 0) {
    selectedSku.value = newSkus[0]
  }
}, {immediate: true})

const onBuy = (sku: IProductSkuRes) => {
  selectedSku.value = sku
}

// 计算当前显示的SKU图片
const currentSkuImages = computed(() => {
  if (selectedSku.value.id > 0 && selectedSku.value.imageUrls.length > 0) {
    return selectedSku.value.imageUrls
  }
  return []
})

// 计算当前SKU的名称
const currentSkuName = computed(() => {
  return selectedSku.value.name || t('product.noSkuSelected')
})

onMounted(async () => {
  const queryId = route.query.productId
  if (queryId) {
  await getPurchaseInfo(Number(queryId))
  }
})
</script>

<template>
  <div
      class="flex max-w-full h-full overflow-hidden bg-[#0a0a0a] font-serif"
      :class="{
    'flex-row': isDesktop,
    'flex-col': !isDesktop
  }"
  >
    <!-- 左侧图片滚动列表 -->
    <div
        class="h-full overflow-hidden relative"
        :class="{
    'w-3/5': isDesktop,  
    'w-full h-1/2': !isDesktop
  }"
    >
      <ImageScrollList :imgList="data.imgUrls"/>
      
      <!-- 桌面端遮罩 - 增加电影感 -->
      <div v-if="isDesktop" class="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0a0a0a] to-transparent pointer-events-none z-10"></div>
    </div>

    <!-- 右侧内容区域 -->
    <div 
        class="flex flex-col h-full overflow-hidden relative"
        :class="{
    'w-2/5': isDesktop,
    'w-full h-1/2': !isDesktop
  }"
    >
      <!-- 背景装饰纹理 -->
      <div class="absolute inset-0 z-0 opacity-5 pointer-events-none"
           style="background-image: radial-gradient(#C5A059 1px, transparent 1px); background-size: 20px 20px;">
      </div>

      <div class="flex-1 overflow-y-auto right-content-scroll relative z-10 px-8 py-10 md:px-12 md:py-16">
        
        <!-- 装饰性顶部 -->
        <div class="mb-8 flex items-center opacity-60">
           <div class="h-[1px] w-8 bg-[#C5A059]"></div>
           <span class="ml-4 text-xs tracking-[0.3em] text-[#C5A059] uppercase">Collection</span>
        </div>

        <!-- 产品信息区域 -->
        <div class="mb-10">
          <h1 class="text-3xl md:text-4xl font-bold text-[#e5e5e5] mb-4 tracking-wide leading-tight">{{ data.name }}</h1>
          <p class="text-sm md:text-base text-[#888] leading-loose font-light tracking-wide text-justify">{{ data.description }}</p>
        </div>

        <div class="w-full h-[1px] bg-[#333] mb-10 relative">
           <div class="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-[2px] bg-[#C5A059]"></div>
        </div>

        <!-- SKU图片轮播区域 -->
        <div class="mb-10" v-if="currentSkuImages.length > 0">
          <div class="mb-3 text-xs tracking-widest text-[#666]">PREVIEW</div>
          <SkuImageCarousel
              :imgList="currentSkuImages"
              :skuName="currentSkuName"
              class="border border-[#333] rounded-sm overflow-hidden"
          />
        </div>

        <!-- SKU选择区域 -->
        <div class="pb-10">
          <SkuSelector
              :specs="data.specs"
              :skus="data.skus || []"
              @onBuy="onBuy"
          />
        </div>
        
        <!-- 底部品牌标识 -->
        <div class="mt-8 text-center opacity-20">
           <div class="text-4xl font-serif text-[#C5A059]">❖</div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.right-content-scroll {
  /* 确保右侧滚动区域独立 */
  position: relative;
  z-index: 1;
}

/* 深度定制滚动条 - 极细且隐蔽 */
.right-content-scroll::-webkit-scrollbar {
  width: 4px;
}

.right-content-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.right-content-scroll::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 2px;
}

.right-content-scroll::-webkit-scrollbar-thumb:hover {
  background: #C5A059;
}
</style>