<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, DeleteOutlined, GlobalOutlined } from '@ant-design/icons-vue'
import RichTextEditor from '@/components/common/rich-text-editor.vue'

interface LanguageConfig {
  code: string
  name: string
  flag: string
}

interface FieldConfig {
  key: string
  label: string
  type: 'input' | 'textarea' | 'richtext'
  required?: boolean
  maxLength?: number
  placeholder?: string
  rows?: number
}

interface TranslationItem {
  languageCode: string
  [key: string]: any
}

interface Props {
  modelValue: TranslationItem[]
  fields: FieldConfig[]
  disabled?: boolean
  title?: string
}

interface Emits {
  (e: 'update:modelValue', value: TranslationItem[]): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  title: '多语言'
})

const emit = defineEmits<Emits>()

// 支持的语言列表 - 基于系统 locales 配置
const supportedLanguages: LanguageConfig[] = [
  { code: 'en-US', name: 'English', flag: '🇺🇸' },
  { code: 'fr-FR', name: 'Français', flag: '🇫🇷' }
]

// 本地翻译数据
const translations = ref<TranslationItem[]>([])

// 初始化数据
watch(() => props.modelValue, (newValue) => {
  translations.value = [...newValue]
}, { immediate: true, deep: true })

// 已使用的语言
const usedLanguages = computed(() => {
  return new Set(translations.value.map(t => t.languageCode))
})

// 可选择的语言
const availableLanguages = computed(() => {
  return supportedLanguages.filter(lang => !usedLanguages.value.has(lang.code))
})

// 添加翻译
const addTranslation = () => {
  if (availableLanguages.value.length === 0) {
    message.warning('所有支持的语言都已添加')
    return
  }

  const newTranslation: TranslationItem = {
    languageCode: availableLanguages.value[0].code
  }

  // 初始化所有字段
  props.fields.forEach(field => {
    newTranslation[field.key] = ''
  })

  translations.value.push(newTranslation)
  emitUpdate()
}

// 删除翻译
const removeTranslation = (index: number) => {
  translations.value.splice(index, 1)
  emitUpdate()
}

// 更新翻译数据
const updateTranslation = (index: number, field: string, value: string) => {
  if (translations.value[index]) {
    translations.value[index][field] = value
    emitUpdate()
  }
}

// 语言变更处理
const handleLanguageChange = (index: number, newLanguage: string) => {
  // 检查是否已存在该语言
  const existingIndex = translations.value.findIndex((t, i) => i !== index && t.languageCode === newLanguage)
  if (existingIndex !== -1) {
    message.error('该语言已存在，每个语言只能有一个翻译')
    return
  }

  updateTranslation(index, 'languageCode', newLanguage)
}

// 发送更新事件
const emitUpdate = () => {
  emit('update:modelValue', [...translations.value])
}

// 获取语言显示信息
const getLanguageInfo = (code: string) => {
  return supportedLanguages.find(lang => lang.code === code) || { code, name: code, flag: '🌐' }
}

// 语言选择器搜索过滤函数
const filterLanguageOption = (input: string, option: any) => {
  const lang = getLanguageInfo(option.value)
  const searchText = input.toLowerCase()

  // 搜索语言名称、语言代码
  return (
    lang.name.toLowerCase().includes(searchText) ||
    lang.code.toLowerCase().includes(searchText)
  )
}

// 验证翻译数据
const validateTranslation = (translation: TranslationItem, field: FieldConfig) => {
  if (field.required) {
    return translation[field.key]?.trim() !== ''
  }
  return true
}

// 生成字段验证状态
const getFieldStatus = (translation: TranslationItem, field: FieldConfig) => {
  return validateTranslation(translation, field) ? '' : 'error'
}

// 生成字段错误信息
const getFieldError = (translation: TranslationItem, field: FieldConfig) => {
  if (!validateTranslation(translation, field)) {
    return `${field.label}不能为空`
  }
  return ''
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm w-full">
    <div class="flex mb-4">
  
      <a-button
        v-if="!disabled && availableLanguages.length > 0"
        class="flex-1 flex items-center gap-2 justify-center item-center"
        type="dashed"
        @click="addTranslation"
      >
        <PlusOutlined />
        添加翻译
      </a-button>
    </div>

    <!-- 翻译列表 -->
    <div v-if="translations.length === 0" class="text-center py-8 text-gray-500">
      <GlobalOutlined class="text-4xl mb-2 opacity-50" />
      <p>暂无翻译内容</p>
      <p class="text-sm">点击"添加翻译"按钮开始添加多语言内容</p>
    </div>

    <div v-else class="space-y-6">
      <div
        v-for="(translation, index) in translations"
        :key="`${translation.languageCode}-${index}`"
        class="border border-gray-200 rounded-lg p-4 relative"
      >
        <!-- 删除按钮 -->
        <a-button
          v-if="!disabled"
          danger
          size="small"
          @click="removeTranslation(index)"
          class="absolute top-2 right-2 flex items-center gap-1"
        >
          <DeleteOutlined />
        </a-button>

        <div class="grid grid-cols-1 gap-4 pr-16">
          <!-- 语言选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              语言 <span class="text-red-500">*</span>
            </label>
            <a-select
              :value="translation.languageCode"
              @change="(value: string) => handleLanguageChange(index, value)"
              :disabled="disabled"
              class="w-full"
              placeholder="选择或搜索语言"
              show-search
              :filter-option="filterLanguageOption"
              option-filter-prop="children"
            >
              <!-- 当前选中的语言 -->
              <a-select-option
                :value="translation.languageCode"
                :key="translation.languageCode"
              >
                <div class="flex items-center gap-2">
                  <span>{{ getLanguageInfo(translation.languageCode).flag }}</span>
                  <span>{{ getLanguageInfo(translation.languageCode).name }}</span>
                  <span class="text-gray-500 text-xs">({{ translation.languageCode }})</span>
                </div>
              </a-select-option>

              <!-- 可选择的其他语言 -->
              <a-select-option
                v-for="lang in availableLanguages"
                :key="lang.code"
                :value="lang.code"
              >
                <div class="flex items-center gap-2">
                  <span>{{ lang.flag }}</span>
                  <span>{{ lang.name }}</span>
                  <span class="text-gray-500 text-xs">({{ lang.code }})</span>
                </div>
              </a-select-option>
            </a-select>
          </div>

          <!-- 动态字段 -->
          <div v-for="field in fields" :key="field.key">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              {{ field.label }}
              <span v-if="field.required" class="text-red-500">*</span>
            </label>

            <!-- 富文本编辑器 -->
            <div v-if="field.type === 'richtext'" class="rich-text-editor-wrapper" >
              <RichTextEditor
                :model-value="translation[field.key] || ''"
                :placeholder="field.placeholder || `请输入${field.label}`"
                :height="'300px'"
                :disabled="disabled"
                :mode="'default'"
                @update:model-value="(value: string) => updateTranslation(index, field.key, value)"
              />
              <div class="text-xs text-gray-500 mt-2">
                支持富文本编辑，可插入图片、视频、表格等多媒体内容
              </div>
            </div>

            <!-- 文本域 -->
            <a-textarea
              v-else-if="field.type === 'textarea'"
              :value="translation[field.key]"
              @input="(e: Event) => updateTranslation(index, field.key, (e.target as HTMLTextAreaElement).value)"
              :disabled="disabled"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :rows="field.rows || 3"
              show-count
              :maxlength="field.maxLength"
              :status="getFieldStatus(translation, field)"
            />

            <!-- 输入框 -->
            <a-input
              v-else
              :value="translation[field.key]"
              @input="(e: Event) => updateTranslation(index, field.key, (e.target as HTMLInputElement).value)"
              :disabled="disabled"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :maxlength="field.maxLength"
              :status="getFieldStatus(translation, field)"
            />

            <!-- 错误信息 -->
            <div v-if="getFieldError(translation, field)" class="text-red-500 text-xs mt-1">
              {{ getFieldError(translation, field) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div v-if="translations.length > 0" class="mt-4 p-3 bg-blue-50 rounded-lg">
      <div class="flex items-start gap-2">
        <GlobalOutlined class="text-blue-500 mt-0.5" />
        <div class="text-sm text-blue-700">
          <p class="font-medium">翻译说明：</p>
          <ul class="mt-1 space-y-1 text-xs">
            <li>• 每种语言只能添加一个翻译版本</li>
            <li>• 标有 * 的字段为必填项</li>
            <li>• 翻译内容将在对应语言环境下显示给用户</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.ant-select {
  @apply w-full;
}

.ant-input, .ant-textarea {
  @apply transition-colors;
}

.ant-input:focus, .ant-textarea:focus {
  @apply border-blue-400 shadow-sm;
}
</style>
