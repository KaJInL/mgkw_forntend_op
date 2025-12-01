<script setup lang="ts">
import { ref, computed } from "vue";
import { useDeviceInfo } from "@/composition/useIsMobile";
import { AlignRightOutlined } from "@ant-design/icons-vue";
import { useI18n } from "vue-i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const { isMobile } = useDeviceInfo();
const { t } = useI18n();

// 菜单列表,后续新增菜单在此处增加
const menuList = computed(() => [
  { index: 0, path: "/home", name: t('common.home') },
  { index: 1, path: "/series", name: t('common.series') },
  { index: 2, path: "/designerPortfolio", name: t('common.designerPortfolio') },
  { index: 10, path: "/color", name: t('common.color') },
]);

const drawerVisible = ref(false);
</script>

<template>
  <div>
    <div
        class="p-3 flex justify-between bg-[rgba(245,245,247,0.5)] relative overflow-hidden backdrop-blur-sm h-15"
    >
      <router-link to="/home" class="flex justify-center items-center font-black logo-text" style="height: 100%;">
        <span class="text-lg">{{ t('nav.brandName') }}</span>
      </router-link>

      <div v-if="!isMobile" class="flex flex-1 justify-center items-center gap-5">
        <router-link
            v-for="item in menuList"
            :key="item.index"
            :to="item.path"
            class="web-font"
        >
          {{ item.name }}
        </router-link>
      </div>

      <!-- 桌面端右侧区域 -->
      <div v-if="!isMobile" class="flex items-center gap-3">
        <LanguageSwitcher />
      </div>

      <!-- 移动端菜单按钮 -->
      <div v-if="isMobile" class="flex items-center gap-2">
        <LanguageSwitcher />
        <AlignRightOutlined
          class="text-xl cursor-pointer"
          @click="drawerVisible = true"
        />
      </div>
    </div>
  </div>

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
</template>

<style scoped lang="scss">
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
  0%, 100% {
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

// 光晕脉冲动画
@keyframes glow-pulse {
  0%, 100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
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

// 响应式优化
@media (max-width: 768px) {
  .logo-text {
    font-size: 1.5rem;
    
    &::before {
      filter: blur(4px);
    }
  }
}

// 移除了放大缩小动画效果，保持简洁
</style>
