<!--  统一的系列组件 - 支持普通模式和预览模式 -->
<script setup lang="ts">
import { useDeviceInfo } from "@/composition/useIsMobile";
import { IHomePageSeriesItem } from "@/common/apis/base/interface";
import { useWeixinVideoAutoplay } from "@/composition/useWeixinVideoAutoplay";

/**
 * 组件属性
 * @property modelValue - 系列数据数组
 * @property isPreview - 是否为预览模式，预览模式下禁用交互
 */
const props = withDefaults(defineProps<{ 
  modelValue: IHomePageSeriesItem[],
  isPreview?: boolean
}>(), {
  isPreview: false
})

const { isMobile } = useDeviceInfo();

// 组件事件定义
const emit = defineEmits<{
  seriesClick: [item: IHomePageSeriesItem]
}>()

/**
 * 系列卡片点击处理
 */
const handleSeriesClick = (item: IHomePageSeriesItem) => {
  if (props.isPreview) {
    return
  }
  emit('seriesClick', item)
}

// 微信视频自动播放（仅非预览模式）
if (!props.isPreview) {
  useWeixinVideoAutoplay()
}
</script>

<template>
  <div class="relative">
    <!-- 标题区域 -->
    <div class="flex items-center gap-3 px-4 pt-6 pb-2">
      <div class="w-6 h-6 rounded-sm" style="background-color: #264653;"></div>
      <h2 class="text-2xl font-semibold text-gray-900 dark:text-white">系列</h2>
    </div>

    <!-- 主内容区域 -->
    <div
      :class="[
        'py-6 px-4',
        isMobile
          ? 'overflow-x-auto whitespace-nowrap space-x-4'
          : 'grid grid-cols-3 gap-6'
      ]"
    >
      <!-- 系列卡片 -->
      <div
        v-for="(item, index) in props.modelValue"
        :key="item.sortOrder || index"
        class="relative rounded-md overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
        :class="[
          isMobile
            ? 'inline-block w-[180px] aspect-[9/16]'
            : 'w-full aspect-[9/16]',
          isPreview ? 'cursor-default' : 'cursor-pointer'
        ]"
        @click="handleSeriesClick(item)"
      >
        <!-- 视频背景 -->
        <video
          v-if="item.videoUrl"
          autoplay
          muted
          loop
          playsinline
          class="absolute top-0 left-0 w-full h-full object-cover"
        >
          <source :src="item.videoUrl" type="video/mp4"/>
        </video>

        <!-- 图片背景 -->
        <img
          v-else-if="item.imgUrl"
          :src="item.imgUrl"
          class="absolute top-0 left-0 w-full h-full object-cover"
          alt="series image"
        />

        <!-- 默认背景 -->
        <div
          v-else
          class="absolute top-0 left-0 w-full h-full flex items-center justify-center text-white"
          style="background-color: #264653;"
        >
          <span class="text-lg">{{ item.name || '系列名称' }}</span>
        </div>

        <!-- 半透明遮罩层 -->
        <div class="absolute inset-0 bg-black/20 z-10"></div>

        <!-- 文本信息 -->
     <!--  <div class="absolute top-0 left-0 z-20 text-white inset-0 p-4">
          <h3 class="text-xl font-bold mb-2 break-words">
            {{ item.name || '系列名称' }}
          </h3>
          <p v-if="item.description" class="text-sm text-gray-200 line-clamp-3">
            {{ item.description }}
          </p>
        </div> -->

        <!-- 查看更多按钮 -->
        <button
          class="absolute bottom-3 right-3 z-20 bg-white/30 text-white px-3 py-1 rounded-md text-sm backdrop-blur-sm hover:bg-white/50 transition-colors duration-200"
          :class="isPreview ? 'cursor-default' : 'cursor-pointer'"
          @click.stop="handleSeriesClick(item)"
        >
          查看更多
        </button>
      </div>

      <!-- 空状态提示 -->
      <div
        v-if="!props.modelValue || props.modelValue.length === 0"
        class="col-span-full flex items-center justify-center py-12 text-gray-500"
      >
        <div class="text-center">
          <div class="text-4xl mb-4">📦</div>
          <p class="text-lg">暂无系列数据</p>
          <p v-if="isPreview" class="text-sm mt-2">请在左侧编辑器中添加系列</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.card {
  transition: transform 0.3s ease;
}

.card:hover {
  transform: translateY(-10px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
  z-index: 30;
}

// 预览模式下禁用悬停效果
.cursor-default:hover {
  transform: none !important;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
}

// 文本截断样式
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
