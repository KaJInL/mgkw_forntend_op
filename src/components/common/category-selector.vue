<script setup lang="ts">
defineOptions({
  name: 'CategorySelector'
})

import {ref, computed, onMounted} from 'vue'
import managementProductApi, {ICategoryItem} from "@/common/apis/management/managementProductApi";

// 扩展的树形数据接口
interface TreeCategoryItem extends Omit<ICategoryItem, 'children'> {
  key: string;
  title: string;
  children?: TreeCategoryItem[];
}

// 组件属性接口
interface Props {
  title?: string // 选择器标题
  placeholder?: string // 输入框占位符
  value: number // 当前选中的类目ID (必填)
  disabled?: boolean, // 是否禁用
  size?: 'small' | 'default' | 'large'
}

// 组件事件接口
interface Emits {
  (e: 'update:value', value: number): void

  (e: 'change', value: number, category?: ICategoryItem): void
}

const props = withDefaults(defineProps<Props>(), {
  title: '选择类目',
  placeholder: '请选择类目',
  disabled: false,
  size: 'large'
})

const emits = defineEmits<Emits>()
const categories = ref<ICategoryItem[]>([])


const getCategoryList = async () => {
  const res = await managementProductApi.getCategoryList()
  if (res.isSuccess) {
    categories.value = res.data.list
  }
}

onMounted(async () => {
  await getCategoryList();
})

// 选择器弹窗状态
const selectorVisible = ref(false)

// 将类目数据转换为树形控件需要的格式
const treeData = computed(() => {
  const convertToTreeData = (categories: ICategoryItem[]): TreeCategoryItem[] => {
    return categories.map(item => ({
      ...item,
      key: String(item.id || 0),
      title: item.name,
      children: item.children && item.children.length > 0 ? convertToTreeData(item.children) : []
    }))
  }
  return convertToTreeData(categories.value)
})

// 当前选中的类目名称
const selectedCategoryName = computed(() => {
  if (!props.value) return ''

  const findCategoryName = (categories: ICategoryItem[], id: number): string => {
    for (const item of categories) {
      if (item.id === id) return item.name
      if (item.children) {
        const found = findCategoryName(item.children, id)
        if (found) return found
      }
    }
    return ''
  }

  return findCategoryName(categories.value, props.value) || '未知'
})

// 处理类目选择
const handleCategorySelect = (selectedKeys: string[], info: any) => {
  if (info.node) {
    const selectedCategory: ICategoryItem = {
      id: info.node.id,
      name: info.node.name,
      topParentId: info.node.topParentId,
      children: info.node.children || []
    }

    emits('update:value', info.node.id)
    emits('change', info.node.id, selectedCategory)
    selectorVisible.value = false
  }
}

// 打开选择器
const openSelector = () => {
  if (!props.disabled) {
    selectorVisible.value = true
  }
}

</script>

<template>
  <div class="category-selector">

    <div class="relative">
      <a-input
          :value="selectedCategoryName"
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

    <!-- 类目选择器弹窗 -->
    <a-modal
        v-model:open="selectorVisible"
        :title="title"
        width="600px"
        :footer="null"
    >
      <div class="max-h-96 overflow-y-auto">
        <a-tree
            :tree-data="treeData"
            :selected-keys="value ? [String(value)] : []"
            @select="handleCategorySelect"
            :default-expand-all="true"
            :show-line="true"
        />
      </div>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.category-selector {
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
