<script setup lang="ts">
defineOptions({
  name: 'DesignManagement'
})

import {ref, reactive, onMounted, computed} from 'vue'
import {message, Modal} from 'ant-design-vue'
import {useRouter} from 'vue-router'
import DesignSearchBar from './components/DesignSearchBar.vue'
import DesignCard from './components/DesignCard.vue'
import managementDesignApi from '@/common/apis/management/managementDesignApi'
import type {IDesignListItem, IDesignListReq} from '@/common/apis/management/managementDesignApi'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const designs = ref<IDesignListItem[]>([])
const filteredDesigns = ref<IDesignListItem[]>([])
const searchKeyword = ref('')
const selectedDesignerId = ref<number | undefined>()

// 分页
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number, range: [number, number]) =>
      `第 ${range[0]}-${range[1]} 条/共 ${total} 条`
})

// 加载设计作品列表
const loadDesigns = async () => {
  try {
    loading.value = true
    const params: IDesignListReq = {
      pageNo: pagination.current,
      pageSize: pagination.pageSize,
      title: searchKeyword.value.trim() || undefined,
      designerId: selectedDesignerId.value
    }
    
    const response = await managementDesignApi.getDesignList(params)
    
    if (response.isSuccess && response.data) {
      designs.value = response.data.list || []
      filteredDesigns.value = [...designs.value]
      pagination.total = response.data.total || 0
    } else {
      message.error('获取设计作品列表失败')
      designs.value = []
      filteredDesigns.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('加载设计作品列表失败:', error)
    message.error('加载设计作品列表失败')
    designs.value = []
    filteredDesigns.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 防抖搜索功能
const debounceSearch = (() => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  return (func: Function, delay: number) => {
    return (...args: any[]) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      timeoutId = setTimeout(() => func.apply(null, args), delay)
    }
  }
})()

const handleSearchInternal = (keyword: string) => {
  searchKeyword.value = keyword
  pagination.current = 1 // 重置到第一页
  loadDesigns() // 重新加载数据
}

const handleSearch = debounceSearch(handleSearchInternal, 300)

// 设计师筛选变化
const handleDesignerChange = (designerId: number | undefined) => {
  selectedDesignerId.value = designerId
  pagination.current = 1 // 重置到第一页
  loadDesigns() // 重新加载数据
}

// 新增设计作品
const handleAdd = () => {
  router.push({ 
    name: 'ManagementDesignUpload',
    query: { mode: 'add' }
  })
}

// 编辑设计作品
const handleEdit = (design: IDesignListItem) => {
  router.push({ 
    name: 'ManagementDesignUpload',
    query: { 
      mode: 'edit',
      id: design.id 
    }
  })
}

// 查看设计作品
const handleView = (design: IDesignListItem) => {
  router.push({ 
    name: 'ManagementDesignUpload',
    query: { 
      mode: 'view',
      id: design.id 
    }
  })
}

// 删除设计作品
const handleDelete = (design: IDesignListItem) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除设计作品"${design.title}"吗？此操作不可恢复。`,
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const response = await managementDesignApi.deleteDesign({ id: design.id })
        if (response.isSuccess) {
          message.success('删除成功')
          loadDesigns() // 重新加载数据
        } else {
          message.error(response.message || '删除失败')
        }
      } catch (error) {
        console.error('删除设计作品失败:', error)
        message.error('删除失败')
      }
    }
  })
}

// 分页变化
const handlePageChange = (page: number, pageSize: number) => {
  pagination.current = page
  pagination.pageSize = pageSize
  loadDesigns() // 重新加载数据
}

// 当前页数据就是filteredDesigns，因为分页由后端处理
const currentPageData = computed(() => {
  return filteredDesigns.value
})

// 组件挂载时初始化数据
onMounted(() => {
  loadDesigns()
})
</script>

<template>
  <div class="flex flex-col h-full bg-gray-50">
    <!-- 搜索栏 -->
    <div class="flex-shrink-0 p-6">
      <DesignSearchBar
          :loading="loading"
          @search="handleSearch"
          @designer-change="handleDesignerChange"
          @add="handleAdd"
      />
    </div>

    <!-- 设计作品列表 -->
    <div class="flex-1 px-6 pb-6 overflow-hidden">
      <div class="h-full flex flex-col">
        <!-- 设计作品网格 -->
        <div class="flex-1 overflow-y-auto">
          <div v-if="loading" class="flex justify-center items-center h-64">
            <a-spin size="large"/>
          </div>

          <div v-else-if="currentPageData.length === 0"
               class="flex flex-col items-center justify-center h-64 text-gray-500">
            <div class="text-6xl mb-4">🎨</div>
            <div class="text-lg font-medium mb-2">暂无设计作品</div>
            <div class="text-sm">{{ searchKeyword ? '没有找到匹配的设计作品' : '点击上方"新增设计"按钮添加设计作品' }}</div>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 will-change-contents">
            <DesignCard
                v-for="design in currentPageData"
                :key="design.id"
                :design="design"
                @edit="handleEdit"
                @view="handleView"
                @delete="handleDelete"
            />
          </div>
        </div>

        <!-- 分页 -->
        <div v-if="filteredDesigns.length > 0" class="flex-shrink-0 mt-6 flex justify-center">
          <a-pagination
              :current="pagination.current"
              :page-size="pagination.pageSize"
              :total="pagination.total"
              :show-size-changer="pagination.showSizeChanger"
              :show-quick-jumper="pagination.showQuickJumper"
              :show-total="pagination.showTotal"
              @change="handlePageChange"
              class="bg-white px-4 py-3 rounded-lg shadow-sm"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.grid {
  @apply auto-rows-fr;
}

:deep(.ant-pagination) {
  @apply border border-gray-200;
}

:deep(.ant-spin-nested-loading) {
  @apply h-full;
}

:deep(.ant-spin-container) {
  @apply h-full flex flex-col;
}
</style>
