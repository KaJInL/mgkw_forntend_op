<script setup lang="ts">
/**
 * 开屏页面布局组件
 * 用于承载开屏页面，提供全屏白色背景和居中内容布局
 */
</script>

<template>
  <!-- 开屏布局容器 -->
  <div class="splash-layout">
    <!-- 路由视图 - 渲染开屏页面内容 -->
    <router-view />
  </div>
</template>

<style scoped lang="scss">
/**
 * 开屏布局样式
 * 提供全屏白色背景和居中布局
 */
.splash-layout {
  @apply fixed inset-0 bg-white z-50;
  @apply flex items-center justify-center;
  @apply overflow-hidden;
}
</style>

