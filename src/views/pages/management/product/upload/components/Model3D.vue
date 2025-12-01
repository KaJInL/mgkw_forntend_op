<script setup lang="ts">
defineOptions({
  name: 'Model3D'
})

import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { UploadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons-vue'
import Model3DViewer from '@/components/Model3DViewer.vue'
import featureApi from '@/common/apis/featureApi'

interface Props {
  modelValue?: string
  disabled?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  disabled: false
})

const emit = defineEmits<Emits>()

// 状态管理
const uploading = ref(false)

// 3D查看器引用
const viewerRef = ref<InstanceType<typeof Model3DViewer>>()

// 文件上传处理
const customRequest = async (options: any) => {
  const { file, onSuccess, onError, onProgress } = options

  try {
    uploading.value = true
    onProgress({ percent: 50 })

    const response = await featureApi.uploadFile(file)

    if (response.isSuccess) {
      const url = response.data.url
      emit('update:modelValue', url)
      onSuccess(url, file)
      message.success('3D 模型上传成功')
    } else {
      onError(new Error('上传失败'))
      message.error('3D 模型上传失败')
    }
  } catch (error) {
    onError(error)
    message.error('3D 模型上传失败')
  } finally {
    uploading.value = false
  }
}

// 删除模型
const handleDelete = () => {
  emit('update:modelValue', '')
  message.success('3D 模型已删除')
}


// 3D查看器事件处理
const handleLoadSuccess = () => {
  console.log('3D模型加载成功')
}

const handleLoadError = (error: string) => {
  console.error('3D模型加载失败:', error)
  message.error(`3D模型加载失败: ${error}`)
}
</script>

<template>
  <div class="model-3d-manager">
    <!-- 上传区域 -->
    <div class="space-y-4">
      <div class="flex items-center gap-4">
        <a-upload
          v-if="!disabled"
          :custom-request="customRequest"
          :show-upload-list="false"
          accept=".gltf,.glb,.obj,.fbx"
          :max-count="1"
        >
          <a-button :loading="uploading" size="large" class="flex items-center gap-2">
            <UploadOutlined />
            {{ modelValue ? '更换' : '上传' }}3D模型
          </a-button>
        </a-upload>

        <div class="text-sm text-gray-500">
          支持格式：GLTF (.gltf, .glb), OBJ (.obj), FBX (.fbx)
        </div>
      </div>

      <!-- 模型信息显示 -->
      <div v-if="modelValue" class="bg-gray-50 p-4 rounded-lg">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
              </svg>
            </div>
            <div>
              <div class="font-medium text-gray-900">3D 模型文件</div>
              <div class="text-sm text-gray-500">{{ modelValue.split('/').pop() }}</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <a-button v-if="!disabled" type="text" danger @click="handleDelete">
              <DeleteOutlined />
            </a-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <div class="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
          </svg>
        </div>
        <div class="text-gray-500">暂未上传 3D 模型</div>
        <div class="text-sm text-gray-400 mt-1">支持 GLTF、OBJ、FBX 格式</div>
      </div>
    </div>

    <!-- 3D 模型预览区域 -->
    <div v-if="modelValue" class="mt-6">
      <div class="bg-white border rounded-lg p-4">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-sm font-medium text-gray-900">3D 模型预览</h4>
          <div class="text-xs text-gray-500">鼠标左键旋转 • 滚轮缩放 • 右键平移</div>
        </div>
        
        <!-- 3D 查看器 -->
        <div class="bg-gray-50 rounded-lg overflow-hidden">
          <Model3DViewer
            ref="viewerRef"
            :model-url="modelValue"
            :width="600"
            :height="400"
            :auto-rotate="false"
            :show-controls="true"
            :default-view="'diagonal'"
            background-color="#f8fafc"
            @load-success="handleLoadSuccess"
            @load-error="handleLoadError"
            class="w-full"
          />
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped lang="scss">
.model-3d-manager {
  .ant-upload {
    display: inline-block;
  }
}
</style>