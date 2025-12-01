<template>
  <div class="bg-white p-6 rounded-lg shadow-sm">
    <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
      SKU管理: {{ modelValue.length }} 个
    </h3>
    
    <div class="space-y-4">
      <div v-if="modelValue.length === 0" class="text-center py-8 text-gray-500">
        请先添加商品规格以生成SKU
      </div>

      <div v-for="(sku, skuIndex) in modelValue" :key="`sku-${sku.name}-${skuIndex}`" class="mb-4 p-4 border rounded-lg">
        <div class="flex items-center justify-between mb-3">
          <h4 class="font-medium text-gray-800">{{ sku.name }}</h4>
          <a-button v-if="!disabled" type="text" danger @click="removeSku(skuIndex)">
            <DeleteOutlined/>
          </a-button>
        </div>

        <a-row :gutter="16" class="mb-3">
          <a-col :span="8">
            <a-form-item label="价格" required>
              <a-input-number
                :value="Number(sku.price)"
                :min="0"
                :precision="2"
                class="w-full"
                placeholder="0.00"
                @change="(value: number) => handleSkuChange(skuIndex, 'price', value)"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="库存" required>
              <a-input-number
                :value="sku.stock"
                :min="0"
                class="w-full"
                placeholder="0"
                @change="(value: number) => handleSkuChange(skuIndex, 'stock', value)"
              />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="属性">
              <div class="space-y-1">
                <a-tag v-for="(value, key) in sku.attributes" :key="key" color="blue">
                  {{ key }}: {{ value }}
                </a-tag>
              </div>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="SKU图片">
          <ImageUpload
            :model-value="sku.imageUrls"
            :max-count="5"
            :disabled="disabled"
            upload-text="上传 SKU 图片"
            :placeholder="`上传 ${sku.name} 的展示图片`"
            @update:model-value="(urls) => handleSkuChange(skuIndex, 'imageUrls', urls)"
          />
        </a-form-item>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'SkuManagement'
})

import { watch } from 'vue'
import { DeleteOutlined } from '@ant-design/icons-vue'
import type { IProductSku, IProductSpec } from '@/common/apis/management/managementProductApi'
import ImageUpload from '@/components/common/image-upload.vue'

interface Props {
  modelValue: IProductSku[]
  specs: IProductSpec[]
  disabled: boolean
}

interface Emits {
  (e: 'update:model-value', value: IProductSku[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 处理SKU属性变化
const handleSkuChange = (skuIndex: number, field: keyof IProductSku, value: any) => {
  const newSkus = [...props.modelValue]
  // 价格需要转换为字符串
  const processedValue = field === 'price' ? String(value || '0') : value
  newSkus[skuIndex] = {
    ...newSkus[skuIndex],
    [field]: processedValue
  }
  emit('update:model-value', newSkus)
}

// 删除SKU
const removeSku = (index: number) => {
  const newSkus = [...props.modelValue]
  newSkus.splice(index, 1)
  emit('update:model-value', newSkus)
}

// 根据规格生成SKU
const generateSkus = () => {
  // 检查是否有有效的规格
  const hasValidSpecs = props.specs.length > 0 && 
    props.specs.some(spec => 
      spec.name && spec.values && spec.values.some(value => value.trim())
    )

  if (!hasValidSpecs) {
    // 如果没有有效规格，清空SKU
    emit('update:model-value', [])
    return
  }

  const combinations: string[][] = []

  const generate = (current: string[], specIndex: number) => {
    if (specIndex >= props.specs.length) {
      combinations.push([...current])
      return
    }

    const spec = props.specs[specIndex]
    for (const value of spec.values) {
      if (value.trim()) {
        current.push(value)
        generate(current, specIndex + 1)
        current.pop()
      }
    }
  }

  generate([], 0)

  // 保留现有SKU数据，只更新属性组合
  const existingSkus = new Map(props.modelValue.map(sku => [sku.name, sku]))

  const newSkus = combinations.map(combination => {
    const name = combination.join('-')
    const attributes: Record<string, string> = {}

    combination.forEach((value, index) => {
      attributes[props.specs[index].name] = value
    })

    const existing = existingSkus.get(name)
    return existing ? {
      ...existing,
      name,
      attributes
    } : {
      name,
      price: '0',
      stock: 0,
      imageUrls: [],
      attributes
    }
  })

  emit('update:model-value', newSkus)
}

// 监听规格变化，自动生成SKU
watch(() => props.specs, () => {
  generateSkus()
}, { deep: true })
</script>

<style scoped lang="scss">
.ant-form-item {
  @apply mb-4;
}

.ant-input-number {
  @apply w-full;
}

.ant-tag {
  @apply text-xs;
}
</style>