<script setup lang="ts">
import {computed} from 'vue'
import type {IProductDetailRes} from '@/common/apis/web-site/productApi'
import ProductInfoCard from './ProductInfoCard.vue'
import ProductDescription from './ProductDescription.vue'
import ProductDetail from './ProductDetail.vue'
import { useI18n } from 'vue-i18n'

interface Props {
  loading?: boolean
  productDetail?: IProductDetailRes | null
  visible?: boolean
  width?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  productDetail: null,
  visible: false,
  width: 450
})

const { t } = useI18n()

// 定义事件
const emit = defineEmits<{
  close: []
  toggle: []
}>()

// 关闭抽屉
const handleClose = () => {
  emit('close')
}

// 计算抽屉样式
const drawerStyle = computed(() => ({
  width: `${props.width}px`,
  transform: `translateX(${props.visible ? 0 : -props.width}px)`
}))

// 移动端抽屉样式 - 高度设置为75%，保持与页面协调
const mobileDrawerStyle = computed(() => ({
  height: '75vh',
  maxHeight: '75vh',
  transform: `translateY(${props.visible ? 0 : '100%'})`
}))
</script>

<template>
  <div>
    <!-- 移动端遮罩层 -->
    <div
        v-if="visible"
        class="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        @click="handleClose"
    ></div>

    <!-- 桌面端：左右结构 (抽屉在左，把手在右) -->
    <div class="hidden md:block font-serif">
      <!-- 抽屉主体 -->
      <div
          class="fixed left-0 top-0 h-screen max-h-screen bg-[#141414] border-r border-[#333] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] z-20"
          :style="drawerStyle"
      >
        <!-- 装饰性顶部边框 - 极细金线 -->
        <div class="h-[2px] bg-[#C5A059]"></div>

        <!-- 关闭按钮 - 桌面端 (右上角) -->
        <button
            @click="handleClose"
            class="absolute top-6 right-6 w-8 h-8 text-[#666] hover:text-[#C5A059] transition-colors duration-300 flex items-center justify-center z-30"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- 抽屉内容 -->
        <div class="h-full overflow-hidden flex flex-col">
          <div class="flex-1 overflow-y-auto p-10 pt-20 scrollbar-hidden">

            <!-- 加载状态 -->
            <div v-if="loading" class="flex flex-col items-center justify-center h-40 space-y-4">
              <div class="w-10 h-10 border-2 border-[#333] border-t-[#C5A059] rounded-full animate-spin"></div>
              <div class="text-[#C5A059] text-sm tracking-widest">{{ t('common.loading') }}</div>
            </div>

            <!-- 产品信息 -->
            <div v-else-if="productDetail" class="space-y-10">
              <!-- 标题区域 - 极简中式 -->
              <div class="text-center pb-6 border-b border-[#333] relative">
                <div class="inline-block relative">
                   <h2 class="text-3xl font-bold text-[#e5e5e5] mb-2 tracking-wide">{{ t('product.productDetails') }}</h2>
                   <div class="absolute -bottom-2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C5A059] to-transparent opacity-50"></div>
                </div>
                <div class="text-xs text-[#666] mt-2 tracking-[0.2em] uppercase">Specification</div>
                
                <!-- 装饰性印章 - 更加隐约 -->
                <div class="absolute -top-2 -right-4 w-16 h-16 opacity-10 pointer-events-none">
                  <div class="w-full h-full border border-[#C5A059] flex items-center justify-center transform rotate-12">
                    <span class="text-[#C5A059] text-sm font-bold">品</span>
                  </div>
                </div>
              </div>

              <!-- 产品组件区域 -->
              <div class="space-y-8">
                <!-- 产品名称 -->
                <ProductInfoCard :name="productDetail.name"/>

                <!-- 产品描述 -->
                <ProductDescription :description="productDetail.description"/>

                <!-- 详细介绍 -->
                <ProductDetail :detail-rich-text="productDetail.detailRichText"/>
              </div>

              <!-- 底部装饰 -->
              <div class="pt-10 border-t border-[#333]">
                <div class="flex items-center justify-center space-x-4 text-[#444] text-xs uppercase tracking-widest">
                  <div class="w-12 h-[1px] bg-[#333]"></div>
                  <span>{{ t('nav.brandName') }}</span>
                  <div class="w-12 h-[1px] bg-[#333]"></div>
                </div>
              </div>
            </div>

            <!-- 无数据状态 -->
            <div v-else class="flex flex-col items-center justify-center h-40 space-y-4">
              <div class="text-4xl text-[#333]">❖</div>
              <div class="text-[#666] text-center font-light">
                <div>{{ t('product.noProductInfo') }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧把手 - 桌面端 (当抽屉关闭时显示打开按钮) -->
      <button
          v-if="!visible"
          @click="$emit('toggle')"
          class="fixed top-1/2 left-0 transform -translate-y-1/2 w-10 h-24 bg-[#141414] hover:bg-[#1a1a1a] text-[#C5A059] transition-all duration-300 flex flex-col items-center justify-center z-30 group border-r border-t border-b border-[#333] hover:border-[#C5A059]/50"
          :title="t('product.openDetails')"
      >
        <div class="absolute left-1 top-2 bottom-2 w-[1px] bg-[#333]"></div>
        
        <!-- 打开图标 -->
        <svg class="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" fill="none" stroke="currentColor"
             viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5l7 7-7 7"/>
        </svg>
        
        <div class="mt-4 text-[10px] writing-vertical text-[#666] group-hover:text-[#C5A059] transition-colors duration-300 tracking-widest">详情</div>
      </button>

      <!-- 右侧把手 - 桌面端 (当抽屉打开时显示关闭把手) -->
      <button
          v-if="visible"
          @click="handleClose"
          class="fixed top-1/2 z-30 transform -translate-y-1/2 w-8 h-24 bg-[#141414] text-[#666] hover:text-[#C5A059] transition-all duration-300 flex flex-col items-center justify-center group border-r border-t border-b border-[#333]"
          :style="{ left: `${width}px` }"
          :title="t('product.closeDetails')"
      >
        <!-- 关闭图标 -->
        <svg class="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" fill="none"
             stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
    </div>

    <!-- 移动端：上下结构 (把手在上，抽屉在下) -->
    <div class="md:hidden font-serif">
      <!-- 顶部把手 - 移动端 -->
      <button
          v-if="!visible"
          @click="$emit('toggle')"
          class="fixed top-6 left-1/2 transform -translate-x-1/2 bg-[#141414]/90 backdrop-blur-md text-[#e5e5e5] px-6 py-2 shadow-xl transition-all duration-300 flex items-center justify-center z-50 group border border-[#333] rounded-sm"
      >
        <div class="flex items-center space-x-3">
          <span class="w-1.5 h-1.5 bg-[#C5A059] rotate-45"></span>
          <span class="text-sm tracking-widest text-[#C5A059]">{{ t('product.viewDetails') }}</span>
          <span class="w-1.5 h-1.5 bg-[#C5A059] rotate-45"></span>
        </div>
      </button>

      <!-- 抽屉主体 - 移动端 -->
      <div
          class="fixed inset-x-0 bottom-0 bg-[#141414] shadow-2xl transition-transform duration-500 cubic-bezier(0.23, 1, 0.32, 1) z-50 rounded-t-xl border-t border-[#333]"
          :style="mobileDrawerStyle"
      >
        <!-- 顶部区域 -->
        <div class="flex justify-center items-center py-3 border-b border-[#333]" @click="handleClose">
          <div class="w-10 h-1 bg-[#333] rounded-full"></div>
        </div>

        <!-- 抽屉内容 -->
        <div class="h-full overflow-hidden">
          <div class="h-full overflow-y-auto p-6 pb-24 scrollbar-hidden">
             <!-- 内容与PC端共用逻辑，此处复用结构 -->
             <div v-if="loading" class="flex justify-center py-10">
                <div class="w-8 h-8 border-2 border-[#333] border-t-[#C5A059] rounded-full animate-spin"></div>
             </div>
             
             <div v-else-if="productDetail" class="space-y-8">
                 <div class="text-center pb-4 border-b border-[#333]">
                    <h2 class="text-xl font-bold text-[#e5e5e5] tracking-wide">{{ t('product.productDetails') }}</h2>
                 </div>
                 
                 <ProductInfoCard :name="productDetail.name"/>
                 <ProductDescription :description="productDetail.description"/>
                 <ProductDetail :detail-rich-text="productDetail.detailRichText"/>
             </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hidden {
  scrollbar-width: none;
}
.scrollbar-hidden::-webkit-scrollbar {
  display: none;
}
.writing-vertical {
  writing-mode: vertical-rl;
  text-orientation: upright;
}
</style>