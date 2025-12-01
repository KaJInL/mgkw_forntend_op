<script setup lang="ts">
import { Button } from "ant-design-vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { useManagementHomeStore } from "@/store/managementHomeStore";
import { IProductListItem } from "@/common/apis/management/managementProductApi";
import DraggableEditor from "@/views/pages/management/home-page/components/menu/draggable-editor.vue";
import FeaturedProductForm from "@/views/pages/management/home-page/components/menu/components/featured-product/featured-product-form.vue";

const store = useManagementHomeStore();

const onBindProductSelected = (product: IProductListItem) => {
  const editing = store.featuredProductManager.editingFeaturedProduct;
  editing.productId = product.id;
  // 可以根据产品信息自动填充一些字段
  editing.title ||= product.name;
  editing.img ||= product.coverImgUrl;
};
</script>

<template>
  <div class="w-full h-full flex flex-col gap-5">
    <!-- 顶部按钮 -->
    <div class="flex justify-center items-center">
      <Button
          type="dashed"
          class="flex justify-center items-center"
          @click="store.featuredProductManager.createNewFeaturedProduct()"
          block
      >
        <PlusOutlined />
        新增
      </Button>
    </div>

    <!-- 拖拽列表 / 编辑器 -->
    <DraggableEditor
        v-model="store.homePageInfo.featuredProducts"
        :editorMode="store.featuredProductManager.isEditorMode"
        item-key="id"
        @drag-end="store.featuredProductManager.handleDragEnd"
        @edit="store.featuredProductManager.openFeaturedProductEditor"
        @copy="store.featuredProductManager.copyFeaturedProduct"
        @delete="(item) => store.featuredProductManager.onFeaturedProductDelete(item.id)"
    >
      <!-- 列表内容插槽 -->
      <template #item="{ item }">
        <div class="flex justify-between items-center">
          <div class="flex flex-col gap-1">
            <span class="item-title">{{ item.title }}</span>
            <span class="item-subtitle">{{ item.subTitle }}</span>
          </div>
        </div>
      </template>

      <!-- 编辑器插槽 -->
      <template #editor>
        <FeaturedProductForm
            v-model="store.featuredProductManager.editingFeaturedProduct"
            @bind-product-selected="onBindProductSelected"
            @cancel="store.featuredProductManager.closeFeaturedProductEditor"
            @confirm="store.featuredProductManager.saveNewFeaturedProduct"
        />
      </template>
    </DraggableEditor>
  </div>
</template>

<style scoped lang="scss">
.item-title { @apply text-sm font-medium text-black truncate; }
.item-subtitle { @apply text-xs text-gray-500 truncate; }
</style>