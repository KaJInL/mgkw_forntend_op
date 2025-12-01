<script setup lang="ts">
/**
 * 管理后台主页编辑页面
 *
 * 功能：
 * 1. 提供主页内容的可视化编辑界面
 * 2. 左侧编辑面板，右侧实时预览
 * 3. 支持主推产品和系列的编辑管理
 * 4. 使用 Pinia Store 管理数据状态
 */
import {onMounted} from "vue";
import {Spin} from "ant-design-vue";

// 导入组件
import Menu from "@/views/pages/management/home-page/components/menu/index.vue"
import FeaturedProduct from "@/components/common/featured-product.vue";
import Series from "@/components/common/series.vue";
import {useManagementHomeStore} from "@/store/managementHomeStore";


const store = useManagementHomeStore()

// 组件挂载时加载数据
onMounted(async () => {
  await store.loadData()
});
</script>

<template>
  <div class="h-full w-full flex">
    <!-- 左侧编辑面板 -->
    <Menu class="z-10"/>

    <!-- 右侧预览区域 -->
    <div class="flex-1 bg-gray-100 overflow-y-auto">
      <Spin :spinning="store.loadDataLoading" class="min-h-full">
        <div class="min-h-full bg-white">
          <!-- 页面标题栏 -->
          <div class="sticky top-0 z-40 bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">主页预览</h1>
                <p class="text-sm text-gray-600 mt-1">实时预览编辑效果，保存后同步到线上</p>
              </div>
              <div class="flex items-center gap-2 text-sm text-gray-500">
                <div :class="[
                  'w-2 h-2 rounded-full',
                store.hasUnsavedChanges ? 'bg-orange-500' : 'bg-green-500'
                ]"></div>
                <span>{{ store.hasUnsavedChanges ? '有未保存更改' : '数据已同步' }}</span>
              </div>
            </div>
          </div>

          <!-- 预览内容区域 -->
          <div class="relative">
            <!-- 主推产品预览 -->
            <div v-if="store.homePageInfo.featuredProducts.length > 0">
              <FeaturedProduct
                  v-for="(item, index) in store.homePageInfo.featuredProducts"
                  :key="item.sortOrder || index"
                  :item="item"
                  :is-preview="true"
              />
            </div>

            <!-- 主推产品空状态 -->
            <div
                class="h-96 flex items-center justify-center bg-gray-50 border-2 border-dashed border-gray-300 mx-6 my-8 rounded-lg"
                v-else
            >
              <div class="text-center text-gray-500">
                <div class="text-4xl mb-4">🎯</div>
                <p class="text-lg font-medium">暂无主推产品</p>
                <p class="text-sm mt-2">请在左侧编辑器中添加主推产品</p>
              </div>
            </div>

            <!-- 系列预览 -->
            <div class="px-6">
              <Series
                  v-model="store.homePageInfo.series"
                  :is-preview="true"
              />
            </div>

            <!-- 底部间距 -->
            <div class="h-20"></div>
          </div>
        </div>
      </Spin>
    </div>
  </div>
</template>
