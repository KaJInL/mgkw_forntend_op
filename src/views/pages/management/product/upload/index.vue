<script setup lang="ts">

import {ref, reactive, watch, computed, nextTick, shallowRef, onMounted} from 'vue'
import {message, Modal} from 'ant-design-vue'
import {useRouter, useRoute} from 'vue-router'

import type {
  IProductInfoRes,
  IProductUploadReq,
  IProductSpec,
  IProductSku,
  IProductTranslation
} from '@/common/apis/management/managementProductApi'
import managementProductApi, {ISeriesItem} from '@/common/apis/management/managementProductApi'

// 导入组件
import BasicInfo from './components/BasicInfo.vue'
import MediaInfo from './components/MediaInfo.vue'
import Model3D from './components/Model3D.vue'
import ProductSpecs from './components/ProductSpecs.vue'
import SkuManagement from './components/SkuManagement.vue'
import UniversalLanguageEditor from '@/components/common/universal-language-editor.vue'

const router = useRouter()
const route = useRoute()

const loading = ref(false)

// 页面模式：add(新增) | edit(编辑) | view(查看)
const mode = ref<'add' | 'edit' | 'view'>('add')
const productId = ref<number | null>(null)

// 表单数据
const formData = reactive<IProductInfoRes>({
  id: 0,
  category: '',
  categoryId: 1, // 设置默认分类ID为1，避免为空
  name: '',
  seriesId: 0,
  coverImgUrl: '',
  imgUrls: [],
  videoUrl: null,
  model3DUrl: '',
  description: '',
  detailRichText: '',
  isEnabled: true,
  createUid: null,
  createdAt: '',
  updatedAt: '',
  specs: [],
  skus: []
})

// 翻译数据
const translations = ref<IProductTranslation[]>([])

// 产品翻译字段配置
const productTranslationFields = [
  { key: 'name', label: '产品名称', type: 'input' as const, required: true, maxLength: 100 },
  { key: 'description', label: '商品描述', type: 'textarea' as const, maxLength: 500, rows: 3 },
  { key: 'detailRichText', label: '商品详情', type: 'richtext' as const }
]

// 选中的系列对象
const selectedSeries = ref<ISeriesItem | null>(null)

const isReadonly = computed(() => mode.value === 'view')
const title = computed(() => {
  switch (mode.value) {
    case 'add':
      return '新增商品'
    case 'edit':
      return '编辑商品'
    case 'view':
      return '查看商品'
    default:
      return ''
  }
})


// 初始化页面数据
const initializeData = async () => {
  const {id, mode: routeMode} = route.query

  if (routeMode) {
    mode.value = routeMode as 'add' | 'edit' | 'view'
  }

  if (id && routeMode !== 'add') {
    productId.value = Number(id)
    await loadProductData(productId.value)
  } else {
    resetForm()
  }
}

// 加载产品数据
const loadProductData = async (id: number) => {
  try {
    loading.value = true
    const response = await managementProductApi.getProductInfo(id)

    if (response.isSuccess && response.data) {
      const product = response.data
      Object.assign(formData, {
        ...product,
        detailRichText: product.detailRichText || '',
        model3DUrl: product.model3DUrl || '',
        specs: product.specs?.map(spec => ({...spec})) || [],
        skus: product.skus?.map(sku => ({...sku})) || []
      })

      // 加载翻译数据（如果存在）
      translations.value = product.translations?.map(t => ({...t})) || []

      // 如果有系列ID，从API获取系列信息
      if (product.seriesId) {
        await loadSeriesInfo(product.seriesId)
      } else {
        selectedSeries.value = null
      }
    } else {
      message.error('获取产品详情失败')
      router.back()
    }
  } catch (error) {
    console.error('获取产品详情失败:', error)
    message.error('获取产品详情失败')
    router.back()
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    category: '',
    categoryId: 1, // 设置默认分类ID为1，避免为空
    name: '',
    seriesId: 0,
    coverImgUrl: '',
    imgUrls: [],
    videoUrl: null,
    model3DUrl: '',
    description: '',
    detailRichText: '',
    isEnabled: true,
    createUid: null,
    createdAt: '',
    updatedAt: '',
    specs: [],
    skus: []
  })
  selectedSeries.value = null
  translations.value = []
}

const handleBack = () => {
  router.back()
}

// 加载系列信息
const loadSeriesInfo = async (seriesId: number) => {
  try {
    const res = await managementProductApi.getSeriesList()

    if (res.isSuccess && res.data && res.data.seriesTree) {
      const findSeries = (series: ISeriesItem[], id: number): ISeriesItem | null => {
        for (const item of series) {
          if (item.id === id) return item
          if (item.children && item.children.length > 0) {
            const found = findSeries(item.children, id)
            if (found) return found
          }
        }
        return null
      }

      const foundSeries = findSeries(res.data.seriesTree, seriesId)
      selectedSeries.value = foundSeries

      if (!foundSeries) {
        console.warn(`未找到ID为 ${seriesId} 的系列`)
      }
    } else {
      console.error('系列列表API响应格式不正确:', res)
      selectedSeries.value = null
    }
  } catch (error) {
    console.error('获取系列信息失败:', error)
    // 如果获取失败，设置为 null，避免显示错误的系列名称
    selectedSeries.value = null
  }
}

// 组件事件处理
const handleBasicInfoUpdate = (data: Partial<IProductInfoRes>) => {
  Object.assign(formData, data)
}

const handleSeriesUpdate = (series: ISeriesItem | null) => {
  selectedSeries.value = series
  formData.seriesId = series?.id || 0
}

const handleMediaUpdate = (data: { coverImgUrl?: string; imgUrls?: string[]; videoUrl?: string }) => {
  if (data.coverImgUrl !== undefined) formData.coverImgUrl = data.coverImgUrl
  if (data.imgUrls !== undefined) formData.imgUrls = data.imgUrls
  if (data.videoUrl !== undefined) formData.videoUrl = data.videoUrl
}

const handleModel3DUpdate = (url: string) => {
  formData.model3DUrl = url
}

const handleSpecsUpdate = (specs: IProductSpec[]) => {
  formData.specs = specs
}

const handleSkusUpdate = (skus: IProductSku[]) => {
  formData.skus = skus
}

// 处理翻译数据格式转换
const formatTranslationsForEditor = () => {
  return translations.value.map(translation => ({
    languageCode: translation.language,
    name: translation.name,
    description: translation.description || '',
    detailRichText: translation.detailRichText || ''
  }))
}

const handleTranslationsUpdate = (newTranslations: any[]) => {
  // 将编辑器格式转换回 IProductTranslation[] 格式
  translations.value = newTranslations.map(translation => ({
    language: translation.languageCode,
    name: translation.name,
    description: translation.description,
    detailRichText: translation.detailRichText
  }))
}

// 将 IProductInfoRes 转换为 IProductUploadReq 的辅助函数
const convertToProductData = (productInfo: IProductInfoRes): IProductUploadReq => {
  return {
    id: productInfo.id || undefined,
    category: productInfo.category,
    categoryId: productInfo.categoryId,
    name: productInfo.name,
    seriesId: productInfo.seriesId || 0,
    coverImgUrl: productInfo.coverImgUrl,
    imgUrls: productInfo.imgUrls,
    videoUrl: productInfo.videoUrl || '',
    model3DUrl: productInfo.model3DUrl || '',
    description: productInfo.description,
    detailRichText: productInfo.detailRichText || '',
    isEnabled: productInfo.isEnabled,
    specs: productInfo.specs,
    skus: productInfo.skus,
    translations: translations.value.length > 0 ? translations.value : undefined
  }
}

// 表单提交
const handleSubmit = async () => {
  try {
    loading.value = true

    // 基础验证
    if (!formData.name.trim()) {
      message.error('请输入商品名称')
      return
    }
    if (!selectedSeries.value) {
      message.error('请选择商品系列')
      return
    }
    if (!formData.coverImgUrl) {
      message.error('请设置封面图片')
      return
    }
    if (formData.skus.length === 0) {
      message.error('请至少添加一个SKU')
      return
    }

    // SKU验证
    for (const sku of formData.skus) {
      if (Number(sku.price) <= 0) {
        message.error(`SKU "${sku.name}" 价格必须大于0`)
        return
      }
      if (sku.stock < 0) {
        message.error(`SKU "${sku.name}" 库存不能为负数`)
        return
      }
    }
    // 转换 IProductInfoRes 为 IProductUploadReq 格式进行上传
    const productData = convertToProductData(formData)
    await managementProductApi.uploadProduct(productData)
    message.success(mode.value === 'add' ? '新增商品成功' : '更新商品成功')
    // 成功后返回列表页
    router.push({name: 'ManagementProduct'})
  } catch (error) {
    console.error('提交失败:', error)
    message.error('操作失败，请重试')
  } finally {
    loading.value = false
  }
}

// 删除商品
const handleDelete = () => {
  if (!productId.value) {
    message.error('无法获取商品ID')
    return
  }

  Modal.confirm({
    title: '确认删除',
    content: `确定要删除商品"${formData.name}"吗？此操作不可恢复。`,
    okText: '确定删除',
    cancelText: '取消',
    okType: 'danger',
    onOk: async () => {
      const response = await managementProductApi.deleteProduct(productId.value!)

      if (!response.isSuccess) {
        message.error('删除失败：' + (response.message || '未知错误'))
        return
      }

      message.success('删除成功')
      // 删除成功后返回产品列表
      router.push({name: 'ManagementProduct'})
    }
  })
}

// 组件挂载时初始化数据
onMounted(() => {
  initializeData()
})

</script>

<template>
  <div class="flex flex-col h-full bg-gray-50">
    <!-- 页面头部 -->
    <div class="flex-shrink-0 bg-white border-b px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <a-button @click="handleBack" class="flex items-center gap-2">
            <ArrowLeftOutlined/>
            返回
          </a-button>
          <h1 class="text-xl font-semibold text-gray-800">{{ title }}</h1>
        </div>

        <div class="flex items-center gap-3">
          <!-- 删除按钮 - 只在编辑和查看模式下显示 -->
          <a-button
              v-if="mode !== 'add' && productId"
              danger
              @click="handleDelete"
              class="flex items-center gap-2"
          >
            <DeleteOutlined/>
            删除
          </a-button>

          <!-- 操作按钮 -->
          <template v-if="!isReadonly">
            <a-button @click="handleBack">取消</a-button>
            <a-button type="primary" :loading="loading" @click="handleSubmit">
              {{ mode === 'add' ? '新增' : '保存' }}
            </a-button>
          </template>
        </div>
      </div>
    </div>

    <!-- 表单内容 -->
    <div class="flex-1 overflow-y-auto p-6">
      <div class="max-w-4xl mx-auto space-y-8">
        <!-- 基础信息 -->
        <BasicInfo
            :model-value="formData"
            :selected-series="selectedSeries"
            :disabled="isReadonly"
            @update:model-value="handleBasicInfoUpdate"
            @update:selected-series="handleSeriesUpdate"
        />

        <!-- 多语言翻译 -->
        <UniversalLanguageEditor
        class="p-6"
            :model-value="formatTranslationsForEditor()"
            :fields="productTranslationFields"
            :disabled="isReadonly"
            title="产品翻译"
            @update:model-value="handleTranslationsUpdate"
        />

        <!-- 媒体信息 -->
        <MediaInfo
            :cover-img-url="formData.coverImgUrl"
            :img-urls="formData.imgUrls"
            :video-url="formData.videoUrl"
            :disabled="isReadonly"
            @update:media="handleMediaUpdate"
        />

        <!-- 3D模型 -->
        <div class="bg-white p-6 rounded-lg shadow-sm">
          <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">3D模型</h3>
          <Model3D
              v-model="formData.model3DUrl"
              :disabled="isReadonly"
          />
        </div>

        <!-- 商品规格 -->
        <ProductSpecs
            :model-value="formData.specs"
            :disabled="isReadonly"
            @update:model-value="handleSpecsUpdate"
        />

        <!-- SKU管理 -->
        <SkuManagement
            :model-value="formData.skus"
            :specs="formData.specs"
            :disabled="isReadonly"
            @update:model-value="handleSkusUpdate"
        />


      </div>
    </div>
  </div>
</template>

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

.rich-text-editor-wrapper {
  .w-editor-container {
    border-radius: 6px;
    overflow: hidden;
  }
}
</style>
