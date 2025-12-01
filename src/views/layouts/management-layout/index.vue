<script setup lang="ts">
import { ref } from "vue";
import Header from "@/views/layouts/management-layout/components/header.vue";
import Menu from "@/views/layouts/management-layout/components/menu.vue";
import Footer from "@/views/layouts/management-layout/components/footer.vue";


const collapsed = ref(false);
</script>

<template>
  <div class="w-full h-screen flex flex-col">
    <!-- Header -->
    <Header v-model:collapsed="collapsed" />

    <!-- 中间内容区 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 左侧菜单 -->
      <Menu :collapsed="collapsed" />

      <!-- 右侧内容 -->
      <main class="flex-1 h-full overflow-y-auto  bg-white">
        <router-view class="h-full" />
      </main>
    </div>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<style scoped>
</style>
