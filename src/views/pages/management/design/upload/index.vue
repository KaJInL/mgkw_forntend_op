<script setup lang="ts">
import {ref, reactive, onMounted, computed, h, nextTick, watch} from 'vue'
import {Form, Input, Button, Upload, Switch, Select, message, Card, Space, Image, Modal} from 'ant-design-vue'
import type {Rule} from 'ant-design-vue/es/form'
import type {FormInstance} from 'ant-design-vue'
import {PlusOutlined, DeleteOutlined, EyeOutlined, UploadOutlined} from '@ant-design/icons-vue'
import {useRouter, useRoute} from 'vue-router'
import managementDesignApi from '@/common/apis/management/managementDesignApi'
import type {IDesignCreateReq, IDesignUpdateReq, IDesignInfoRes} from '@/common/apis/management/managementDesignApi'
import ImageUpload from '@/components/common/image-upload.vue'
import ProductSelector from "@/components/product-selector.vue";


const router = useRouter()
const route = useRoute()

// 表单实例
const formRef = ref<FormInstance>()
const loading = ref(false)
const designData = ref<IDesignInfoRes | null>(null)

// 获取模式：add, edit, view
const mode = computed(() => route.query.mode as string || 'add')
const designId = computed(() => route.query.id ? Number(route.query.id) : undefined)

// 表单数据
const formData = reactive<IDesignCreateReq>({
  title: '',
  description: '',
  coverImgUrl: '',
  imgUrls: [],
  videoUrls: [],
  productId: undefined,
  designerId: undefined,
  isPublished: true
})

// 用于ImageUpload组件的数据
const coverImages = ref<string[]>([])
const workImages = ref<string[]>([])

// 监听封面图片变化
watch(coverImages, (newImages) => {
  formData.coverImgUrl = newImages.length > 0 ? newImages[0] : ''
}, {deep: true})

// 监听作品图片变化
watch(workImages, (newImages) => {
  formData.imgUrls = [...newImages]
}, {deep: true})

// 表单规则
const formRules: Record<string, Rule[]> = {
  title: [
    {required: true, message: '请输入设计作品标题', trigger: 'change'}
  ],
  description: [
    {max: 500, message: '描述不能超过 500 个字符', trigger: 'blur'}
  ],
  productId: [
    {required: true, message: '请选择关联产品', trigger: 'change'}
  ]
}

// 产品选择相关
const selectedProduct = ref<any>(null)

// 加载设计作品详情
const loadDesignInfo = async () => {
  if (!designId.value || mode.value === 'add') return

  loading.value = true
  const response = await managementDesignApi
      .getDesignInfo(designId.value)
      .catch(() => null)

  if (!response || !response.isSuccess || !response.data) {
    message.error('获取设计作品详情失败')
    router.back()
    loading.value = false
    return
  }

  designData.value = response.data

  // 填充表单数据
  Object.assign(formData, {
    title: response.data.title,
    description: response.data.description || '',
    coverImgUrl: response.data.coverImgUrl || '',
    imgUrls: response.data.imgUrls || [],
    videoUrls: response.data.videoUrls || [],
    productId: response.data.productId,
    designerId: response.data.designerId,
    isPublished: response.data.isPublished,
  })

  // 初始化ImageUpload组件数据
  coverImages.value = response.data.coverImgUrl
      ? [response.data.coverImgUrl]
      : []
  workImages.value = response.data.imgUrls || []

  // 设置选中的产品
  if (response.data.productId) {
    selectedProduct.value = {id: response.data.productId}
  }

  loading.value = false
}


// 处理标题输入
const handleTitleInput = () => {
  // 使用nextTick确保DOM更新后再处理验证
  nextTick(() => {
    console.log('Title input:', formData.title) // 调试信息
    if (formData.title?.trim() && formRef.value) {
      console.log('Clearing validation for title') // 调试信息
      formRef.value.clearValidate('title')
    }
  })
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    message.error('表单校验失败')
    return
  }

  loading.value = true
  if (mode.value === 'add') {
    const response = await managementDesignApi.createDesign(formData)
    if (!response.isSuccess) {
      message.error(response.message || '创建失败')
      loading.value = false
      return
    }
    message.success('创建成功')
    router.push({name: 'ManagementDesign'})
    loading.value = false
    return
  }

  if (mode.value === 'edit') {
    const updateData: IDesignUpdateReq = {
      id: designId.value!,
      ...formData,
    }
    const response = await managementDesignApi.updateDesign(updateData)
    if (!response.isSuccess) {
      message.error(response.message || '更新失败')
      loading.value = false
      return
    }
    message.success('更新成功')
    router.push({name: 'ManagementDesign'})
    loading.value = false
    return
  }

  loading.value = false
}


// 取消
const handleCancel = () => {
  router.back()
}

// 处理视频上传
const handleVideoUpload = (info: any) => {
  if (info.file.status === 'done') {
    formData.videoUrls = [...(formData.videoUrls || []), info.file.response.url]
    message.success('视频上传成功')
  } else if (info.file.status === 'error') {
    message.error('视频上传失败')
  }
}

// 删除视频
const removeVideo = (index: number) => {
  formData.videoUrls = formData.videoUrls?.filter((_, i) => i !== index) || []
}

// 处理产品选择
const handleProductSelect = (product: any) => {
  selectedProduct.value = product
  formData.productId = product ? product.id : undefined
}

// 组件挂载时加载数据
onMounted(() => {
  loadDesignInfo()
})

</script>

<template>
  <div class="flex flex-col h-full bg-gray-50">
    <!-- 页面标题 -->
    <div class="flex-shrink-0 p-6">
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h1 class="text-2xl font-bold text-gray-900">
          {{ mode === 'add' ? '新增设计作品' : mode === 'edit' ? '编辑设计作品' : '查看设计作品' }}
        </h1>
        <p class="text-gray-600 mt-2">
          {{ mode === 'add' ? '创建新的设计作品' : mode === 'edit' ? '修改设计作品信息' : '查看设计作品详情' }}
        </p>
      </div>
    </div>

    <!-- 表单内容 -->
    <div class="flex-1 px-6 pb-6 overflow-hidden">
      <div class="h-full overflow-y-auto">
        <Card class="mb-6">
          <Form
              ref="formRef"
              :model="formData"
              :rules="formRules"
              :disabled="mode === 'view'"
              layout="vertical"
              @finish="handleSubmit"
          >
            <!-- 基本信息 -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Form.Item label="作品标题" name="title">
                <Input
                    v-model:value="formData.title"
                    placeholder="请输入设计作品标题"
                    size="large"
                    @input="handleTitleInput"
                    @change="handleTitleInput"
                />
              </Form.Item>

              <Form.Item label="发布状态" name="isPublished">
                <Switch
                    v-model:checked="formData.isPublished"
                    checked-children="发布"
                    un-checked-children="隐藏"
                />
              </Form.Item>
            </div>

            <Form.Item label="作品描述" name="description">
              <Input.TextArea
                  v-model:value="formData.description"
                  placeholder="请输入设计作品描述（可选）"
                  :rows="4"
                  :maxlength="500"
                  show-count
              />
            </Form.Item>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <!--              <Form.Item label="关联设计师" name="designerId">-->
              <!--                <Select-->
              <!--                    v-model="formData.designerId"-->
              <!--                    placeholder="选择设计师（可选）"-->
              <!--                    :options="designerOptions"-->
              <!--                    allow-clear-->
              <!--                />-->
              <!--              </Form.Item>-->

              <Form.Item label="关联产品" name="productId">
                <ProductSelector
                    v-model:value="selectedProduct"
                    placeholder="选择产品（可选）"
                    :disabled="mode === 'view'"
                    output-mode="object"
                    @change="handleProductSelect"
                />
              </Form.Item>
            </div>

            <!-- 媒体上传 -->
            <div class="space-y-6">
              <!-- 封面图片 -->
              <Form.Item label="封面图片" name="coverImgUrl">
                <ImageUpload
                    v-model="coverImages"
                    :max-count="1"
                    :disabled="mode === 'view'"
                    upload-text="上传封面"
                    placeholder="支持 JPG、PNG、GIF、WEBP 格式，建议尺寸 1:1"
                />
              </Form.Item>

              <!-- 图片列表 -->
              <Form.Item label="作品图片" name="imgUrls">
                <ImageUpload
                    v-model="workImages"
                    :max-count="0"
                    :disabled="mode === 'view'"
                    :multiple="true"
                    upload-text="添加图片"
                    placeholder="支持 JPG、PNG、GIF、WEBP 格式，可上传多张图片"
                />
              </Form.Item>
              <!-- 视频列表 -->
              <!--              <Form.Item label="作品视频" name="videoUrls">-->
              <!--                <div class="space-y-4">-->
              <!--                  <Upload-->
              <!--                      v-if="mode !== 'view'"-->
              <!--                      :custom-request="handleVideoUpload"-->
              <!--                      :show-upload-list="false"-->
              <!--                      accept="video/*"-->
              <!--                      multiple-->
              <!--                  >-->
              <!--                    <Button :icon="h(PlusOutlined)">添加视频</Button>-->
              <!--                  </Upload>-->
              <!--                  -->
              <!--                  <div v-if="formData.videoUrls && formData.videoUrls.length > 0" class="space-y-2">-->
              <!--                    <div-->
              <!--                        v-for="(url, index) in formData.videoUrls"-->
              <!--                        :key="index"-->
              <!--                        class="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg"-->
              <!--                    >-->
              <!--                      <video-->
              <!--                          :src="url"-->
              <!--                          controls-->
              <!--                          class="w-32 h-20 object-cover rounded"-->
              <!--                      />-->
              <!--                      <span class="flex-1 text-sm text-gray-600 truncate">{{ url }}</span>-->
              <!--                      <Button-->
              <!--                          v-if="mode !== 'view'"-->
              <!--                          type="text"-->
              <!--                          danger-->
              <!--                          size="small"-->
              <!--                          @click="removeVideo(index)"-->
              <!--                      >-->
              <!--                        <DeleteOutlined />-->
              <!--                      </Button>-->
              <!--                    </div>-->
              <!--                  </div>-->
              <!--                </div>-->
              <!--              </Form.Item> -->
            </div>

            <!-- 操作按钮 -->
            <div v-if="mode !== 'view'" class="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button @click="handleCancel">取消</Button>
              <Button type="primary" :loading="loading" @click="handleSubmit">
                {{ mode === 'add' ? '创建' : '保存' }}
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.ant-form-item-label) {
  @apply font-medium text-gray-700;
}

:deep(.ant-input),
:deep(.ant-select-selector),
:deep(.ant-input-affix-wrapper) {
  @apply border-gray-300;
}

:deep(.ant-btn-primary) {
  @apply bg-blue-600 border-blue-600 hover:bg-blue-700 hover:border-blue-700;
}
</style>
