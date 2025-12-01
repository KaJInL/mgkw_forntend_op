import type { App } from 'vue'
import { createI18n } from 'vue-i18n'
import { messages } from '../../locales'

// 支持的语言列表
export const SUPPORT_LOCALES = ['zh-CN', 'en-US', 'fr-FR'] as const
export type SupportLocale = typeof SUPPORT_LOCALES[number]

// 默认语言
export const DEFAULT_LOCALE: SupportLocale = 'zh-CN'

// 创建i18n实例
const i18n = createI18n({
  legacy: false, // 使用Composition API模式
  locale: getDefaultLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages,
  globalInjection: true // 全局注入$t函数
})

/**
 * 获取默认语言
 * 优先级：localStorage > 浏览器语言 > 默认语言
 */
function getDefaultLocale(): SupportLocale {
  // 从localStorage获取保存的语言设置
  const savedLocale = localStorage.getItem('locale') as SupportLocale
  if (savedLocale && SUPPORT_LOCALES.includes(savedLocale)) {
    return savedLocale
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
export function setLocale(locale: SupportLocale) {
  if (SUPPORT_LOCALES.includes(locale)) {
    i18n.global.locale.value = locale
    localStorage.setItem('locale', locale)
    // 更新html lang属性
    document.documentElement.setAttribute('lang', locale)
  }
}

/**
 * 获取当前语言
 */
export function getLocale(): SupportLocale {
  return i18n.global.locale.value as SupportLocale
}

/**
 * Vue插件安装函数
 */
export function setup(app: App) {
  app.use(i18n)
  // 设置初始语言的html lang属性
  document.documentElement.setAttribute('lang', getLocale())
}

export default i18n
