<script setup lang="ts">
defineOptions({
  name: 'ProductCard'
})

import { EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { IProductListItem } from '@/common/apis/management/managementProductApi'

interface Props {
  product: IProductListItem
}

interface Emits {
  (e: 'edit', product: IProductListItem): void
  (e: 'view', product: IProductListItem): void
  (e: 'delete', product: IProductListItem): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const handleEdit = () => {
  emit('edit', props.product)
}

const handleView = () => {
  emit('view', props.product)
}

const handleDelete = () => {
  emit('delete', props.product)
}
</script>

<template>
  <a-card
    hoverable
    class="h-full flex flex-col overflow-hidden group"
    :body-style="{ padding: '0' }"
  >
    <!-- 商品图片 -->
    <div class="relative aspect-square overflow-hidden">
      <img
        :src="product.coverImgUrl"
        :alt="product.name"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      
      <!-- 操作按钮 -->
      <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div class="flex gap-1">
          <a-button
            type="primary"
            size="small"
            shape="circle"
            @click="handleView"
            class="bg-blue-600 hover:bg-blue-700"
          >
            <template #icon>
              <EyeOutlined />
            </template>
          </a-button>
          <a-button
            type="primary"
            size="small"
            shape="circle"
            @click="handleEdit"
            class="bg-green-600 hover:bg-green-700"
          >
            <template #icon>
              <EditOutlined />
            </template>
          </a-button>
          <a-button
            danger
            size="small"
            shape="circle"
            @click="handleDelete"
            class="bg-red-600 hover:bg-red-700 text-white"
          >
            <template #icon>
              <DeleteOutlined />
            </template>
          </a-button>
        </div>
      </div>
    </div>
    
    <!-- 商品信息 -->
    <div class="p-4 flex-1 flex flex-col">
      <!-- 商品名称 -->
      <h3 class="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
        {{ product.name }}
      </h3>
    </div>
  </a-card>
</template>

<style scoped lang="scss">
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ant-card {
  @apply border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300;
}

.ant-card-hoverable:hover {
  @apply border-blue-300;
}

.ant-tag {
  @apply border-0 text-xs;
}
</style>
