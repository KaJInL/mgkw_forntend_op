<script setup lang="ts">
import {ref, watch} from 'vue'
import {Input, Select, Button} from 'ant-design-vue'
import {PlusOutlined, SearchOutlined} from '@ant-design/icons-vue'

interface Props {
  loading?: boolean
}

interface Emits {
  (e: 'search', keyword: string): void

  (e: 'designer-change', designerId: number | undefined): void

  (e: 'add'): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<Emits>()

const searchKeyword = ref('')
const selectedDesignerId = ref<number | undefined>()

// 搜索处理
const handleSearch = () => {
  emit('search', searchKeyword.value)
}


// 新增设计作品
const handleAdd = () => {
  emit('add')
}

// 监听搜索关键词变化，实时搜索
watch(searchKeyword, (newValue) => {
  if (newValue === '') {
    emit('search', '')
  }
})
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm p-6">
    <div class="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
      <!-- 搜索输入框 -->
      <div class="flex-1 min-w-0">
        <Input
            v-model="searchKeyword"
            placeholder="搜索设计作品标题..."
            size="large"
            :loading="loading"
            @press-enter="handleSearch"
        >
          <template #prefix>
            <SearchOutlined class="text-gray-400"/>
          </template>
        </Input>
      </div>

      <!-- 新增按钮 -->
      <div class="w-full lg:w-auto ">
        <Button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleAdd"
            class="flex justify-center items-center"
        >
          <template #icon>
            <PlusOutlined/>
          </template>
          新增设计
        </Button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.ant-input-affix-wrapper) {
  @apply border-gray-300;
}

:deep(.ant-select-selector) {
  @apply border-gray-300;
}

:deep(.ant-btn-primary) {
  @apply bg-blue-600 border-blue-600 hover:bg-blue-700 hover:border-blue-700;
}
</style>
