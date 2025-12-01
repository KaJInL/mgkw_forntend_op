<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SimpleMenu from "@/views/layouts/site-layout/components/simple-menu.vue";
import Footer from "@/views/layouts/site-layout/components/footer.vue";

const route = useRoute()
</script>

<template>
  <div class="min-h-screen">
    <!-- 检查当前路由，首页不显示菜单，其他页面显示简单菜单 -->
    <div v-if="$route.path !== '/site/home'" class="w-full h-screen flex flex-col">
      <SimpleMenu />
      <router-view class="flex-1 min-h-0 overflow-hidden"/>
      <Footer />
    </div>
    <!-- 首页使用特殊的滚动交互，不显示菜单 -->
    <router-view v-else />
  </div>
</template>

<style scoped>
/* 布局样式 */

/* 隐藏滚动条但保持滚动功能 */
.scrollbar-hidden {
  /* Firefox */
  scrollbar-width: none;
}

.scrollbar-hidden::-webkit-scrollbar {
  /* Chrome, Safari, Edge */
  display: none;
}

/* 确保子元素也隐藏滚动条 */
.scrollbar-hidden * {
  /* Firefox */
  scrollbar-width: none;
}

.scrollbar-hidden *::-webkit-scrollbar {
  /* Chrome, Safari, Edge */
  display: none;
}
</style>
