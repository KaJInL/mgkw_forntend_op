<template>
  <div class="language-switcher">
    <!-- 统一使用下拉菜单 -->
    <div class="dropdown-container">
      <select 
        :value="currentLocale" 
        @change="handleLocaleChange"
        class="language-select appearance-none bg-transparent border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
        :aria-label="$t('nav.switchLanguage')"
      >
        <option 
          v-for="locale in supportedLocales" 
          :key="locale.code" 
          :value="locale.code"
        >
          {{ locale.flag }} {{ locale.name }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale as setI18nLocale, getLocale, type SupportLocale } from '@/plugin/i18n'
import { useRouter } from 'vue-router'

const { locale } = useI18n()
const router = useRouter()

// 当前语言
const currentLocale = computed(() => getLocale())

// 支持的语言列表
const supportedLocales = [
  {
    code: 'zh-CN' as SupportLocale,
    name: '中文',
    short: '中',
    flag: '🇨🇳'
  },
  {
    code: 'en-US' as SupportLocale,
    name: 'English',
    short: 'EN',
    flag: '🇺🇸'
  },
  {
    code: 'fr-FR' as SupportLocale,
    name: 'Français',
    short: 'FR',
    flag: '🇫🇷'
  }
]

// 切换语言
const setLocale = (newLocale: SupportLocale) => {
  if (newLocale !== currentLocale.value) {
    setI18nLocale(newLocale)
    // 切换语言后刷新页面
    router.go(0)
  }
}

// 处理下拉菜单变化
const handleLocaleChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  setLocale(target.value as SupportLocale)
}
</script>

<style scoped>
.language-switcher {
  @apply flex items-center;
}

.dropdown-container {
  @apply relative;
}

/* 下拉菜单样式 */
.language-select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
  min-width: 120px;
  transition: all 0.2s ease-in-out;
}

.language-select:focus {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%233b82f6' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  @apply border-blue-500 ring-1 ring-blue-500 ring-opacity-50;
}

.language-select:hover {
  @apply border-gray-400;
}

/* 选项样式 */
.language-select option {
  @apply py-2 px-3;
  font-size: 14px;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .language-select {
    @apply bg-gray-800 border-gray-600 text-white;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  }
  
  .language-select:focus {
    @apply border-blue-400;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2360a5fa' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  }

  .language-select:hover {
    @apply border-gray-500;
  }

  .language-select option {
    @apply bg-gray-800 text-white;
  }
}

/* 响应式设计 */
@media (max-width: 640px) {
  .language-select {
    min-width: 100px;
    font-size: 12px;
    padding: 0.375rem 2rem 0.375rem 0.5rem;
  }
}
</style>
