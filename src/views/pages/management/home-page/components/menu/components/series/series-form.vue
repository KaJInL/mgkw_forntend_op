<script setup lang="ts">
import {ref, defineProps, defineEmits, watch} from "vue";
import {Form as AForm, Input as AInput, Upload as AUpload, message} from "ant-design-vue";
import {UploadOutlined} from '@ant-design/icons-vue';
import SeriesSelector from "@/components/common/series-selector.vue";
import {IHomePageSeriesItem, IHomePageSeriesTranslation} from "@/common/apis/base/interface";
import {ISeriesItem} from "@/common/apis/management/managementProductApi";
import ImageUpload from "@/components/common/image-upload.vue";
import UniversalLanguageEditor from "@/components/common/universal-language-editor.vue";
import type {UploadProps, UploadFile} from 'ant-design-vue';
import featureApi from "@/common/apis/featureApi";

const props = defineProps<{
  modelValue: IHomePageSeriesItem;
}>()

const emit = defineEmits<{
  (e: "update:model", value: IHomePageSeriesItem): void;
  (e: "bind-series-selected", series: ISeriesItem): void;
  (e: "cancel"): void;
  (e: "confirm", series: IHomePageSeriesItem): void;
}>()


const formRef = ref<InstanceType<typeof AForm>>();

const rules: Record<string, any> = {
  name: [
    {required: true, message: "系列名称不能为空", trigger: "blur"},
    {min: 2, max: 50, message: "名称长度必须在 2-50 个字符", trigger: "blur"},
  ],
  imgUrl: [{type: "url", message: "请输入有效的 URL", trigger: "blur"}],
  videoUrl: [{required: true, message: "请上传视频文件", trigger: "change"}],
  description: [{max: 200, message: "描述不能超过 200 个字符", trigger: "blur"}],
};

const onSeriesSelected = (series: ISeriesItem) => {
  emit("bind-series-selected", series);
};


const onCancel = () => {
  emit("cancel");
};

const onConfirm = async () => {
  try {
    // @ts-ignore
    await formRef.value?.validate();
    emit("confirm", props.modelValue);
  } catch {
    // 校验未通过
  }
};

const imgUrls = ref<string[]>(props.modelValue.imgUrl ? [props.modelValue.imgUrl] : [])

// 监听 props.model.imgUrl 变化，保持同步
watch(
    () => props.modelValue.imgUrl,
    (newVal: string | undefined) => {
      imgUrls.value = newVal ? [newVal] : []
    }
)

const onImgChange = (val: string[]) => {
  imgUrls.value = val
  props.modelValue.imgUrl = val[0] || '' // 同步到父级
}

// 视频上传相关
const videoFileList = ref<UploadFile[]>([])
const videoUploading = ref(false)

// 初始化视频文件列表
if (props.modelValue.videoUrl) {
  videoFileList.value = [{
    uid: '-1',
    name: '当前视频',
    status: 'done',
    url: props.modelValue.videoUrl,
  }]
}

// 视频上传处理函数
const handleVideoUpload: UploadProps['customRequest'] = async (options: any) => {
  const {file, onProgress, onSuccess, onError} = options

  videoUploading.value = true

  // 模拟上传进度开始
  onProgress?.({percent: 10})

  // 使用 featureApi 上传文件
  const res = await featureApi.uploadFile(file as File)
  if (res.isSuccess) {
    const videoUrl = res.data.url

    // 更新模型值
    props.modelValue.videoUrl = videoUrl

    onProgress?.({percent: 100})
    onSuccess?.(videoUrl)
    message.success('视频上传成功')
    return
  }


  message.error('视频上传失败')
  videoUploading.value = false
}

// 视频上传前的校验
const beforeVideoUpload = (file: File) => {
  const isVideo = file.type.startsWith('video/')
  if (!isVideo) {
    message.error('只能上传视频文件!')
    return false
  }

  const isLt50M = file.size / 1024 / 1024 < 50
  if (!isLt50M) {
    message.error('视频文件大小不能超过 50MB!')
    return false
  }

  return true
}

// 视频文件列表变化处理
const handleVideoChange: UploadProps['onChange'] = (info: any) => {
  videoFileList.value = info.fileList

  // 如果没有文件，清空视频URL
  if (info.fileList.length === 0) {
    props.modelValue.videoUrl = ''
  }
}

// 多语言翻译处理
const translationFields = [
  { key: 'name', label: '系列名称', type: 'input' as const, required: true, maxLength: 50 },
  { key: 'description', label: '描述', type: 'textarea' as const, maxLength: 200 }
]

// 初始化翻译数据
const initTranslations = () => {
  if (!props.modelValue.translations) {
    props.modelValue.translations = {}
  }
}

// 处理翻译数据格式转换
const formatTranslationsForEditor = () => {
  if (!props.modelValue.translations || Object.keys(props.modelValue.translations).length === 0) {
    return []
  }
  
  // 将 Record<string, IHomePageSeriesTranslation> 转换为编辑器需要的格式
  return Object.entries(props.modelValue.translations).map(([languageCode, translation]) => {
    let a =  {
      languageCode,
      name: translation.name,
      description: translation.description
    }
    console.log(a)
    return a 
  })
}

const translationsForEditor = ref(formatTranslationsForEditor())

// 监听props变化，更新编辑器数据
watch(() => props.modelValue.translations, () => {
  translationsForEditor.value = formatTranslationsForEditor()
}, { deep: true })

// 处理翻译更新
const onTranslationsUpdate = (newTranslations: any[]) => {
  // 将编辑器格式转换回 Record<string, IHomePageSeriesTranslation> 格式
  const translationsRecord: Record<string, IHomePageSeriesTranslation> = {}
  newTranslations.forEach(translation => {
    const { languageCode, ...translationData } = translation
    translationsRecord[languageCode] = translationData as IHomePageSeriesTranslation
  })
  props.modelValue.translations = translationsRecord
  translationsForEditor.value = newTranslations
}

// 初始化
initTranslations()
</script>

<template>
  <a-form
      layout="vertical"
      :model="props.modelValue"
      ref="formRef"
      :rules="rules"
  >
    <a-form-item label="系列绑定" name="seriesId">
      <SeriesSelector
          :value="props.modelValue.seriesId"
          @change="onSeriesSelected"
      />
    </a-form-item>

    <a-form-item label="系列名称" name="name">
      <a-input v-model:value="props.modelValue.name" placeholder="请输入系列名称"/>
    </a-form-item>

    <a-form-item label="图片 URL" name="imgUrl">
      <ImageUpload
          v-model="imgUrls"
          :maxCount="1"
          @update:modelValue="onImgChange"
      />
    </a-form-item>

    <a-form-item label="视频上传" name="videoUrl">
      <a-upload
          v-model:file-list="videoFileList"
          :custom-request="handleVideoUpload"
          :before-upload="beforeVideoUpload"
          @change="handleVideoChange"
          :max-count="1"
          accept="video/*"
          :loading="videoUploading"
      >
        <a-button :loading="videoUploading">
          <upload-outlined/>
          {{ videoUploading ? '上传中...' : '选择视频文件' }}
        </a-button>
      </a-upload>

      <!-- 视频预览 -->
      <div v-if="props.modelValue.videoUrl" class="mt-3">
        <div class="text-sm text-gray-600 mb-2">视频预览：</div>
        <video
            :src="props.modelValue.videoUrl"
            controls
            preload="metadata"
            class="w-full max-w-2xl h-64 border border-gray-300 rounded"
        >
          您的浏览器不支持视频播放。
        </video>
      </div>
    </a-form-item>

    <a-form-item label="描述" name="description">
      <a-textarea
          v-model:value="props.modelValue.description"
          :rows="4"
          placeholder="请输入系列描述"
      />
    </a-form-item>

    <a-divider/>

    <a-form-item label="多语言翻译">
      <UniversalLanguageEditor
          v-model="translationsForEditor"
          :fields="translationFields"
          title="系列翻译"
          class="w-full"
          @update:model-value="onTranslationsUpdate"
      />
    </a-form-item>

    <div class="flex justify-end gap-3 mt-4">
      <a-button @click="onCancel">取消</a-button>
      <a-button type="primary" @click="onConfirm">确认</a-button>
    </div>
  </a-form>
</template>
