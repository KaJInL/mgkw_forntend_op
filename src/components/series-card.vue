<script setup lang="ts">
import {useDeviceInfo} from "@/composition/useIsMobile";
import {useWeixinVideoAutoplay} from "@/composition/useWeixinVideoAutoplay";

// 支持两种SeriesItem结构
interface BaseSeriesItem {
  name: string;
  imgUrl?: string;
  videoUrl?: string;
  description?: string;
  sortOrder?: number;
  id?: number;
}

const props = defineProps<{
  item: BaseSeriesItem;
  isMobile?: boolean;
}>();
const {isMobile: deviceIsMobile} = useDeviceInfo()

// 使用传入的isMobile或设备检测结果
const isMobile = props.isMobile ?? deviceIsMobile;

// 简化的微信视频播放处理
useWeixinVideoAutoplay();

interface IEmits {
  (e: 'onDetailClick'): void
}

const emits = defineEmits<IEmits>()
</script>

<template>
  <div
      class="relative rounded-md overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
      :class="[
      isMobile
        ? 'inline-block w-[180px] aspect-[9/16]'
        : 'w-full aspect-[9/16]'
    ]"
  >
    <!-- 视频背景 -->
    <video
        v-if="props.item.videoUrl"
        autoplay
        muted
        loop
        playsinline
        class="absolute top-0 left-0 w-full h-full object-cover"
    >
      <source :src="props.item.videoUrl" type="video/mp4"/>
    </video>

    <img
        v-else-if="props.item.imgUrl"
        :src="props.item.imgUrl"
        class="absolute top-0 left-0 w-full h-full object-cover"
        alt="series image"
    />

    <!-- 默认背景 -->
    <div
        v-else
        class="absolute top-0 left-0 w-full h-full"
        style="background-color: #264653;"
    ></div>

    <!-- 半透明遮罩层 -->
    <div class="absolute inset-0 bg-black/20 z-10"></div>

    <!-- 文本信息 -->
    <!--    <div class="absolute top-0 left-0 z-20 text-white inset-0 p-4 ">-->
    <!--      <h3 class="text-xl font-bold mb-2 break-words">{{ props.item.name }}</h3>-->
    <!--    </div>-->

    <!-- 查看更多按钮 -->
    <button
        class="absolute bottom-3 right-3 z-20 bg-white/30 text-white px-3 py-1 rounded-md text-sm backdrop-blur-sm hover:bg-white/50 transition-colors duration-200"
        @click="emits('onDetailClick')"
    >
      查看产品
    </button>
  </div>
</template>
