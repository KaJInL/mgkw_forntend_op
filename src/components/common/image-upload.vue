<script setup lang="ts">
defineOptions({
  name: 'ImageUpload'
})

/**
 * 通用图片上传组件
 * 专门用于图片上传，双向绑定 string[]
 * 统一处理图片上传逻辑、预览、删除等功能
 */
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, UploadOutlined } from '@ant-design/icons-vue'
import type { UploadFile, UploadChangeParam } from 'ant-design-vue'
import featureApi from '@/common/apis/featureApi'

interface Props {
  modelValue: string[]
  accept?: string // 接受的图片类型，如 'image/*', 'image/jpeg,image/png'
  listType?: 'text' | 'picture' | 'picture-card' | 'picture-circle' // 上传列表的内建样式
  maxCount?: number // 最大图片数量，0表示无限制
  multiple?: boolean // 是否支持多选图片
  disabled?: boolean // 是否禁用
  showPreview?: boolean // 是否显示预览功能
  uploadText?: string // 上传按钮文字
  placeholder?: string // 占位符文字
  size?: 'small' | 'middle' | 'large' // 组件大小
}

interface Emits {
  (e: 'update:modelValue', value: string[]): void
}

const props = withDefaults(defineProps<Props>(), {
  accept: 'image/*',
  listType: 'picture-card',
  maxCount: 0,
  multiple: true,
  disabled: false,
  showPreview: true,
  uploadText: '上传图片',
  placeholder: '支持 JPG、PNG、GIF、WEBP 格式',
  size: 'middle'
})

const emit = defineEmits<Emits>()

// 上传状态
const uploading = ref(false)

// 文件列表
const fileList = ref<UploadFile[]>([])

// 预览相关
const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('')

// 将URL转换为UploadFile格式
const urlToUploadFile = (url: string, index: number): UploadFile => ({
  uid: `${Date.now()}-${index}`,
  name: url.substring(url.lastIndexOf('/') + 1),
  status: 'done',
  url,
  response: url
})

// 监听modelValue变化，同步到fileList
watch(() => props.modelValue, (newUrls) => {
  if (!newUrls || newUrls.length === 0) {
    fileList.value = []
    return
  }

  fileList.value = newUrls.map((url, index) => urlToUploadFile(url, index))
}, { immediate: true, deep: true })

// 验证图片文件
const validateImageFile = (file: File): boolean => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件！')
    return false
  }

  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    message.error('图片大小必须小于 10MB！')
    return false
  }

  return true
}

// 自定义上传请求
const customRequest = async (options: any) => {
  const { file, onSuccess, onError, onProgress } = options

  // 验证图片文件
  if (!validateImageFile(file)) {
    onError(new Error('图片验证失败'))
    return
  }

  try {
    uploading.value = true
    onProgress({ percent: 50 })

    const response = await featureApi.uploadFile(file)

    if (response.isSuccess && response.data?.url) {
      const url = response.data.url

      // 检查是否为重复上传
      if (props.modelValue.includes(url)) {
        message.warning('该图片已存在，请勿重复上传')
        onError(new Error('重复上传'))
        return
      }

      onSuccess(url, file)

      // 更新modelValue
      const newUrls = [...props.modelValue, url]
      emit('update:modelValue', newUrls)

      message.success('图片上传成功')
    } else {
      throw new Error('上传响应格式错误')
    }
  } catch (error) {
    console.error('图片上传失败:', error)
    onError(error)

    if (error instanceof Error && error.message !== '重复上传') {
      message.error('图片上传失败，请重试')
    }
  } finally {
    uploading.value = false
  }
}

// 处理文件变化
const handleChange = (info: UploadChangeParam) => {
  const { fileList: newFileList } = info
  fileList.value = newFileList

  if (info.file.status === 'removed') {
    const removedUrl = info.file.response || info.file.url
    if (removedUrl) {
      const newUrls = props.modelValue.filter(url => url !== removedUrl)
      emit('update:modelValue', newUrls)
    }
  }
}

// 预览图片
const handlePreview = async (file: UploadFile) => {
  if (!props.showPreview) return

  if (!file.url && !file.preview) {
    file.preview = await getBase64(file.originFileObj!)
  }

  const url = file.url || file.preview!
  previewImage.value = url
  previewVisible.value = true
  previewTitle.value = file.name || url.substring(url.lastIndexOf('/') + 1)
}

// 关闭预览
const handlePreviewCancel = () => {
  previewVisible.value = false
}

// 获取base64预览
const getBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = error => reject(error)
  })
}

// 计算是否可以继续上传
const canUpload = computed(() => {
  if (props.maxCount === 0) return true
  return fileList.value.length < props.maxCount
})

// 上传按钮文字
const uploadButtonText = computed(() => {
  if (uploading.value) return '上传中...'
  if (props.maxCount === 1 && fileList.value.length > 0) return '更换图片'
  return props.uploadText
})
</script>

<template>
  <div class="image-upload-wrapper">
    <!-- picture-card 模式 -->
    <a-upload
        v-if="listType === 'picture-card'"
        v-model:file-list="fileList"
        :list-type="listType"
        :custom-request="customRequest"
        :accept="accept"
        :multiple="multiple && maxCount !== 1"
        :disabled="disabled"
        :show-upload-list="{ showPreviewIcon: showPreview, showRemoveIcon: !props.disabled }"
        @change="handleChange"
        @preview="handlePreview"
        class="flex items-center justify-center"
    >
      <div v-if="canUpload" class="upload-trigger">
        <PlusOutlined />
        <div class="ant-upload-text">{{ uploadButtonText }}</div>
      </div>
    </a-upload>

    <!-- 其他模式 -->
    <a-upload
        v-else
        v-model:file-list="fileList"
        :list-type="listType"
        :custom-request="customRequest"
        :accept="accept"
        :multiple="multiple && maxCount !== 1"
        :disabled="disabled"
        :show-upload-list="{ showPreviewIcon: showPreview, showRemoveIcon: !props.disabled }"
        @change="handleChange"
        @preview="handlePreview"
    >
      <a-button :loading="uploading" :disabled="disabled || !canUpload" :size="size">
        <UploadOutlined />
        {{ uploadButtonText }}
      </a-button>
    </a-upload>

    <!-- 提示信息 -->
    <div v-if="placeholder" class="upload-placeholder">
      {{ placeholder }}
    </div>

    <!-- 图片数量提示 -->
    <div v-if="maxCount > 0" class="upload-count-tip">
      {{ fileList.length }}/{{ maxCount }} 张图片
    </div>

    <!-- 预览模态框 -->
    <a-modal
        v-model:open="previewVisible"
        :footer="null"
        width="80%"
        @cancel="handlePreviewCancel"
    >
      <div class="preview-content">
        <img
            :src="previewImage"
            alt="预览"
            class="preview-image"
        />
      </div>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
.image-upload-wrapper {
  .upload-trigger {
    @apply flex flex-col items-center justify-center p-4 text-gray-400 hover:text-gray-600 transition-colors;

    .ant-upload-text {
      @apply mt-2 text-sm;
    }
  }

  .upload-placeholder {
    @apply text-xs text-gray-500 mt-2;
  }

  .upload-count-tip {
    @apply text-xs text-gray-400 mt-1;
  }

  .preview-content {
    @apply flex justify-center items-center;

    .preview-image {
      @apply max-w-full max-h-96 rounded-md shadow-lg object-contain;
    }
  }
}

:deep(.ant-upload-select-picture-card) {
  @apply border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors;
}

:deep(.ant-upload-list-picture-card) {
  .ant-upload-list-item {
    @apply border border-gray-200 rounded-md;
  }
}

:deep(.ant-upload-list-picture-card .ant-upload-list-item-thumbnail) {
  @apply object-cover;
}
</style>
