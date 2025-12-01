<script setup lang="ts">
/**
 * 开屏页面组件
 * 显示美工开物logo动画，点击后跳转到首页
 */
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// 动画状态控制
const logoVisible = ref(false);
const clickable = ref(false);

// 组件挂载后开始动画
onMounted(() => {
  // 延迟显示logo，创造渐入效果
  setTimeout(() => {
    logoVisible.value = true;
  }, 100);

  // 3秒后允许点击
  setTimeout(() => {
    clickable.value = true;
  }, 3000);
});

/**
 * 处理logo点击事件
 * 跳转到首页
 */
const handleLogoClick = (): void => {
  if (!clickable.value) return;
  
  // 跳转到首页
  router.push('/home');
};
</script>

<template>
  <!-- 开屏页面容器 -->
  <div class="splash-screen" @click="handleLogoClick">
    <!-- 美工开物 Logo -->
    <div 
      class="logo-container"
      :class="{ 
        'logo-visible': logoVisible,
        'logo-clickable': clickable 
      }"
    >
      <h1 class="logo-text">美工开物</h1>
      
      <!-- 点击提示（可点击时显示） -->
      <div v-if="clickable" class="click-hint">
        点击进入
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
/**
 * 开屏页面样式
 */
.splash-screen {
  @apply w-full h-full cursor-pointer select-none;
  @apply flex items-center justify-center;
  @apply bg-white;
}

.logo-container {
  @apply flex flex-col items-center justify-center;
  @apply opacity-0 transform scale-95;
  @apply transition-all duration-1000 ease-out;
  
  // logo显示动画
  &.logo-visible {
    @apply opacity-100 scale-100;
  }
  
  // 可点击状态
  &.logo-clickable {
    @apply hover:scale-105;
    @apply transition-transform duration-300 ease-out;
  }
}

// Logo 文字样式（参考菜单中的动画效果）
.logo-text {
  @apply text-6xl font-black mb-8;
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
    inset: -4px;
    background: linear-gradient(45deg, #3b82f6, #6366f1, #8b5cf6, #3b82f6);
    background-size: 300% 300%;
    border-radius: 8px;
    z-index: -1;
    opacity: 0;
    animation: gradient-shift 3s ease-in-out infinite;
    filter: blur(12px);
    transition: opacity 0.3s ease;
  }
  
  // 可点击时显示光晕
  .logo-clickable &::before {
    opacity: 0.4;
  }
  
  // 悬停时增强光晕
  .logo-clickable:hover &::before {
    opacity: 0.8;
    animation: glow-pulse 2s ease-in-out infinite;
  }
}

// 点击提示样式
.click-hint {
  @apply text-sm text-gray-500 font-medium;
  @apply opacity-0 animate-fade-in-up;
  animation-delay: 0.5s;
  animation-fill-mode: forwards;
}

// 渐变移动动画（复用菜单中的动画）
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
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.02);
  }
}

// 淡入上移动画
@keyframes fade-in-up {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.6s ease-out;
}

// 响应式设计
@media (max-width: 768px) {
  .logo-text {
    @apply text-4xl;
    
    &::before {
      filter: blur(8px);
    }
  }
  
  .click-hint {
    @apply text-xs;
  }
}

@media (max-width: 480px) {
  .logo-text {
    @apply text-3xl;
  }
}

// 高级动画效果
.logo-clickable:hover .logo-text {
  animation: gradient-shift 1.5s ease-in-out infinite;
}
</style>
