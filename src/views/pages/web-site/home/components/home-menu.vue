<script setup lang="ts">
import {ref, computed} from "vue";
import {AlignRightOutlined} from "@ant-design/icons-vue";
import {useDeviceInfo} from "@/composition/useIsMobile";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
import { useI18n } from "vue-i18n";

interface MenuItem {
  index: number;
  path: string;
  name: string;
}

interface Props {
  scrollY: number;
  menuList: MenuItem[];
  showTitle?: boolean;
  showScrollHint?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showTitle: true,
  showScrollHint: true,
});

const {isMobile} = useDeviceInfo();
const { t } = useI18n();
const drawerVisible = ref(false);

// 滚动状态管理（滚动一点就开始执行）
const showMenu = computed(() => props.scrollY >= 10); // 大于等于10px显示菜单
</script>

<template>
  <div>
    <!-- 固定顶部菜单栏 -->
    <div
        class="fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out"
        :class="[
        showMenu ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none',
        'p-3 flex items-center gap-4 bg-[rgba(245,245,247,0.95)] backdrop-blur-md h-15 border-b border-gray-200/50 shadow-lg'
      ]"
        :style="{
        opacity: showMenu ? 1 : 0,
        transform: showMenu ? 'translateY(0)' : 'translateY(-100%)'
      }"
    >
      <!-- 桌面端菜单 -->
      <div v-if="!isMobile" class="flex flex-1 justify-between items-center">
        <h1 class="text-xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
          {{ t('nav.brandName') }}
        </h1>

        <div class="flex justify-center items-center gap-5">
          <router-link
              v-for="item in menuList"
              :key="item.index"
              :to="item.path"
              class="web-font"
          >
            {{ item.name }}
          </router-link>
        </div>
        
        <!-- 桌面端语言切换器 -->
        <div class="flex items-center">
          <LanguageSwitcher />
        </div>
      </div>

      <!-- 移动端菜单 -->
      <div v-if="isMobile" class="flex flex-1 justify-between items-center">
        <!-- 移动端标题居中显示 -->
        <span></span>
        <h1 class="text-lg font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
          {{ t('nav.brandName') }}
        </h1>
        <!-- 移动端语言切换器和菜单按钮 -->
        <div class="flex items-center gap-2">
          <LanguageSwitcher />
          <AlignRightOutlined class="text-xl cursor-pointer" @click="drawerVisible = true"/>
        </div>
      </div>
    </div>

    <!-- 页面标题区域 -->
    <div v-if="showTitle" class="relative z-10 text-center py-20 px-6">
      <div class="max-w-4xl mx-auto h-full flex flex-col justify-center items-center">
        <h1 class="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
          {{ t('nav.brandName') }}
        </h1>
        <p class="text-xl md:text-2xl text-slate-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          {{ t('home.subtitle') }}
        </p>
        <div class="flex justify-center space-x-6">
          <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <div class="w-2 h-2 bg-indigo-500 rounded-full animate-pulse animation-delay-200"></div>
          <div class="w-2 h-2 bg-purple-500 rounded-full animate-pulse animation-delay-400"></div>
        </div>

        <!-- 滚动指示器 -->
        <div v-if="showScrollHint" class="mt-8 animate-bounce">
          <div class="w-6 h-10 border-2 border-gray-400 rounded-full mx-auto flex justify-center">
            <div class="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-pulse"></div>
          </div>
          <p class="text-sm text-gray-500 mt-2">{{ t('home.scrollHint') }}</p>
        </div>
      </div>
    </div>

    <!-- 移动端抽屉菜单 -->
    <a-drawer
        v-model:open="drawerVisible"
        placement="right"
        :width="'calc(100vw - 30px)'"
        title=""
        :maskClosable="true"
    >
      <div class="flex flex-col gap-4">
        <router-link
            v-for="item in menuList"
            :key="item.index"
            :to="item.path"
            class="mobile-font"
            @click="drawerVisible = false"
        >
          {{ item.name }}
        </router-link>
        
        <!-- 移动端抽屉菜单中的语言切换 -->
        <div class="border-t pt-4 mt-4">
          <div class="text-sm text-gray-600 mb-2">{{ t('nav.language') }}</div>
          <LanguageSwitcher />
        </div>
      </div>
    </a-drawer>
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

// 动画类
.animate-fade-in-up {
  animation: fade-in-up 1s ease-out forwards;
}

.animation-delay-200 {
  animation-delay: 200ms;
}

.animation-delay-400 {
  animation-delay: 400ms;
}

// Logo 文字动画效果
.logo-text {
  background: linear-gradient(45deg, #1e293b, #3b82f6, #6366f1, #8b5cf6);
  background-size: 300% 300%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: gradient-shift 3s ease-in-out infinite;
  position: relative;

  // 光晕效果
  &::before {
    content: '';
    position: absolute;
    inset: -2px;
    background: linear-gradient(45deg, #3b82f6, #6366f1, #8b5cf6, #3b82f6);
    background-size: 300% 300%;
    border-radius: 4px;
    z-index: -1;
    opacity: 0;
    animation: gradient-shift 3s ease-in-out infinite;
    filter: blur(8px);
    transition: opacity 0.3s ease;
  }

  // 悬停时显示光晕
  &:hover::before {
    opacity: 0.6;
  }
}

// 渐变移动动画
@keyframes gradient-shift {
  0%,
  100% {
    background-position: 0% 50%;
  }

  25% {
    background-position: 100% 50%;
  }

  50% {
    background-position: 100% 100%;
  }

  75% {
    background-position: 0% 100%;
  }
}

.web-font {
  @apply font-light text-[#333333] text-sm hover:text-black hover:font-normal cursor-pointer duration-300;

  // 悬停时的渐变效果
  &:hover {
    background: linear-gradient(45deg, #3b82f6, #6366f1);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
    font-weight: 500;
  }
}

.mobile-font {
  @apply text-xl text-[#333333] font-black;

  // 移动端也添加渐变效果
  &:hover {
    background: linear-gradient(45deg, #3b82f6, #6366f1);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }
}

// 菜单背景增强
.backdrop-blur-sm {
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

// 滚动状态过渡优化
.transition-all {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform, opacity, height;
}

// 确保菜单在滚动时始终可见
.fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  will-change: transform, opacity;
}

// 标题区域的滚动优化
.relative {
  position: relative;
  z-index: 10;
  will-change: transform, opacity, height;
}

// Logo动画优化
.logo-text {
  will-change: transform, opacity, scale;
  transform-origin: center center;
}

// 性能优化
* {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
</style>
