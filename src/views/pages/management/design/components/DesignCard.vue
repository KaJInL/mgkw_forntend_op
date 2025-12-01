<script setup lang="ts">
import { computed } from 'vue'
import { Card, Button, Tag, Space, Image } from 'ant-design-vue'
import { EditOutlined, EyeOutlined, DeleteOutlined, HeartOutlined, EyeOutlined as ViewIcon } from '@ant-design/icons-vue'
import type { IDesignListItem } from '@/common/apis/management/managementDesignApi'

interface Props {
  design: IDesignListItem
}

interface Emits {
  (e: 'edit', design: IDesignListItem): void
  (e: 'view', design: IDesignListItem): void
  (e: 'delete', design: IDesignListItem): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 计算封面图片
const coverImage = computed(() => {
  return props.design.coverImgUrl || props.design.imgUrls?.[0] || '/placeholder-design-list.jpg'
})

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}

// 处理编辑
const handleEdit = () => {
  emit('edit', props.design)
}

// 处理查看
const handleView = () => {
  emit('view', props.design)
}

// 处理删除
const handleDelete = () => {
  emit('delete', props.design)
}
</script>

<template>
  <Card
      class="design-card h-full hover:shadow-lg transition-shadow duration-300"
      :body-style="{ padding: '16px' }"
  >
    <!-- 封面图片 -->
    <div class="relative mb-4 aspect-square overflow-hidden rounded-lg bg-gray-100">
      <Image
          :src="coverImage"
          :alt="design.title"
          class="w-full h-full object-cover"
          :preview="false"
      />
      
      <!-- 状态标签 -->
      <div class="absolute top-2 right-2">
        <Tag :color="design.isPublished ? 'green' : 'orange'">
          {{ design.isPublished ? '上架' : '下架' }}
        </Tag>
      </div>
      
      <!-- 操作按钮 -->
      <div class="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center opacity-0 hover:opacity-100">
        <Space>
          <Button
              type="primary"
              size="small"
              @click="handleView"
              class="flex justify-center items-center"
          >
            <template #icon>
              <EyeOutlined />
            </template>
            查看
          </Button>
          <Button
              size="small"
              @click="handleEdit"
              class="flex justify-center items-center"
          >
            <template #icon>
              <EditOutlined />
            </template>
            编辑
          </Button>
          <Button
              type="primary"
              danger
              size="small"
              @click="handleDelete"
              class="flex justify-center items-center"
          >
            <template #icon>
              <DeleteOutlined />
            </template>
            删除
          </Button>
        </Space>
      </div>
    </div>

    <!-- 内容信息 -->
    <div class="space-y-3">
      <!-- 标题 -->
      <h3 class="text-lg font-semibold text-gray-900 line-clamp-2 leading-tight">
        {{ design.title }}
      </h3>
      
      <!-- 描述 -->
      <p v-if="design.description" class="text-gray-600 text-sm line-clamp-2 leading-relaxed">
        {{ design.description }}
      </p>
      
      <!-- 统计信息 -->
      <div class="flex items-center justify-between text-sm text-gray-500">
        <div class="flex items-center space-x-4">
          <span class="flex items-center">
            <ViewIcon class="mr-1" />
            {{ design.viewCount }}
          </span>
          <span class="flex items-center">
            <HeartOutlined class="mr-1" />
            {{ design.likeCount }}
          </span>
        </div>
        <span>{{ formatDate(design.createdAt) }}</span>
      </div>
      
      <!-- 关联信息 -->
      <div v-if="design.productId || design.designerId" class="pt-2 border-t border-gray-100">
        <div class="flex items-center justify-between text-xs text-gray-500">
          <span v-if="design.productId">产品ID: {{ design.productId }}</span>
          <span v-if="design.designerId">设计师ID: {{ design.designerId }}</span>
        </div>
      </div>
    </div>
  </Card>
</template>

<style scoped lang="scss">
.design-card {
  @apply border border-gray-200;
  
  &:hover {
    @apply border-blue-300;
  }
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

:deep(.ant-card-body) {
  @apply p-4;
}

:deep(.ant-tag) {
  @apply text-xs font-medium;
}

:deep(.ant-btn) {
  @apply shadow-sm;
}
</style>
