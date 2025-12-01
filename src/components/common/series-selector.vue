<script setup lang="ts">
defineOptions({
  name: 'SeriesSelector'
})

import {ref, computed, onMounted, watch} from 'vue'
import {useManagementSeriesStore} from '@/store/managementSeriesStore'
import {ISeriesItem} from "@/common/apis/management/managementProductApi";

// 扩展的树形数据接口
interface TreeSeriesItem extends Omit<ISeriesItem, 'children'> {
  key: string;
  title: string;
  children?: TreeSeriesItem[];
}

// 组件事件接口
interface Emits {
  (e: 'update:value', value: any): void

  (e: 'change', value: ISeriesItem): void
}

const props = withDefaults(defineProps<{
  title?: string // 选择器标题
  placeholder?: string // 输入框占位符
  value?: any // 当前选中的系列
  disabled?: boolean, // 是否禁用
  size?: 'small' | 'default' | 'large'
}>(), {
  title: '选择系列',
  placeholder: '请选择系列',
  disabled: false,
  size: 'large'
})

const emits = defineEmits<Emits>()
const store = useManagementSeriesStore()

onMounted(async () => {
  // 如果 store 中没有数据，才触发加载
  if (store.seriesList.length === 0 && !store.loading) {
    await store.fetchSeriesList()
  }
})
// 选择器弹窗状态
const selectorVisible = ref(false)

// 将系列数据转换为树形控件需要的格式
const treeData = computed(() => {
  const convertToTreeData = (series: ISeriesItem[]): TreeSeriesItem[] => {
    return series.map(item => ({
      ...item,
      key: String(item.id || 0),
      title: item.name,
      children: item.children && item.children.length > 0 ? convertToTreeData(item.children) : []
    }))
  }
  return convertToTreeData(store.seriesList)
})

// 当前选中的系列名称
const selectedSeriesName = computed(() => {
  if (!props.value) return ''

  // 如果直接有名称，使用名称
  if (props.value.name) return props.value.name

  // 获取系列ID，支持三种格式：
  // 1. 直接是数字（seriesId）
  // 2. 对象包含 seriesId 字段
  // 3. 对象包含 id 字段
  let seriesId: number | undefined
  
  if (typeof props.value === 'number') {
    seriesId = props.value
  } else {
    seriesId = props.value.seriesId || props.value.id
  }
  
  if (!seriesId) return ''

  const findSeriesName = (series: ISeriesItem[], id: number): string => {
    for (const item of series) {
      if (item.id === id) return item.name
      if (item.children) {
        const found = findSeriesName(item.children, id)
        if (found) return found
      }
    }
    return ''
  }

  return findSeriesName(store.seriesList, seriesId) || '未知'
})

// 获取选中的键值
const getSelectedKeys = (): string[] => {
  if (!props.value) return []
  
  let seriesId: number | undefined
  
  if (typeof props.value === 'number') {
    seriesId = props.value
  } else {
    seriesId = props.value.seriesId || props.value.id
  }
  
  return seriesId ? [String(seriesId)] : []
}

// 处理系列选择
const handleSeriesSelect = (selectedKeys: string[], info: any) => {
  if (info.node) {
    const selectedSeries: ISeriesItem = {
      id: info.node.id,
      name: info.node.name,
      parentId: info.node.parentId,
      topParentId: info.node.topParentId,
      imgUrl: info.node.imgUrl || '',
      videoUrl: info.node.videoUrl || '',
      description: info.node.description || '',
      children: info.node.children || []
    }

    // 根据原始值的类型决定如何更新
    if (typeof props.value === 'number') {
      // 如果原始值直接是数字（seriesId），则更新为新的 seriesId
      emits('update:value', info.node.id)
    } else if (props.value && typeof props.value === 'object' && 'seriesId' in props.value) {
      // 如果原始值是包含 seriesId 的对象，则只更新 seriesId
      emits('update:value', { ...props.value, seriesId: info.node.id })
    } else {
      // 否则更新整个系列对象
      emits('update:value', selectedSeries)
    }
    
    emits('change', selectedSeries)
    selectorVisible.value = false
  }
}

// 打开选择器
const openSelector = () => {
  if (!props.disabled) {
    selectorVisible.value = true
  }
}
//
// watch(()=> props.value , (newValue)=>{
//   console.log(newValue)
// })
</script>

<template>
  <div class="series-selector">

    <div class="relative">
      <a-input
          :value="selectedSeriesName"
          :placeholder="placeholder"
          :disabled="disabled"
          :size="props.size"
          readonly
          @click="openSelector"
          class="cursor-pointer"
      />

      <div class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <a-button
            type="text"
            size="small"
            @click="openSelector"
            :disabled="disabled"
        >
          选择
        </a-button>
      </div>
    </div>

    <!-- 系列选择器弹窗 -->
    <a-modal
        v-model:open="selectorVisible"
        :title="title"
        width="600px"
        :footer="null"
    >
      <div class="max-h-96 overflow-y-auto">
        <a-tree
            :tree-data="treeData"
            :selected-keys="getSelectedKeys()"
            @select="handleSeriesSelect"
            :default-expand-all="true"
            :show-line="true"
        />
      </div>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.series-selector {
  :deep(.ant-input) {
    cursor: pointer;

    &:hover {
      border-color: #3b82f6;
    }
  }

  :deep(.ant-btn-text) {
    padding: 2px 4px;
    height: auto;
    line-height: 1;
  }
}
</style>
