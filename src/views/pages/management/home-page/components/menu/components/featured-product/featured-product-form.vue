<script setup lang="ts">
import {ref, defineProps, defineEmits, watch} from "vue";
import {Form as AForm, Input as AInput, Upload as AUpload, message} from "ant-design-vue";
import {UploadOutlined} from '@ant-design/icons-vue';
import {IHomePageFeaturedProductItem, IHomePageFeaturedProductTranslation} from "@/common/apis/base/interface";
import {IProductListItem} from "@/common/apis/management/managementProductApi";
import ImageUpload from "@/components/common/image-upload.vue";
import ProductSelector from "@/components/product-selector.vue";
import UniversalLanguageEditor from "@/components/common/universal-language-editor.vue";
import featureApi from "@/common/apis/featureApi";
import type {UploadFile, UploadProps} from 'ant-design-vue';

const props = defineProps<{
  modelValue: IHomePageFeaturedProductItem;
}>()

const emit = defineEmits<{
  (e: "update:model", value: IHomePageFeaturedProductItem): void;
  (e: "bind-product-selected", product: IProductListItem): void;
  (e: "cancel"): void;
  (e: "confirm", featuredProduct: IHomePageFeaturedProductItem): void;
}>()

const formRef = ref<InstanceType<typeof AForm>>();

const rules: Record<string, any> = {
  title: [
    {required: true, message: "标题不能为空", trigger: "blur"},
    {min: 2, max: 50, message: "标题长度必须在 2-50 个字符", trigger: "blur"},
  ],
  subTitle: [
    {min: 2, max: 100, message: "副标题长度必须在 2-100 个字符", trigger: "blur"},
  ],
  desktopBg: [
    {required: true, message: "桌面端背景视频不能为空", trigger: "change"}
  ],
  mobileBg: [
    {required: true, message: "移动端背景视频不能为空", trigger: "change"}
  ],
  productId: [
    {required: true, message: "请选择绑定产品", trigger: "change"}
  ],
  description: [{max: 200, message: "描述不能超过 200 个字符", trigger: "blur"}],
};

const onProductSelected = (product: IProductListItem | number | null) => {
  if (product && typeof product === 'object') {
    emit("bind-product-selected", product);
    props.modelValue.productId = product.id;
  } else if (typeof product === 'number') {
    props.modelValue.productId = product;
  }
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

// 桌面端背景视频处理
const desktopBgFileList = ref<UploadFile[]>(
    props.modelValue.desktopBg ? [{
      uid: '-1',
      name: 'desktop-video.mp4',
      status: 'done',
      url: props.modelValue.desktopBg,
    }] : []
)

const desktopBgUploading = ref(false)

const handleDesktopBgUpload: UploadProps['customRequest'] = async (options: any) => {
  const {file, onSuccess, onError} = options
  try {
    desktopBgUploading.value = true
    const response = await featureApi.uploadFile(file as File)
    const videoUrl = response.data.url
    props.modelValue.desktopBg = videoUrl
    desktopBgFileList.value = [{
      uid: (file as any).uid,
      name: (file as any).name,
      status: 'done',
      url: videoUrl,
    }]
    onSuccess?.(response)
    message.success('桌面端背景视频上传成功')
  } catch (error) {
    onError?.(error as Error)
    message.error('桌面端背景视频上传失败')
  } finally {
    desktopBgUploading.value = false
  }
}

const handleDesktopBgRemove = () => {
  props.modelValue.desktopBg = ''
  desktopBgFileList.value = []
}

// 移动端背景视频处理
const mobileBgFileList = ref<UploadFile[]>(
    props.modelValue.mobileBg ? [{
      uid: '-2',
      name: 'mobile-video.mp4',
      status: 'done',
      url: props.modelValue.mobileBg,
    }] : []
)

const mobileBgUploading = ref(false)

const handleMobileBgUpload: UploadProps['customRequest'] = async (options: any) => {
  const {file, onSuccess, onError} = options
  try {
    mobileBgUploading.value = true
    const response = await featureApi.uploadFile(file as File)
    const videoUrl = response.data.url
    props.modelValue.mobileBg = videoUrl
    mobileBgFileList.value = [{
      uid: (file as any).uid,
      name: (file as any).name,
      status: 'done',
      url: videoUrl,
    }]
    onSuccess?.(response)
    message.success('移动端背景视频上传成功')
  } catch (error) {
    onError?.(error as Error)
    message.error('移动端背景视频上传失败')
  } finally {
    mobileBgUploading.value = false
  }
}

const handleMobileBgRemove = () => {
  props.modelValue.mobileBg = ''
  mobileBgFileList.value = []
}

// 产品图片处理
const imgUrls = ref<string[]>(props.modelValue.img ? [props.modelValue.img] : [])

watch(
    () => props.modelValue.img,
    (newVal: string | undefined) => {
      imgUrls.value = newVal ? [newVal] : []
    }
)

const onImgChange = (val: string[]) => {
  imgUrls.value = val
  props.modelValue.img = val[0] || ''
}

// 多语言翻译处理
const translationFields = [
  { key: 'title', label: '标题', type: 'input' as const, required: true, maxLength: 50 },
  { key: 'subTitle', label: '副标题', type: 'input' as const, maxLength: 100 },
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
  
  // 将 Record<string, IHomePageFeaturedProductTranslation> 转换为编辑器需要的格式
  return Object.entries(props.modelValue.translations).map(([languageCode, translation]) => {
    return {
      languageCode,
      title: translation.title,
      subTitle: translation.subTitle,
      description: translation.description
    }
  })
}

const translationsForEditor = ref(formatTranslationsForEditor())

// 监听props变化，更新编辑器数据
watch(() => props.modelValue.translations, () => {
  translationsForEditor.value = formatTranslationsForEditor()
}, { deep: true })

// 处理翻译更新
const onTranslationsUpdate = (newTranslations: any[]) => {
  // 将编辑器格式转换回 Record<string, IHomePageFeaturedProductTranslation> 格式
  const translationsRecord: Record<string, IHomePageFeaturedProductTranslation> = {}
  newTranslations.forEach(translation => {
    const { languageCode, ...translationData } = translation
    translationsRecord[languageCode] = translationData as IHomePageFeaturedProductTranslation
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
    <a-form-item label="产品绑定" name="productId">
      <ProductSelector
          :value="props.modelValue.productId"
          output-mode="id"
          @change="onProductSelected"
      />
    </a-form-item>

    <a-form-item label="标题" name="title">
      <a-input v-model:value="props.modelValue.title" placeholder="请输入标题"/>
    </a-form-item>

    <a-form-item label="副标题" name="subTitle">
      <a-input v-model:value="props.modelValue.subTitle" placeholder="请输入副标题"/>
    </a-form-item>


    <a-form-item label="描述" name="description">
      <a-textarea
          v-model:value="props.modelValue.description"
          :rows="4"
          placeholder="请输入产品描述"
      />
    </a-form-item>

    <a-divider/>

    <a-form-item label="桌面端背景视频" name="desktopBg">
      <a-upload
          v-model:file-list="desktopBgFileList"
          :custom-request="handleDesktopBgUpload"
          :max-count="1"
          accept="video/*"
          :loading="desktopBgUploading"
          @remove="handleDesktopBgRemove"
      >
        <a-button v-if="!desktopBgFileList.length" :loading="desktopBgUploading">
          <UploadOutlined/>
          上传桌面端背景视频
        </a-button>
      </a-upload>
      <!-- 视频预览 -->
      <div v-if="props.modelValue.desktopBg" class="mt-2">
        <video
            :src="props.modelValue.desktopBg"
            controls
            class="w-full max-w-lg h-48 object-cover rounded"
        >
          您的浏览器不支持视频标签。
        </video>
      </div>
    </a-form-item>

    <a-form-item label="移动端背景视频" name="mobileBg">
      <a-upload
          v-model:file-list="mobileBgFileList"
          :custom-request="handleMobileBgUpload"
          :max-count="1"
          accept="video/*"
          :loading="mobileBgUploading"
          @remove="handleMobileBgRemove"
      >
        <a-button v-if="!mobileBgFileList.length" :loading="mobileBgUploading">
          <UploadOutlined/>
          上传移动端背景视频
        </a-button>
      </a-upload>
      <!-- 视频预览 -->
      <div v-if="props.modelValue.mobileBg" class="mt-2">
        <video
            :src="props.modelValue.mobileBg"
            controls
            class="w-full max-w-lg h-48 object-cover rounded"
        >
          您的浏览器不支持视频标签。
        </video>
      </div>
    </a-form-item>

    <a-form-item label="产品图片" name="img">
      <ImageUpload
          v-model="imgUrls"
          :maxCount="1"
          @update:modelValue="onImgChange"
      />
    </a-form-item>

    <a-divider/>

    <a-form-item label="多语言翻译">
      <UniversalLanguageEditor
          v-model="translationsForEditor"
          :fields="translationFields"
          title="推荐产品翻译"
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
