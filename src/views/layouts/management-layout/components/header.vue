<script setup lang="ts">
import { MenuUnfoldOutlined, MenuFoldOutlined } from "@ant-design/icons-vue";
import {useManagementMenuStore} from "@/store/managementMenuStore";

const menuStore = useManagementMenuStore();
</script>

<template>
  <header class="h-16 bg-gray-100 flex items-center px-4 shadow justify-between">
    <div class="flex items-center gap-2">
      <span @click="menuStore.toggleCollapsed" class="cursor-pointer text-lg">
        <component :is="menuStore.collapsed ? MenuUnfoldOutlined : MenuFoldOutlined" />
      </span>
      <h1 class="text-xl font-bold">美工开物</h1>
    </div>
  </header>
</template>
