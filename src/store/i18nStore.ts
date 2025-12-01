import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'

// 支持的语言列表
export const SUPPORT_LOCALES = ['zh-CN', 'en-US', 'fr-FR'] as const
export type SupportLocale = typeof SUPPORT_LOCALES[number]

// 默认语言
export const DEFAULT_LOCALE: SupportLocale = 'zh-CN'

// 语言配置
export const LOCALE_OPTIONS = [
  { value: 'zh-CN', label: '中文', flag: '🇨🇳' },
  { value: 'en-US', label: 'English', flag: '🇺🇸' },
  { value: 'fr-FR', label: 'Français', flag: '🇫🇷' }
] as const

export const useI18nStore = defineStore('i18n', () => {
  const { locale, t } = useI18n()
  
  // 当前语言
  const currentLocale = ref<SupportLocale>(getDefaultLocale())
  
  // 计算属性
  const currentLocaleOption = computed(() => 
    LOCALE_OPTIONS.find(option => option.value === currentLocale.value)
  )
  
  const isZhCN = computed(() => currentLocale.value === 'zh-CN')
  const isEnUS = computed(() => currentLocale.value === 'en-US')
  const isFrFR = computed(() => currentLocale.value === 'fr-FR')
  
  /**
   * 获取默认语言
   * 优先级：localStorage > 浏览器语言 > 默认语言
   */
  function getDefaultLocale(): SupportLocale {
    try {
      // 从localStorage获取保存的语言设置
      const savedLocale = localStorage.getItem('locale') as SupportLocale
      if (savedLocale && SUPPORT_LOCALES.includes(savedLocale)) {
        return savedLocale
      }
    } catch (error) {
      console.warn('Failed to get locale from localStorage:', error)
    }

    // 从浏览器语言获取
    const browserLocale = navigator.language
    if (browserLocale.startsWith('zh')) {
      return 'zh-CN'
    }
    if (browserLocale.startsWith('en')) {
      return 'en-US'
    }
    if (browserLocale.startsWith('fr')) {
      return 'fr-FR'
    }

    return DEFAULT_LOCALE
  }

  /**
   * 切换语言
   */
  function setLocale(newLocale: SupportLocale) {
    if (!SUPPORT_LOCALES.includes(newLocale)) {
      console.warn(`Unsupported locale: ${newLocale}`)
      return
    }

    currentLocale.value = newLocale
    locale.value = newLocale
    
    try {
      localStorage.setItem('locale', newLocale)
    } catch (error) {
      console.warn('Failed to save locale to localStorage:', error)
    }
    
    // 更新html lang属性
    document.documentElement.setAttribute('lang', newLocale)
    
    console.log(`Language switched to: ${newLocale}`)
  }

  /**
   * 获取当前语言
   */
  function getLocale(): SupportLocale {
    return currentLocale.value
  }

  /**
   * 切换到下一个语言
   */
  function toggleLocale() {
    const currentIndex = SUPPORT_LOCALES.indexOf(currentLocale.value)
    const nextIndex = (currentIndex + 1) % SUPPORT_LOCALES.length
    setLocale(SUPPORT_LOCALES[nextIndex])
  }

  /**
   * 翻译函数封装
   */
  function translate(key: string, params?: Record<string, any>): string {
    return t(key, params ?? {})
  }

  /**
   * 获取语言选项列表
   */
  function getLocaleOptions() {
    return LOCALE_OPTIONS
  }

  /**
   * 检查是否支持指定语言
   */
  function isSupportedLocale(locale: string): locale is SupportLocale {
    return SUPPORT_LOCALES.includes(locale as SupportLocale)
  }

  // 初始化
  function initialize() {
    const defaultLocale = getDefaultLocale()
    setLocale(defaultLocale)
  }

  // 监听语言变化，同步到i18n实例
  watch(currentLocale, (newLocale) => {
    locale.value = newLocale
  }, { immediate: true })

  return {
    // 状态
    currentLocale,
    
    // 计算属性
    currentLocaleOption,
    isZhCN,
    isEnUS,
    isFrFR,
    
    // 方法
    setLocale,
    getLocale,
    toggleLocale,
    translate,
    getLocaleOptions,
    isSupportedLocale,
    initialize,
    
    // 常量
    SUPPORT_LOCALES,
    DEFAULT_LOCALE,
    LOCALE_OPTIONS
  }
})

// 导出类型
export type I18nStore = ReturnType<typeof useI18nStore>
