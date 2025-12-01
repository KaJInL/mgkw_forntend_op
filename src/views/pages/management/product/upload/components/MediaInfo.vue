<template>
  <div class="bg-white p-6 rounded-lg shadow-sm">
    <h3 class="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">媒体信息</h3>
    
    <div class="space-y-6">
      <a-form-item label="封面图片" required>
        <ImageUpload
          :model-value="coverImgUrl ? [coverImgUrl] : []"
          :max-count="1"
          :disabled="disabled"
          upload-text="上传封面"
          placeholder="封面图片将作为商品的主要展示图"
          @update:model-value="handleCoverChange"
        />
      </a-form-item>

      <a-form-item label="商品图集">
        <ImageUpload
          :model-value="imgUrls"
          :max-count="10"
          :disabled="disabled"
          upload-text="上传图集"
          placeholder="商品详情展示图，建议上传 3-10 张图片"
          @update:model-value="handleGalleryChange"
        />
      </a-form-item>

      <a-form-item label="商品视频">
        <div class="space-y-3">
          <a-upload
            v-if="!disabled"
            v-model:file-list="videoFileList"
            :custom-request="customRequest"
            @change="handleVideoChange"
            :show-upload-list="false"
            accept="video/*"
            :max-count="1"
          >
            <a-button :loading="uploading" size="large" class="flex items-center gap-2">
              <UploadOutlined/>
              {{ videoUrl ? '更换' : '上传' }}视频
            </a-button>
          </a-upload>

          <!-- 视频预览 -->
          <div v-if="videoUrl" class="mt-3">
            <div class="text-sm text-gray-600 mb-2">视频预览:</div>
            <div class="relative inline-block">
              <video
                :src="videoUrl"
                controls
                class="w-full max-w-md rounded border"
                style="max-height: 200px;"
              >
                您的浏览器不支持视频播放
              </video>
              <a-button
                v-if="!disabled"
                size="small"
                type="text"
                danger
                class="absolute -top-2 -right-2"
                @click="handleVideoDelete"
              >
                <DeleteOutlined/>
              </a-button>
            </div>
          </div>
        </div>
      </a-form-item>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'MediaInfo'
})

import { ref, shallowRef } from 'vue'
import { message } from 'ant-design-vue'
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { UploadFile, UploadChangeParam } from 'ant-design-vue'
import ImageUpload from '@/components/common/image-upload.vue'
import featureApi from '@/common/apis/featureApi'

interface Props {
  coverImgUrl: string
  imgUrls: string[]
  videoUrl: string | null
  disabled: boolean
}

interface Emits {
  (e: 'update:media', value: { coverImgUrl?: string; imgUrls?: string[]; videoUrl?: string }): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

// 状态管理
const uploading = ref(false)
const videoFileList = shallowRef<UploadFile[]>([])

// 封面图片变化处理
const handleCoverChange = (urls: string[]) => {
  emit('update:media', { coverImgUrl: urls.length > 0 ? urls[0] : '' })
}

// 图片库变化处理
const handleGalleryChange = (urls: string[]) => {
  emit('update:media', { imgUrls: urls })
}

// 自定义上传请求
const customRequest = async (options: any) => {
  const { file, onSuccess, onError, onProgress } = options

  try {
    uploading.value = true
    onProgress({ percent: 50 })

    const response = await featureApi.uploadFile(file)

    if (response.isSuccess) {
      onSuccess(response.data.url, file)
    } else {
      onError(new Error('上传失败'))
    }
  } catch (error) {
    console.error('文件上传失败:', error)
    onError(error)
  } finally {
    uploading.value = false
  }
}

// 视频上传处理
const handleVideoChange = (info: UploadChangeParam) => {
  const { fileList } = info
  videoFileList.value = fileList

  if (info.file.status === 'done') {
    if (info.file.response) {
      emit('update:media', { videoUrl: info.file.response })
      message.success('视频上传成功')
    }
  } else if (info.file.status === 'error') {
    message.error('视频上传失败')
  } else if (info.file.status === 'removed') {
    emit('update:media', { videoUrl: '' })
  }
}

// 删除视频
const handleVideoDelete = () => {
  emit('update:media', { videoUrl: '' })
  videoFileList.value = []
}
</script>

<style scoped lang="scss">
.ant-form-item {
  @apply mb-4;
}
</style>