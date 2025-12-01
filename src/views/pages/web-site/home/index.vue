<script setup lang="ts">
import {onMounted, ref, onUnmounted, nextTick, shallowRef, defineAsyncComponent, computed} from "vue";
import homePageApi, {HomePageInfo} from "@/common/apis/web-site/homePageApi";
import NavigationMenu from "@/views/pages/web-site/home/components/home-menu.vue";
import router from '@/plugin/router'
import {useDeviceInfo} from "@/composition/useIsMobile";
import { useI18n } from "vue-i18n";

// 懒加载组件
const FeaturedProduct = defineAsyncComponent(() => import('@/components/common/featured-product.vue'))
const Series = defineAsyncComponent(() => import('./components/series.vue'))

const {isMobile} = useDeviceInfo()
const { t } = useI18n()
const homePageInfo = ref<HomePageInfo>({featuredProducts: [], series: []})
const loading = ref(true)
const scrollY = ref(0)
const mouseX = ref(0)
const mouseY = ref(0)

// 移动端性能优化 - 减少不必要的响应式数据
const enableParallax = ref(!isMobile.value)
const enableMouseEffects = ref(!isMobile.value)

// 菜单列表
const menuList = computed(() => [
  {index: 0, path: "/home", name: t('common.home')},
  {index: 1, path: "/series", name: t('common.series')},
  {index: 2, path: "/designerPortfolio", name: t('common.designerPortfolio')},
  {index: 10, path: "/color", name: t('common.color')},
]);

// 获取首页信息
const loadHomePageInfo = async () => {
  try {
    const res = await homePageApi.getHomePageInfo()
    if (res.isSuccess) {
      homePageInfo.value = res.data
    }
  } catch (error) {
    console.error('获取主页信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 优化的滚动事件处理 - 移动端禁用视差效果
let ticking = false
let lastScrollY = 0

const handleScroll = () => {
  if (!enableParallax.value) return // 移动端或性能模式下禁用视差效果

  if (!ticking) {
    requestAnimationFrame(() => {
      const currentScrollY = window.scrollY
      // 减少不必要的更新，避免频繁重绘
      if (Math.abs(currentScrollY - lastScrollY) > 2) {
        scrollY.value = currentScrollY
        lastScrollY = currentScrollY
      }
      ticking = false
    })
    ticking = true
  }
}


// 优化的鼠标移动处理 - 移动端禁用
const handleMouseMove = (event: MouseEvent) => {
  if (!enableMouseEffects.value) return // 移动端禁用鼠标效果

  mouseX.value = event.clientX
  mouseY.value = event.clientY
}

// 计算视差偏移 - 移动端返回0
const getParallaxOffset = (index: number) => {
  if (!enableParallax.value) return 0 // 移动端禁用视差效果

  const baseOffset = scrollY.value * 0.03 // 减少视差强度，提升性能
  const itemOffset = index * 0.02
  return baseOffset + itemOffset
}

onMounted(async () => {
  await loadHomePageInfo()

  // 只在桌面端添加性能敏感的事件监听器
  if (enableParallax.value) {
    window.addEventListener('scroll', handleScroll, {passive: true})
  }
  if (enableMouseEffects.value) {
    window.addEventListener('mousemove', handleMouseMove, {passive: true})
  }
});

onUnmounted(() => {
  // 清理事件监听器 - 只清理已添加的监听器
  if (enableParallax.value) {
    window.removeEventListener('scroll', handleScroll)
  }
  if (enableMouseEffects.value) {
    window.removeEventListener('mousemove', handleMouseMove)
  }
})

const onDetailClick = (productId: number) => {
  router.push({
    path: "/product/" + productId,
  })
}

const onBuyClick = (productId: number) => {
  router.push({
    path: "/purchase",
    query: {
      productId: productId
    }
  })
}

const onSeriesClick = (item: any) => {
}
</script>

<template>
  <ASpin :spinning="loading">
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <!-- 动态背景装饰 -->
      <div class="fixed inset-0 overflow-hidden pointer-events-none">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.1),transparent_50%)]">
        </div>
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(147,51,234,0.08),transparent_50%)]">
        </div>
        <div
            class="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_90%_10%,rgba(59,130,246,0.05),transparent_50%)]">
        </div>
      </div>


      <!-- 导航菜单组件 -->
      <NavigationMenu
          :scroll-y="scrollY"
          :menu-list="menuList"
          :show-title="true"
          :show-scroll-hint="true"
      />

      <!-- 推荐商品区域 -->
      <div class="relative z-10">
        <div v-for="(item, index) in homePageInfo.featuredProducts" :key="item.sortOrder || item.productId || index"
             :style="{
            transform: `translateY(${getParallaxOffset(index)}px)`
          }" class="transition-all duration-1000 ease-out ">
          <FeaturedProduct
              :key="item.sortOrder || index"
              :item="item"
              :is-preview="true"
              @onDetailClick="onDetailClick"
              @onBuyClick="onBuyClick"
          />

        </div>
      </div>

      <!-- 系列展示区域 -->
      <div class="relative z-10 py-20" :style="{
        transform: `translateY(${getParallaxOffset(homePageInfo.featuredProducts.length)}px)`
      }">
        <Series v-model="homePageInfo.series" :is-preview="false" @series-click="onSeriesClick"/>
      </div>

      <!-- 底部装饰区域 -->
      <div class="relative z-10 text-center py-20">
        <div class="max-w-2xl mx-auto">
          <div
              class="inline-block px-12 py-6 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-2xl border border-blue-200/50 shadow-xl">
            <h3 class="text-2xl font-semibold text-slate-700 mb-3">{{ t('home.exploreMore') }}</h3>
            <p class="text-slate-600 leading-relaxed">
              {{ t('home.craftDescription') }}
            </p>
          </div>
        </div>
      </div>
    </div>


  </ASpin>
</template>

<style scoped lang="scss">
// 性能优化
* {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
</style>
