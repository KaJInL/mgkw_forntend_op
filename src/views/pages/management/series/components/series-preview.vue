<script setup lang="ts">
import {useManagementSeriesStore} from '@/store/managementSeriesStore'
import SeriesCard from '@/components/series-card.vue'
import {ref, reactive, watch, computed} from 'vue'
import {message} from 'ant-design-vue'
import featureApi from '@/common/apis/featureApi'
import SeriesSelector from '@/components/common/series-selector.vue'
import UniversalLanguageEditor from '@/components/common/universal-language-editor.vue'
import {UploadOutlined} from "@ant-design/icons-vue";
import managementProductApi, {
  ISeriesItem as BaseSeriesItem,
  ISeriesUploadReq,
  ProductSeriesTranslation
} from '@/common/apis/management/managementProductApi'

// 扩展 SeriesItem 接口支持图片数组
interface SeriesItem extends Omit<BaseSeriesItem, 'imgUrl'> {
  imgUrl: string | string[]
}

// 多语言翻译项接口
interface TranslationItem {
  languageCode: string
  name: string
  description: string
}

const store = useManagementSeriesStore()

// 表单数据
const formData = reactive<ISeriesUploadReq>({
  id: 0,
  name: '',
  parentId: 0,
  imgUrl: '', // 改为字符串数组支持多图片
  videoUrl: '',
  description: '',
  translations: {}
})

// 多语言翻译数据 - 用于编辑器
const translationsForEditor = ref<TranslationItem[]>([])

// 多语言字段配置
const translationFields = [
  {
    key: 'name',
    label: '系列名称',
    type: 'input' as const,
    required: true,
    maxLength: 100,
    placeholder: '请输入系列名称'
  },
  {
    key: 'description',
    label: '系列描述',
    type: 'textarea' as const,
    required: true,
    placeholder: '请输入系列描述'
  }
]

// 父级系列对象
const parentSeries = ref<SeriesItem>({
  id: 0,
  name: '',
  parentId: 0,
  topParentId: 0,
  imgUrl: [],
  videoUrl: '',
  description: '',
  children: []
})

const imgUrls = ref<string[]>([])

// 表单验证规则
const rules = {
  name: [{required: true, message: '请输入系列名称', trigger: 'blur'}],
  description: [{required: true, message: '请输入系列描述', trigger: 'blur'}],
  videoUrl: [{required: true, message: '请上传视频文件', trigger: 'change'}]
}

// 初始化翻译数据
const initTranslations = () => {
  if (!formData.translations) {
    formData.translations = {}
  }
}

// 处理翻译数据格式转换 - 将后端格式转换为编辑器格式
const formatTranslationsForEditor = () => {
  if (!formData.translations || Object.keys(formData.translations).length === 0) {
    return []
  }
  
  // 将 Record<string, ProductSeriesTranslation> 转换为编辑器需要的格式
  return Object.values(formData.translations).map((translation: ProductSeriesTranslation) => ({
    languageCode: translation.language,
    name: translation.name,
    description: translation.description || ''
  }))
}

// 将translations数组转换为对象格式
const convertTranslationsToObject = (translationsArray: TranslationItem[]): Record<string, ProductSeriesTranslation> => {
  const result: Record<string, ProductSeriesTranslation> = {}
  translationsArray.forEach(translation => {
    result[translation.languageCode] = {
      id: '', // 新增时为空，更新时由后端处理
      product_series_id: formData.id || 0,
      language: translation.languageCode,
      name: translation.name,
      description: translation.description
    }
  })
  return result
}

// 不再需要折叠面板的激活key


// 视频上传相关
const videoFile = ref<File | null>(null)
const videoPreviewUrl = ref('')

// 折叠面板状态
const activeKey = ref<string[]>(['series-info'])

// 监听formData.translations变化，更新编辑器数据
watch(() => formData.translations, () => {
  translationsForEditor.value = formatTranslationsForEditor()
}, { deep: true })

// 处理翻译更新
const onTranslationsUpdate = (newTranslations: TranslationItem[]) => {
  // 将编辑器格式转换回 Record<string, ProductSeriesTranslation> 格式
  const translationsRecord: Record<string, ProductSeriesTranslation> = {}
  newTranslations.forEach(translation => {
    translationsRecord[translation.languageCode] = {
      id: '', // 新增时为空，更新时由后端处理
      product_series_id: formData.id || 0,
      language: translation.languageCode,
      name: translation.name,
      description: translation.description
    }
  })
  formData.translations = translationsRecord
  translationsForEditor.value = newTranslations
}



// 监听选中系列变化，更新表单数据
watch(() => store.selectedSeries, async (newSeries: SeriesItem | null) => {
  if (newSeries) {
    Object.assign(formData, {
      id: newSeries.id,
      name: newSeries.name,
      parentId: newSeries.parentId,
      imgUrl: newSeries.imgUrl ? newSeries.imgUrl : '',
      videoUrl: newSeries.videoUrl || '',
      description: newSeries.description || '',
      translations: newSeries.translations || {}
    })

    // 更新多语言翻译数据
    translationsForEditor.value = formatTranslationsForEditor()

    if (newSeries.imgUrl) {
      imgUrls.value = [newSeries.imgUrl]
    }

    // 更新父级系列状态
    if (newSeries.parentId && newSeries.parentId > 0) {
      // 需要根据 parentId 找到对应的系列对象
      const findParentSeries = async (parentId: number) => {
        // 这里需要从系列列表中查找父级系列
        // 可以通过 store 或者 API 获取
        try {
          const res = await managementProductApi.getSeriesList()
          if (res.isSuccess) {
            const findInTree = (series: any[], id: number): any => {
              for (const item of series) {
                if (item.id === id) return item
                if (item.children) {
                  const found = findInTree(item.children, id)
                  if (found) return found
                }
              }
              return null
            }
            return findInTree(res.data.seriesTree, parentId)
          }
        } catch (error) {
          console.error('查找父级系列失败:', error)
        }
        return null
      }

      parentSeries.value = await findParentSeries(newSeries.parentId)
    }

    // 更新视频预览
    if (newSeries.videoUrl) {
      videoPreviewUrl.value = newSeries.videoUrl
    }
  }
}, {immediate: true})


// 处理视频文件选择
const handleVideoSelect = async (file: File) => {
  try {
    // 文件类型和大小验证
    const isVideo = file.type.startsWith('video/')
    const isLt100M = file.size / 1024 / 1024 < 100

    if (!isVideo) {
      message.error('只能上传视频文件!')
      return false
    }
    if (!isLt100M) {
      message.error('视频文件大小不能超过100MB!')
      return false
    }

    // 显示上传中状态
    message.loading('视频上传中...', 0)

    // 使用featureApi上传文件
    const response = await featureApi.uploadFile(file)

    if (response.isSuccess) {
      // 上传成功，更新表单数据
      formData.videoUrl = response.data.url.toString()
      videoPreviewUrl.value = response.data.url.toString()
      videoFile.value = file
      message.destroy()
      message.success('视频上传成功!')
    } else {
      message.destroy()
      message.error('视频上传失败!')
    }

    return false // 阻止自动上传
  } catch (error) {
    message.destroy()
    message.error('视频上传过程中发生错误!')
    console.error('视频上传失败:', error)
    return false
  }
}

// 处理表单提交
const handleSubmit = async () => {
  try {
    // 验证必填项
    if (!formData.name.trim() || !formData.description.trim()) {
      message.error('请填写系列名称和描述')
      return
    }

    // 验证视频是否已上传
    if (!formData.videoUrl.trim()) {
      message.error('请上传视频文件')
      return
    }

    if (imgUrls.value.length > 0) {
      formData.imgUrl = imgUrls.value[0]
    }

    // 更新多语言翻译数据
    formData.translations = convertTranslationsToObject(translationsForEditor.value)

    const success = await store.uploadSeries(formData)
    if (success) {
      const isNewSeries = formData.id === undefined // 新系列判断
      message.success(isNewSeries ? '系列创建成功' : '系列信息更新成功')

      // 如果是新系列，重新获取列表
      if (isNewSeries) {
        await store.fetchSeriesList()
      }
    } else {
      message.error('操作失败')
    }
  } catch (error) {
    message.error('操作过程中发生错误')
    console.error('操作失败:', error)
  }
}


// 重置表单
const handleReset = () => {
  if (store.selectedSeries) {
    Object.assign(formData, {
      id: store.selectedSeries.id,
      name: store.selectedSeries.name,
      parentId: store.selectedSeries.parentId,
      imgUrl: store.selectedSeries.imgUrl ? store.selectedSeries.imgUrl : '',
      videoUrl: store.selectedSeries.videoUrl || '',
      description: store.selectedSeries.description || '',
      translations: store.selectedSeries.translations || {}
    })

    // 重置多语言翻译数据
    translationsForEditor.value = formatTranslationsForEditor()

      if (store.selectedSeries.imgUrl) {
        imgUrls.value.push(store.selectedSeries.imgUrl)
      }

    if (store.selectedSeries.videoUrl) {
      videoPreviewUrl.value = store.selectedSeries.videoUrl
    }
  }
}

// 初始化
initTranslations()
</script>

<template>
  <div class="w-full">
    <div class="mb-4">
      <h3 class="text-lg font-medium">系列编辑</h3>
      <p class="text-gray-500 text-sm">选择左侧系列查看预览</p>
    </div>

    <div v-if="!store.selectedSeries" class="flex justify-center items-center h-64 text-gray-400">
      请选择一个系列进行预览
    </div>

    <div v-else class="space-y-4">
      <!-- 系列信息表单 -->
      <div class="bg-white rounded-lg border shadow-sm">
        <a-collapse v-model:activeKey="activeKey" :bordered="false">
          <a-collapse-panel key="series-info" header="系列信息">
            <a-form
                :model="formData"
                :rules="rules"
                layout="vertical"
                @finish="handleSubmit"
            >
              <div class="grid grid-cols-2 gap-4">
                <a-form-item label="系列名称" name="name">
                  <a-input
                      v-model:value="formData.name"
                      placeholder="请输入系列名称"
                      size="large"
                  />
                </a-form-item>

                <a-form-item label="父级系列" name="parentId">
                  <SeriesSelector
                      v-model:value="parentSeries"
                      title="选择父级系列"
                      placeholder="请选择父级系列"
                      @change="(series) => {
                      formData.parentId = series.parentId
                      parentSeries = series
                    }"
                  />
                </a-form-item>
              </div>

              <a-form-item label="系列图片" name="imgUrl">
                <ImageUpload
                    v-model="imgUrls"
                    :max-count="1"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    list-type="picture-card"
                    placeholder="支持 JPG、PNG、GIF、WEBP 格式，最多3张"
                    upload-text="上传图片"
                />
              </a-form-item>

              <a-form-item label="视频文件" name="videoUrl" required>
                <div class="space-y-3">
                  <a-upload
                      :before-upload="handleVideoSelect"
                      :show-upload-list="false"
                      accept="video/*"
                  >
                    <a-button size="large">
                      <UploadOutlined/>
                      选择视频文件
                    </a-button>
                  </a-upload>

                  <!-- 视频预览 -->
                  <div v-if="videoPreviewUrl" class="mt-2">
                    <div class="text-sm text-gray-600 mb-2">视频预览:</div>
                    <video
                        :src="videoPreviewUrl"
                        controls
                        class="w-full max-w-md rounded border"
                        style="max-height: 200px;"
                    >
                      您的浏览器不支持视频播放
                    </video>
                  </div>

                  <!-- 上传提示 -->
                  <div v-if="!videoPreviewUrl" class="text-sm text-gray-500">
                    * 视频文件为必填项，请上传视频文件
                  </div>
                </div>
              </a-form-item>

              <a-form-item label="系列描述" name="description">
                <a-textarea
                    v-model:value="formData.description"
                    placeholder="请输入系列描述"
                    :rows="4"
                    size="large"
                />
              </a-form-item>

              <!-- 多语言翻译 -->
              <a-form-item label="多语言翻译">
                <UniversalLanguageEditor
                  v-model="translationsForEditor"
                  :fields="translationFields"
                  title="系列多语言翻译"
                  class="w-full"
                  @update:model-value="onTranslationsUpdate"
                />
              </a-form-item>

              <div class="flex gap-3 mt-6">
                <a-button type="primary" html-type="submit" size="large">
                  {{ formData.id === undefined ? '创建系列' : '保存修改' }}
                </a-button>
                <a-button @click="handleReset" size="large">
                  重置
                </a-button>
              </div>
            </a-form>
          </a-collapse-panel>
        </a-collapse>
      </div>


      <!-- 系列卡片预览 -->
    </div>
  </div>
</template>

<style scoped lang="scss">
// 表单样式优化
:deep(.ant-form-item-label > label) {
  font-weight: 500;
  color: #374151;
}

:deep(.ant-input),
:deep(.ant-input-number),
:deep(.ant-textarea) {
  border-radius: 6px;

  &:focus,
  &:hover {
    border-color: #3b82f6;
  }
}

:deep(.ant-btn) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.ant-btn-primary) {
  background: #3b82f6;
  border-color: #3b82f6;

  &:hover {
    background: #2563eb;
    border-color: #2563eb;
  }
}

// Collapse 样式优化
:deep(.ant-collapse) {
  border: none;
  background: transparent;
}

:deep(.ant-collapse-item) {
  border: none;
  margin-bottom: 0;
}

:deep(.ant-collapse-header) {
  font-weight: 600;
  color: #374151;
  padding: 16px 20px;

  &:hover {
    background-color: #f9fafb;
  }
}

:deep(.ant-collapse-content) {
  border: none;
  background: transparent;
}

:deep(.ant-collapse-content-box) {
  padding: 0 20px 20px 20px;
}

// 预览卡片样式
.preview-section {
  border-top: 1px solid #e5e7eb;
  padding-top: 1.5rem;
}
</style>

