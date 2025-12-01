<template>
  <div class="bg-white p-6 rounded-lg shadow-sm">
    <div class="flex justify-center ">
      <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2 flex-1">基础信息</h3>

      <a-switch
          :checked="modelValue.isEnabled"
          :disabled="disabled"
          checked-children="上架"
          un-checked-children="下架"
          @change="(checked: boolean) => handleInputChange('isEnabled', checked)"
      />
    </div>

    <a-form layout="vertical">
      <a-form-item label="商品名称" required>
        <a-input
            :value="modelValue.name"
            placeholder="请输入商品名称"
            :disabled="disabled"
            size="large"
            @input="handleInputChange('name', $event.target.value)"
        />
      </a-form-item>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="商品分类" required>
            <CategorySelector
                :value="modelValue.categoryId"
                :disabled="disabled"
                size="large"
                title="选择商品分类"
                placeholder="请选择商品分类"
                @change="handleCategoryChange"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="所属系列" required>
            <SeriesSelector
                :value="selectedSeries"
                :disabled="disabled"
                size="large"
                title="选择商品系列"
                placeholder="请选择商品所属系列"
                @change="handleSeriesChange"
            />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="商品描述">
        <a-textarea
            :value="modelValue.description"
            placeholder="请输入商品描述（支持HTML）"
            :rows="4"
            :disabled="disabled"
            @input="handleInputChange('description', $event.target.value)"
        />
      </a-form-item>

      <a-form-item label="商品详情">
        <div class="rich-text-editor-wrapper">
          <RichTextEditor
              :model-value="modelValue.detailRichText"
              placeholder="请输入商品详细描述，支持富文本格式..."
              :height="'400px'"
              :disabled="disabled"
              :mode="'default'"
              @update:model-value="(value: string) => handleInputChange('detailRichText', value)"
          />
          <div class="text-xs text-gray-500 mt-2">
            支持富文本编辑，可插入图片、视频、表格等多媒体内容
          </div>
        </div>
      </a-form-item>


    </a-form>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BasicInfo'
})

import type {IProductInfoRes} from '@/common/apis/management/managementProductApi'
import type {ISeriesItem} from '@/common/apis/management/managementProductApi'
import CategorySelector from '@/components/common/category-selector.vue'
import SeriesSelector from '@/components/common/series-selector.vue'
import RichTextEditor from '@/components/common/rich-text-editor.vue'

interface Props {
  modelValue: IProductInfoRes
  selectedSeries: ISeriesItem | null
  disabled: boolean
}

interface Emits {
  (e: 'update:model-value', value: Partial<IProductInfoRes>): void

  (e: 'update:selected-series', value: ISeriesItem | null): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const handleInputChange = (field: keyof IProductInfoRes, value: any) => {
  emit('update:model-value', {[field]: value})
}

const handleSeriesChange = (series: ISeriesItem | null) => {
  emit('update:selected-series', series)
}

const handleCategoryChange = (categoryId: number, category?: any) => {
  emit('update:model-value', {
    categoryId,
    category: category?.name || ''
  })
}
</script>

<style scoped lang="scss">
.ant-form-item {
  @apply mb-4;
}

.rich-text-editor-wrapper {
  .w-editor-container {
    border-radius: 6px;
    overflow: hidden;
  }
}
</style>