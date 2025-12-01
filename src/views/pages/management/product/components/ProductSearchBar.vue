<script setup lang="ts">
defineOptions({
  name: 'ProductSearchBar'
})

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { SearchOutlined, PlusOutlined } from '@ant-design/icons-vue'

interface Props {
  loading?: boolean
}

interface Emits {
  (e: 'search', keyword: string): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<Emits>()
const router = useRouter()

const searchKeyword = ref('')

const handleSearch = () => {
  emit('search', searchKeyword.value.trim())
}

const handleAdd = () => {
  router.push({ 
    name: 'ManagementProductUpload',
    query: { mode: 'add' }
  })
}

const handleKeyPress = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleSearch()
  }
}
</script>

<template>
  <div class="flex flex-col sm:flex-row gap-4 p-6 bg-white rounded-lg shadow-sm border">
    <div class="flex-1">
      <a-input-search
        v-model:value="searchKeyword"
        placeholder="请输入商品名称搜索"
        :loading="loading"
        size="large"
        allow-clear
        @search="handleSearch"
        @keypress="handleKeyPress"
      >
        <template #prefix>
          <SearchOutlined class="text-gray-400" />
        </template>
      </a-input-search>
    </div>
    
    <a-button
      type="primary"
      size="large"
      @click="handleAdd"
      class="flex items-center gap-2 min-w-max"
    >
      <PlusOutlined />
      新增商品
    </a-button>
  </div>
</template>

<style scoped lang="scss">
.ant-input-affix-wrapper {
  @apply border-gray-300 hover:border-blue-400 focus:border-blue-500;
}

.ant-btn-primary {
  @apply bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700;
}
</style>
