<script setup lang="ts">
import {useDeviceInfo} from "@/composition/useIsMobile";
import {IHomePageSeriesItem} from "@/common/apis/base/interface";
import {useWeixinVideoAutoplay} from "@/composition/useWeixinVideoAutoplay";
import SeriesCard from "@/components/series-card.vue";
import {ref, onMounted, nextTick} from 'vue';
import router from "@/plugin/router";

const props = defineProps<{ modelValue: IHomePageSeriesItem[] }>()

const {isMobile} = useDeviceInfo();
useWeixinVideoAutoplay()

// 动画状态管理
const visibleItems = ref<boolean[]>([])
const itemsRefs = ref<any[]>([])

// 设置交叉观察器
const setupObserver = () => {
  const options = {
    root: null,
    rootMargin: "0px",
    threshold: [0.1, 0.3, 0.5, 0.7, 0.9]
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const index = itemsRefs.value.findIndex((el) => el === entry.target)
      if (index !== -1 && entry.isIntersecting) {
        visibleItems.value[index] = true
      }
    })
  }, options)

  itemsRefs.value.forEach((el) => {
    if (el) observer.observe(el)
  })
}

onMounted(() => {
  // 初始化可见性状态
  visibleItems.value = props.modelValue.map(() => false)

  nextTick(() => {
    setupObserver()
  })
})
const goToProductList = (seriesId: number) => {
  router.push({
    name: 'ProductList',
    query: {seriesId}
  })
}
</script>

<template>
  <div class="relative">
    <!-- 动态背景装饰 -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
          class="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(120,119,198,0.05),transparent_50%)]"></div>
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(147,51,234,0.03),transparent_50%)]"></div>
    </div>

    <!-- 标题区域 -->
    <div :class="[
      'relative z-10 flex items-center gap-4 pt-12 pb-8',
      isMobile ? 'px-4' : 'px-6'
    ]">
      <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg"></div>
      <div>
        <h2 class="text-3xl md:text-4xl font-bold text-slate-800 mb-2">精选系列</h2>
        <p class="text-slate-600 text-lg">传承工艺，匠心打造</p>
      </div>
      <!-- 装饰线条 -->
      <div :class="[
        'flex-1 h-px bg-gradient-to-r from-blue-200 to-transparent',
        isMobile ? 'ml-4' : 'ml-8'
      ]"></div>
    </div>

    <!-- 主内容 -->
    <div
        :class="[
        'py-8 relative z-10',
        isMobile
          ? 'px-4 overflow-x-auto whitespace-nowrap space-x-3'
          : 'px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12'
      ]"
    >
      <div
          v-for="(item, index) in props.modelValue"
          :key="item.sortOrder"
          :ref="(el) => { if (el) itemsRefs[index] = el }"
          class="transition-all duration-1000 ease-out transform"
          :class="[
          isMobile ? 'inline-block ' : ''
        ]"
          :style="{
          animationDelay: `${index * 200}ms`
        }"
      >
        <SeriesCard
            :item="item"
            :isMobile="isMobile"
            @onDetailClick="goToProductList(Number(item.seriesId))"
            class="group hover:transform hover:scale-105 transition-all duration-500 ease-out"
        />

        <!-- 悬停时的光效 -->
        <div
            class="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div class="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl blur-sm"></div>
        </div>
      </div>
    </div>

    <!-- 底部装饰 -->
    <div class="relative z-10 text-center py-12">
      <div
          class="inline-flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-full border border-blue-200/50">
        <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
        <span class="text-slate-600 font-medium">更多精彩系列，敬请期待</span>
        <div class="w-2 h-2 bg-indigo-500 rounded-full animate-pulse animation-delay-200"></div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 高级动画效果
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

// 动画延迟
.animation-delay-200 {
  animation-delay: 200ms;
}

// 响应式优化
@media (max-width: 768px) {
  .group:hover {
    transform: scale(1.02);
  }
}

// 滚动条样式
.overflow-x-auto {
  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(148, 163, 184, 0.1);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(45deg, #3b82f6, #6366f1);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(45deg, #2563eb, #4f46e5);
  }
}

// 光晕效果
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}
</style>