<script setup lang="ts">
defineOptions({
  name: 'ProductSelector'
})

import { ref, computed, onMounted } from 'vue'
import managementProductApi, { IProductListItem } from "@/common/apis/management/managementProductApi"

// 组件属性接口
interface Props {
  title?: string // 选择器标题
  placeholder?: string // 输入框占位符
  value?: IProductListItem | { id: number } | number | null // 当前选中的产品（可以是完整对象、只有ID的对象或直接的数字ID）
  disabled?: boolean // 是否禁用
  size?: 'small' | 'default' | 'large'
  showSearch?: boolean // 是否显示搜索框
  outputMode?: 'id' | 'object' // 输出模式：'id' 只输出产品ID，'object' 输出完整产品对象
}

// 组件事件接口
interface Emits {
  (e: 'update:value', value: IProductListItem | number | null): void
  (e: 'change', value: IProductListItem | number | null): void
}

const props = withDefaults(defineProps<Props>(), {
  title: '选择产品',
  placeholder: '请选择产品',
  disabled: false,
  size: 'large',
  showSearch: true
})

const emits = defineEmits<Emits>()
const products = ref<IProductListItem[]>([])
const loading = ref(false)

// 获取产品列表
const getProductList = async () => {
  loading.value = true
  try {
    const res = await managementProductApi.getProductList({
      pageNo: 1,
      pageSize: 1000 // 获取足够多的产品用于选择
    })
    if (res.isSuccess) {
      products.value = res.data.list
    }
  } catch (error) {
    console.error('获取产品列表失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await getProductList()
})

// 选择器弹窗状态
const selectorVisible = ref(false)

// 搜索相关
const searchValue = ref('')
const filteredProducts = computed(() => {
  if (!searchValue.value) return products.value
  return products.value.filter(product => 
    product.name.toLowerCase().includes(searchValue.value.toLowerCase())
  )
})

// 当前选中的产品信息
const selectedProduct = computed(() => {
  if (!props.value) return null
  
  // 如果是完整的产品对象
  if (typeof props.value === 'object' && props.value !== null && 'name' in props.value && props.value.name) {
    return props.value as IProductListItem
  }
  
  // 如果有ID（对象形式），从产品列表中查找
  if (props.value && typeof props.value === 'object' && 'id' in props.value && props.value.id) {
    const product = products.value.find(p => p.id === (props.value as any).id)
    return product || null
  }
  
  // 如果直接是数字ID，从产品列表中查找
  if (typeof props.value === 'number') {
    const product = products.value.find(p => p.id === props.value)
    return product || null
  }
  
  return null
})

// 当前选中的产品名称（向后兼容）
const selectedProductName = computed(() => {
  return selectedProduct.value?.name || ''
})

// 处理产品选择
const handleProductSelect = (product: IProductListItem) => {
  // 根据输出模式决定输出什么
  const outputValue = props.outputMode === 'id' ? product.id : product;
  emits('update:value', outputValue)
  emits('change', outputValue)
  selectorVisible.value = false
}

// 打开选择器
const openSelector = () => {
  if (!props.disabled) {
    selectorVisible.value = true
    searchValue.value = '' // 重置搜索
  }
}

// 清空选择
const clearSelection = () => {
  emits('update:value', null)
  emits('change', null)
}

// 检查产品是否被选中
const isProductSelected = (productId: number) => {
  if (!props.value) return false
  
  // 如果直接是数字ID
  if (typeof props.value === 'number') {
    return props.value === productId
  }
  
  // 如果是对象且有ID
  if (typeof props.value === 'object' && props.value !== null && 'id' in props.value) {
    return (props.value as any).id === productId
  }
  
  return false
}
</script>

<template>
  <div class="product-selector">
    <!-- 产品展示区域 -->
    <div 
      class="product-display"
      :class="{
        'disabled': disabled,
        'has-value': selectedProduct,
        'empty': !selectedProduct
      }"
      @click="openSelector"
    >
      <!-- 已选中产品的展示 -->
      <div v-if="selectedProduct" class="selected-product">
        <div class="product-image">
          <img
            v-if="selectedProduct.coverImgUrl"
            :src="selectedProduct.coverImgUrl"
            :alt="selectedProduct.name"
            class="image"
          />
          <div v-else class="no-image">
            无图
          </div>
        </div>
        
        <div class="product-info">
          <div class="product-name">
            {{ selectedProduct.name }}
          </div>
          <div class="product-id">
            ID: {{ selectedProduct.id }}
          </div>
        </div>
      </div>
      
      <!-- 空状态展示 -->
      <div v-else class="empty-state">
        <div class="empty-image">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
            <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" stroke-width="2"/>
            <path d="M21 15l-5-5L5 21l5-5" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="empty-text">
          {{ placeholder }}
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="actions">
        <a-button
          v-if="selectedProduct"
          type="text"
          size="small"
          @click.stop="clearSelection"
          :disabled="disabled"
          class="clear-btn"
        >
          清空
        </a-button>
        <a-button
          type="text"
          size="small"
          @click.stop="openSelector"
          :disabled="disabled"
          class="select-btn"
        >
          {{ selectedProduct ? '更换' : '选择' }}
        </a-button>
      </div>
    </div>

    <!-- 产品选择器弹窗 -->
    <a-modal
      v-model:open="selectorVisible"
      :title="title"
      width="700px"
      :footer="null"
    >
      <div class="max-h-96 overflow-y-auto">
        <!-- 搜索框 -->
        <div v-if="showSearch" class="mb-4">
          <a-form-item-rest>
            <a-input
              v-model="searchValue"
              placeholder="搜索产品名称"
              allow-clear
            />
          </a-form-item-rest>
        </div>

        <!-- 产品列表 -->
        <div v-if="loading" class="flex justify-center py-8">
          <a-spin size="large" />
        </div>
        
        <div v-else-if="filteredProducts.length === 0" class="text-center py-8 text-gray-500">
          {{ searchValue ? '没有找到匹配的产品' : '暂无产品数据' }}
        </div>
        
        <div v-else class="space-y-2">
          <div
            v-for="product in filteredProducts"
            :key="product.id"
            @click="handleProductSelect(product)"
            class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
            :class="{ 'border-blue-500 bg-blue-50': isProductSelected(product.id) }"
          >
            <!-- 产品图片 -->
            <div class="w-16 h-16 flex-shrink-0">
              <img
                v-if="product.coverImgUrl"
                :src="product.coverImgUrl"
                :alt="product.name"
                class="w-full h-full object-cover rounded"
              />
              <div
                v-else
                class="w-full h-full bg-gray-200 rounded flex items-center justify-center text-gray-400"
              >
                无图
              </div>
            </div>
            
            <!-- 产品信息 -->
            <div class="flex-1 min-w-0">
              <div class="font-medium text-gray-900 truncate">
                {{ product.name }}
              </div>
              <div class="text-sm text-gray-500">
                ID: {{ product.id }}
              </div>
            </div>
            
            <!-- 选中状态 -->
            <div v-if="isProductSelected(product.id)" class="text-blue-500">
              ✓
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.product-selector {
  .product-display {
    border: 1px solid #d1d5db;
    border-radius: 6px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: white;
    position: relative;
    
    &:hover:not(.disabled) {
      border-color: #3b82f6;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
    }
    
    &.disabled {
      background: #f5f5f5;
      cursor: not-allowed;
      opacity: 0.6;
    }
    
    &.has-value {
      min-height: 80px;
    }
    
    &.empty {
      min-height: 60px;
    }
  }
  
  .selected-product {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-right: 80px; // 为操作按钮留出空间
    
    .product-image {
      width: 56px;
      height: 56px;
      flex-shrink: 0;
      
      .image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 4px;
      }
      
      .no-image {
        width: 100%;
        height: 100%;
        background: #f3f4f6;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #9ca3af;
        font-size: 12px;
      }
    }
    
    .product-info {
      flex: 1;
      min-width: 0; // 允许文本截断
      
      .product-name {
        font-weight: 500;
        color: #111827;
        font-size: 14px;
        line-height: 20px;
        margin-bottom: 2px;
        
        // 文本截断
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .product-id {
        color: #6b7280;
        font-size: 12px;
        line-height: 16px;
      }
    }
  }
  
  .empty-state {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #9ca3af;
    padding-right: 60px; // 为操作按钮留出空间
    
    .empty-image {
      width: 40px;
      height: 40px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f9fafb;
      border-radius: 4px;
      
      .empty-icon {
        width: 20px;
        height: 20px;
        color: #d1d5db;
      }
    }
    
    .empty-text {
      font-size: 14px;
      color: #9ca3af;
    }
  }
  
  .actions {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    gap: 4px;
    
    .clear-btn {
      color: #9ca3af;
      
      &:hover:not(:disabled) {
        color: #ef4444;
      }
    }
    
    .select-btn {
      color: #3b82f6;
      
      &:hover:not(:disabled) {
        color: #1d4ed8;
      }
    }
  }

  :deep(.ant-btn-text) {
    padding: 4px 8px;
    height: auto;
    line-height: 1;
    font-size: 12px;
    border-radius: 4px;
    
    &:hover:not(:disabled) {
      background: rgba(0, 0, 0, 0.04);
    }
  }
}
</style>
