<script setup lang="ts">
import { computed } from 'vue'
import { SearchOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { useManagementSeriesStore } from '@/store/managementSeriesStore'

const store = useManagementSeriesStore()

// 将系列数据转换为树形控件需要的格式
const treeData = computed(() => {
  const convertToTreeData = (series: any[]): any[] => {
    return series.map(item => ({
      ...item,
      key: item.id,
      title: item.name,
      children: item.children && item.children.length > 0 ? convertToTreeData(item.children) : undefined
    }))
  }
  
  const result = convertToTreeData(store.filteredSeriesList)
  return result
})

// 处理树节点选择
const handleSelect = (selectedKeys: string[], info: any) => {
  if (info.node) {
    store.setSelectedSeries(info.node)
  }
}

// 处理搜索
const handleSearch = (e: any) => {
  store.setSearchKeyword(e.target.value)
}

// 处理新增系列
const handleAddSeries = (parentId: number = 0) => {
  const newSeries = store.createNewSeries(parentId)
}
</script>

<template>
  <div class="w-full">
    <div class="mb-4">
      <h2 class="text-xl font-semibold mb-3">系列管理</h2>
      <a-input
        v-model:value="store.searchKeyword"
        placeholder="搜索系列名称或描述"
        @change="handleSearch"
        class="mb-3"
      >
        <template #prefix>
          <SearchOutlined />
        </template>
      </a-input>
      
      <!-- 根节点新增按钮 -->
      <div class="mb-3">
        <a-button 
          type="primary" 
          size="small"
          class="flex justify-center items-center"
          @click="handleAddSeries(0)"
        >
          <PlusOutlined />
          新增根系列
        </a-button>
      </div>
    </div>
    
    <div v-if="store.loading" class="flex justify-center items-center h-64">
      <a-spin size="large" />
    </div>
    
    <a-tree
      v-else
      :tree-data="treeData"
      :selected-keys="store.selectedSeries ? [store.selectedSeries.id] : []"
      @select="handleSelect"
      :default-expand-all="true"
      :show-line="true"
      class="series-tree"
    >
      <template #title="{ title, id }">
        <div class="flex items-center justify-between w-full">
          <span>{{ title }}</span>
          <PlusOutlined 
            class="ml-2 text-blue-500 hover:text-blue-700 cursor-pointer"
            @click.stop="handleAddSeries(id)"
          />
        </div>
      </template>
    </a-tree>
  </div>
</template>

<style scoped lang="scss">
.series-tree {
  :deep(.ant-tree-node-content-wrapper) {
    padding: 8px 4px;
    
    &:hover {
      background-color: #f5f5f5;
    }
  }
  
  :deep(.ant-tree-node-selected) {
    background-color: #e6f7ff;
  }
  
  :deep(.ant-tree-title) {
    width: 100%;
  }
}
</style>
