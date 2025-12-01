<template>
  <div class="p-4 max-w-5xl mx-auto">
    <h2 class="text-2xl font-bold ">{{ t('color.title') }}</h2>
    <h3 class="mt-6 text-gray-400 text-sm font-light">{{ t('color.copyright') }}</h3>

    <!-- 标签切换 -->
    <div class="flex space-x-4 mb-6 mt-6">
      <button
          v-for="(theme, index) in themes"
          :key="index"
          @click="activeIndex = index"
          :class="[
          'px-4 py-2 rounded-full text-sm font-medium transition',
          activeIndex === index
            ? 'bg-black text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        ]"
      >
        {{ theme.name }}
      </button>
    </div>

    <!-- 色卡展示 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 ">
      <div
          v-for="(color, index) in themes[activeIndex].colors"
          :key="index"
          class="border rounded-xl p-4 cursor-pointer hover:shadow-lg transition group"
          @click="copyToClipboard(color.hex)"
      >
        <div
            class="w-20 h-20 mx-auto rounded border"
            :style="{ backgroundColor: color.hex }"
        ></div>
        <div class="mt-3 text-center">
          <div class="font-semibold text-base">{{ color.name }}</div>
          <div class="text-sm text-gray-500">{{ color.hex }}</div>
          <div class="text-xs text-gray-600 mt-1">{{ color.usage }}</div>
          <div
              v-if="copiedColor === color.hex"
              class="text-green-500 text-sm mt-1 animate-fade-in-out"
          >
            {{ t('color.copySuccess') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {ref} from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const copiedColor = ref<string | null>(null)
const activeIndex = ref(0)

const themes = [
  {
    name: '冷色东方 · 雾蓝山影',
    colors: [
      // 🌫 背景结构
      {name: '页面背景', hex: '#F5F7F9', usage: '整体背景，低冷灰蓝调，宁静高级'},
      {name: '卡片背景', hex: '#FFFFFF', usage: '内容区卡片、弹窗背景'},
      {name: '浮层背景', hex: '#FDFDFD', usage: '浮层、悬浮菜单、输入框背景'},

      // 🖋 文字系统
      {name: '主文字色', hex: '#2C3E50', usage: '正文主文字，沉稳蓝灰，阅读舒适'},
      {name: '次文字色', hex: '#5E6C76', usage: '副标题、副文案、描述文字'},
      {name: '提示文字', hex: '#9DAAB3', usage: '辅助信息、小标签、说明'},
      {name: '禁用文字', hex: '#C4CDD4', usage: '禁用状态文本、占位提示'},

      // 🧱 边框 / 分割线
      {name: '主边框色', hex: '#D6DCE0', usage: '输入框边框、表单边界、hover 边框'},
      {name: '次边框色', hex: '#E7EBEE', usage: '弱分割、卡片间隔线'},

      // 🧊 主冷色调（东方蓝系）
      {name: '主色 · 靛蓝灰', hex: '#4B6474', usage: '主按钮、链接、图标主色'},
      {name: '主色 hover', hex: '#3D5362', usage: '按钮悬浮、icon 高亮状态'},
      {name: '强调色 · 山岚青', hex: '#6C8A94', usage: '标题、激活状态、导航强调'},

      // 🔘 按钮状态
      {name: '按钮背景', hex: '#4B6474', usage: '主操作按钮背景，冷静克制'},
      {name: '按钮文字', hex: '#FFFFFF', usage: '按钮中文字，保持良好对比'},

      // 🎯 状态提示色（保留柔和东方调）
      {name: '成功色', hex: '#80AFA4', usage: '成功状态提示、绿色按钮'},
      {name: '警告色', hex: '#D6A864', usage: '提醒、警告提示背景'},
      {name: '错误色', hex: '#C86C64', usage: '错误文字、icon 边框提示'},
    ]
  },
  {
    name: '灰白东方',
    colors: [
      // 🧱 背景结构
      {name: '页面背景', hex: '#F8F8F8', usage: '整体背景，淡雅柔和，玉石般光感'},
      {name: '卡片背景', hex: '#FFFFFF', usage: '卡片、弹窗等内容模块'},
      {name: '浮层背景', hex: '#FCFCFA', usage: '悬浮菜单、输入框背景'},

      // 📑 文字系统
      {name: '主文字色', hex: '#333333', usage: '正文主文字，适合深灰白背景阅读'},
      {name: '次文字色', hex: '#666666', usage: '副标题、次要说明'},
      {name: '提示文字', hex: '#999999', usage: '标签、小字、时间、描述说明'},
      {name: '禁用文字', hex: '#B2B2B0', usage: '按钮禁用、灰色提示信息'},

      // 🔲 边框 / 分隔线
      {name: '主边框色', hex: '#CFCFC4', usage: '输入框边框、分隔线、卡片边界'},
      {name: '次边框色', hex: '#E6E6E1', usage: '弱分割线、hover 高亮边框'},

      // 🎯 主色调（东方松绿系）
      {name: '主色 · 松绿', hex: '#70906C', usage: '按钮、链接、icon 主色调，安静内敛'},
      {name: '主色 hover', hex: '#5F7C5C', usage: '鼠标悬停按钮/高亮状态'},
      {name: '强调色 · 墨绿', hex: '#2F4F4F', usage: '标题、强调性文字、选中边框'},

      // 🧷 按钮状态
      {name: '按钮背景', hex: '#70906C', usage: '主操作按钮背景'},
      {name: '按钮文字', hex: '#FFFFFF', usage: '按钮中文字，保持明暗对比'},

      // 🔘 状态提示色
      {name: '成功色', hex: '#77AA88', usage: '成功提示、状态标签'},
      {name: '警告色', hex: '#D6A864', usage: '提示气泡、警告边框'},
      {name: '错误色', hex: '#C86C64', usage: '错误边框、提示红字'},
    ]
  },
  {
    name: '玉影云霞',
    colors: [
// 🧱 结构 & 背景
      {name: '页面背景', hex: '#FAFAF7', usage: '整体背景，淡雅柔和，玉石般光感'},
      {name: '区域背景', hex: '#F7D3D0', usage: '卡片、弹窗等内容模块背景'},
      {name: '浮层背景', hex: '#FFFFFF', usage: 'Popover、菜单等悬浮背景'},

      // 📑 文字系统
      {name: '主文字色', hex: '#4F5A59', usage: '正文、主要内容文字'},
      {name: '次文字色', hex: '#8A8F8C', usage: '标签、副标题、小字'},
      {name: '禁用文字色', hex: '#B2B2B0', usage: '禁用状态、不可点击项'},

      // 🔲 边框与分隔线
      {name: '主边框色', hex: '#CFCFC4', usage: '表单输入、卡片边框、基础边界'},
      {name: '次边框色', hex: '#E6E6E1', usage: '表格分隔线、页面弱分割'},

      // 🎯 状态颜色
      {name: '高亮强调色', hex: '#8C5753', usage: '价格、icon、标签、状态点'},
      {name: '成功绿', hex: '#7FAE8D', usage: '成功状态、提示 icon、按钮'},
      {name: '警告黄', hex: '#D6A864', usage: '警告、提示气泡背景'},
      {name: '错误红', hex: '#C86C64', usage: '错误信息、警示 icon、按钮边框'},

      // 🧷 按钮 & 操作状态
      {name: '主按钮背景', hex: '#50788C', usage: '主操作按钮背景'},
      {name: '按钮 Hover', hex: '#688488', usage: '鼠标悬浮状态按钮色'},
      {name: '按钮文字色', hex: '#FFFFFF', usage: '按钮文本色，通常为白'},

      // 🔘 激活 / 选中状态
      {name: '选中边框色', hex: '#6D8B88', usage: 'Checkbox / 选中状态高亮边框'},
    ],
  },

  {
    name: '晨光雅韵',
    colors: [
      {name: '页面背景', hex: '#F8F5EC', usage: '整体背景，营造洁净留白感'},
      {name: '卡片背景', hex: '#F9E0D9', usage: '卡片、弹窗、区块背景'},
      {name: '主文字色', hex: '#4A4A4A', usage: '正文文字主色，舒适阅读'},
      {name: '次文字色', hex: '#7C7C7C', usage: '说明、副文案、小字'},
      {name: '标题色', hex: '#4A6A7A', usage: '主标题、强调性文字'},
      {name: '按钮背景', hex: '#D6A864', usage: '主按钮背景色，东方金属质感'},
      {name: '按钮文字', hex: '#FFFFFF', usage: '按钮中文字，确保对比度'},
      {name: '边框色', hex: '#E0DED9', usage: '卡片边框、表单分隔线'},
      {name: '高亮点缀', hex: '#A87C4F', usage: 'icon、hover、强调小元素'},
      {name: '链接/hover', hex: '#6C8A94', usage: '文字 hover、链接颜色'},
    ],
  },
  {
    name: '落日檀香',
    colors: [
      {name: '页面背景', hex: '#FDF8F0', usage: '米白背景，温暖有亲和力'},
      {name: '卡片背景', hex: '#EBC8B2', usage: '浅赭色卡片背景'},
      {name: '主文字色', hex: '#5A453A', usage: '主内容文字，温润深棕'},
      {name: '次文字色', hex: '#947A6D', usage: '副文本，典雅气质'},
      {name: '标题色', hex: '#A97155', usage: '主标题文字，沉稳中带红棕'},
      {name: '按钮背景', hex: '#E7A49A', usage: '次主色按钮，温和柔和'},
      {name: '按钮文字', hex: '#FFFFFF', usage: '按钮内文字，保持对比'},
      {name: '边框色', hex: '#EAD8CA', usage: '区域分割、表单边框'},
      {name: '高亮点缀', hex: '#C67D63', usage: '图标、高亮、强调文字'},
      {name: '链接/hover', hex: '#A56450', usage: 'hover时的文字或边框色'},
    ],
  },
]


function copyToClipboard(hex: string) {
  navigator.clipboard.writeText(hex).then(() => {
    copiedColor.value = hex
    setTimeout(() => {
      copiedColor.value = null
    }, 1200)
  })
}
</script>

<style scoped>
@keyframes fade-in-out {
  0% {
    opacity: 0;
    transform: translateY(5px);
  }
  20% {
    opacity: 1;
    transform: translateY(0);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-5px);
  }
}

.animate-fade-in-out {
  animation: fade-in-out 1.2s ease-in-out;
}
</style>
