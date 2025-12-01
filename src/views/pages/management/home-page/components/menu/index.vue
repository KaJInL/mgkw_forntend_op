<script setup lang="ts">
import {ref} from "vue";
import {LeftOutlined, RightOutlined, SaveOutlined} from "@ant-design/icons-vue";
import {Button} from "ant-design-vue";
import {useManagementHomeStore} from "@/store/managementHomeStore";
import Series
  from "@/views/pages/management/home-page/components/menu/components/featured-product/index.vue";
import FeaturedProduct from "@/views/pages/management/home-page/components/menu/components/series/index.vue";

const store = useManagementHomeStore()

// 侧边栏折叠状态
const isCollapsed = ref(false);

// 更新数据加载状态
const isUpdating = ref(false);

// 统一更新数据方法
const handleUpdateData = async () => {
  isUpdating.value = true;
  try {
    await store.updateAllData();
  } finally {
    isUpdating.value = false;
  }
};

</script>
<template>
  <div class="relative h-full ">
    <!-- 侧边栏 -->
    <div
        class=" transition-all duration-300 overflow-hidden h-full"
        :class="isCollapsed ? 'w-0' : 'w-80'"
    >
      <div class="h-full flex flex-col" v-show="!isCollapsed">
        <!-- 顶部操作栏 -->
        <div class="px-4 pt-2 flex justify-between items-center">
          <!-- 标签页切换 -->
          <a-radio-group v-model:value="store.currentEditorEnum">
            <a-radio-button :value="store.EditorEnum.FEATURED_PRODUCT">主banner</a-radio-button>
            <a-radio-button :value="store.EditorEnum.SERIES">系列</a-radio-button>
          </a-radio-group>
          
          <!-- 统一更新按钮 -->
          <Button
            type="primary"
            :disabled="!store.hasUnsavedChanges"
            :loading="isUpdating"
            @click="handleUpdateData"
            size="small"
            class="flex justify-center items-center "
          >
            <template #icon>
              <SaveOutlined v-if="!isUpdating" />
            </template>
            <span class="text-xs">
            {{ isUpdating ? '更新中...' : '更新数据' }}
          </span>
          </Button>
        </div>

        <a-divider/>

        <div class="bg-white flex-1 px-4 overflow-auto">
          <Series v-if="store.currentEditorEnum === store.EditorEnum.FEATURED_PRODUCT"/>
          <FeaturedProduct v-if="store.currentEditorEnum === store.EditorEnum.SERIES"/>
        </div>
      </div>
    </div>


    <div
        class="absolute top-1/2 -translate-y-1/2 flex items-center justify-center
             bg-blue-500 text-white w-5 h-12 cursor-pointer rounded-r-lg shadow-md
             transition-all duration-300 "
        :class="isCollapsed ? 'left-0' : 'left-80'"
        @click="isCollapsed = !isCollapsed"
    >
      <RightOutlined v-if="isCollapsed"/>
      <LeftOutlined v-else/>
    </div>
  </div>
</template>


<style scoped>
</style>
