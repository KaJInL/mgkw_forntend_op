<template>
  <div class="bg-white p-6 rounded-lg shadow-sm">
    <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
      商品规格: {{ modelValue.length }} 个
    </h3>
    
    <div class="space-y-4">
      <div class="flex justify-end mb-4">
        <a-button v-if="!disabled" type="dashed" @click="addSpec" class="flex items-center gap-2">
          <PlusOutlined/>
          添加规格
        </a-button>
      </div>

      <div v-for="(spec, specIndex) in modelValue" :key="specIndex" class="mb-6 p-4 border rounded-lg">
        <div class="flex flex-col gap-4">
          <!-- 规格名称区域 -->
          <div>
            <div class="text-sm font-medium text-gray-600 mb-2">规格名称</div>
            <div class="flex items-center gap-3">
              <a-input
                :value="spec.name"
                placeholder="规格名称（如：材质、尺寸）"
                class="flex-1"
                @input="handleSpecNameChange(specIndex, $event.target.value)"
                @blur="handleSpecNameBlur"
              />
              <a-button v-if="!disabled" type="dashed" size="small" @click="addSpecValue(specIndex)"
                        class="flex items-center gap-1">
                <PlusOutlined/>
                添加值
              </a-button>
              <a-button v-if="!disabled" type="text" danger @click="removeSpec(specIndex)">
                <DeleteOutlined/>
              </a-button>
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="border-t border-gray-200"></div>

          <!-- 规格值区域 -->
          <div>
            <div class="text-sm font-medium text-gray-600 mb-3">规格值</div>
            <div class="grid grid-cols-3 gap-3">
              <div v-for="(value, valueIndex) in spec.values" :key="valueIndex" class="flex items-center gap-2">
                <a-input
                  :value="value"
                  placeholder="规格值"
                  size="small"
                  @input="handleSpecValueChange(specIndex, valueIndex, $event.target.value)"
                  @blur="handleSpecValueBlur"
                  class="flex-1"
                />
                <a-button
                  v-if="!disabled && spec.values.length > 1"
                  type="text"
                  danger
                  size="small"
                  @click="removeSpecValue(specIndex, valueIndex)"
                  class="flex-shrink-0"
                >
                  <DeleteOutlined/>
                </a-button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="modelValue.length === 0" class="text-center py-8 text-gray-500">
        暂无规格，点击"添加规格"开始配置商品规格
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ProductSpecs'
})

import { nextTick } from 'vue'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { IProductSpec } from '@/common/apis/management/managementProductApi'

interface Props {
  modelValue: IProductSpec[]
  disabled: boolean
}

interface Emits {
  (e: 'update:model-value', value: IProductSpec[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 添加规格
const addSpec = () => {
  const newSpecs = [...props.modelValue, {
    name: '',
    values: ['']
  }]
  emit('update:model-value', newSpecs)
}

// 删除规格
const removeSpec = (index: number) => {
  const newSpecs = [...props.modelValue]
  newSpecs.splice(index, 1)
  emit('update:model-value', newSpecs)
}

// 添加规格值
const addSpecValue = (specIndex: number) => {
  const newSpecs = [...props.modelValue]
  newSpecs[specIndex] = {
    ...newSpecs[specIndex],
    values: [...newSpecs[specIndex].values, '']
  }
  emit('update:model-value', newSpecs)
}

// 删除规格值
const removeSpecValue = (specIndex: number, valueIndex: number) => {
  const newSpecs = [...props.modelValue]
  const newValues = [...newSpecs[specIndex].values]
  newValues.splice(valueIndex, 1)
  newSpecs[specIndex] = {
    ...newSpecs[specIndex],
    values: newValues
  }
  emit('update:model-value', newSpecs)
}

// 处理规格名称变化
const handleSpecNameChange = (specIndex: number, name: string) => {
  const newSpecs = [...props.modelValue]
  newSpecs[specIndex] = {
    ...newSpecs[specIndex],
    name
  }
  emit('update:model-value', newSpecs)
}

// 处理规格值变化
const handleSpecValueChange = (specIndex: number, valueIndex: number, value: string) => {
  const newSpecs = [...props.modelValue]
  const newValues = [...newSpecs[specIndex].values]
  newValues[valueIndex] = value
  newSpecs[specIndex] = {
    ...newSpecs[specIndex],
    values: newValues
  }
  emit('update:model-value', newSpecs)
}

// 处理规格名称失焦事件
const handleSpecNameBlur = () => {
  // 可以在这里添加验证逻辑
}

// 处理规格值失焦事件
const handleSpecValueBlur = () => {
  // 可以在这里添加验证逻辑
}
</script>

<style scoped lang="scss">
.ant-form-item {
  @apply mb-4;
}
</style>