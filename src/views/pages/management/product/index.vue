<script setup lang="ts">
defineOptions({
  name: 'ProductManagement'
})

import {ref, reactive, onMounted, computed} from 'vue'
import {message, Modal} from 'ant-design-vue'
import {useRouter} from 'vue-router'
import ProductSearchBar from './components/ProductSearchBar.vue'
import ProductCard from './components/ProductCard.vue'
import managementProductApi from '@/common/apis/management/managementProductApi'
import type {IProductListItem, IProductListReq} from '@/common/apis/management/managementProductApi'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const products = ref<IProductListItem[]>([])
const filteredProducts = ref<IProductListItem[]>([])
const searchKeyword = ref('')

// 分页
const pagination = reactive({
  current: 1,
  pageSize: 12,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number, range: [number, number]) =>
      `第 ${range[0]}-${range[1]} 条/共 ${total} 条`
})

// 加载产品列表
// 加载产品列表
const loadProducts = async () => {
  loading.value = true

  const params: IProductListReq = {
    pageNo: pagination.current,
    pageSize: pagination.pageSize,
    productName: searchKeyword.value.trim() || undefined
  }

  const response = await managementProductApi.getProductList(params)
      .catch(err => {
        console.error('加载产品列表失败:', err)
        message.error('加载产品列表失败')
        return null
      })

  loading.value = false

  // 请求出错
  if (!response) {
    products.value = []
    filteredProducts.value = []
    pagination.total = 0
    return
  }

  // 请求失败
  if (!response.isSuccess || !response.data) {
    message.error('获取产品列表失败')
    products.value = []
    filteredProducts.value = []
    pagination.total = 0
    return
  }

  // 请求成功
  products.value = response.data.list || []
  filteredProducts.value = [...products.value]
  pagination.total = response.data.total || 0
}


// 防抖搜索功能
const debounceSearch = (() => {
  let timeoutId: number | null = null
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
  loadProducts() // 重新加载数据
}

const handleSearch = debounceSearch(handleSearchInternal, 300)

// 新增商品
const handleAdd = () => {
  router.push({
    name: 'ManagementProductUpload',
    query: {mode: 'add'}
  })
}

// 编辑商品
const handleEdit = (product: IProductListItem) => {
  router.push({
    name: 'ManagementProductUpload',
    query: {
      mode: 'edit',
      id: product.id
    }
  })
}

// 查看商品
const handleView = (product: IProductListItem) => {
  router.push({
    name: 'ManagementProductUpload',
    query: {
      mode: 'view',
      id: product.id
    }
  })
}

// 删除商品
const handleDelete = (product: IProductListItem) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除商品「${product.name}」吗？此操作不可恢复。`,
    okText: '确定删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const response = await managementProductApi.deleteProduct(product.id)

      if (!response.isSuccess) {
        message.error('删除失败：' + (response.message || '未知错误'))
        return

      }
      message.success('删除成功')
      // 重新加载产品列表
      await loadProducts()

    }
  })
}

// 分页变化
const handlePageChange = (page: number, pageSize: number) => {
  pagination.current = page
  pagination.pageSize = pageSize
  loadProducts() // 重新加载数据
}

// 当前页数据就是filteredProducts，因为分页由后端处理
const currentPageData = computed(() => {
  return filteredProducts.value
})

// 组件挂载时初始化数据
onMounted(() => {
  loadProducts()
})
</script>

<template>
  <div class="flex flex-col h-full bg-gray-50">
    <!-- 搜索栏 -->
    <div class="flex-shrink-0 p-6">
      <ProductSearchBar
          :loading="loading"
          @search="handleSearch"
          @add="handleAdd"
      />
    </div>

    <!-- 产品列表 -->
    <div class="flex-1 px-6 pb-6 overflow-hidden">
      <div class="h-full flex flex-col">
        <!-- 产品网格 -->
        <div class="flex-1 overflow-y-auto">
          <div v-if="loading" class="flex justify-center items-center h-64">
            <a-spin size="large"/>
          </div>

          <div v-else-if="currentPageData.length === 0"
               class="flex flex-col items-center justify-center h-64 text-gray-500">
            <div class="text-6xl mb-4">📦</div>
            <div class="text-lg font-medium mb-2">暂无商品数据</div>
            <div class="text-sm">{{ searchKeyword ? '没有找到匹配的商品' : '点击上方"新增商品"按钮添加商品' }}</div>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 will-change-contents">
            <ProductCard
                v-for="product in currentPageData"
                :key="product.id"
                :product="product"
                @edit="handleEdit"
                @view="handleView"
                @delete="handleDelete"
            />
          </div>
        </div>

        <!-- 分页 -->
        <div v-if="filteredProducts.length > 0" class="flex-shrink-0 mt-6 flex justify-center">
          <a-pagination
              v-model:current="pagination.current"
              v-model:page-size="pagination.pageSize"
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