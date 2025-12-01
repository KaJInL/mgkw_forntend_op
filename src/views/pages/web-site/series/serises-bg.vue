<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
import { useWeixinVideoAutoplay, registerWeixinVideoCallback, forcePlayWeixinVideos } from "@/composition/useWeixinVideoAutoplay";
import { useDeviceInfo } from "@/composition/useIsMobile";

const props = defineProps<{
  videoUrl?: string,
  imgUrl?: string,
  isVisible?: boolean, // 是否在屏幕中可见
  visibilityRatio?: number // 可见比例
}>()

const { isMobile } = useDeviceInfo();
const videoRef = ref<HTMLVideoElement | null>(null);
const shouldPlay = ref(false);
const isVideoLoaded = ref(false);
const shouldLoadMedia = ref(false); // 控制媒体资源是否应该加载
const imageLoaded = ref(false);
const isMounted = ref(false); // 添加挂载状态跟踪

// 存储watcher的停止函数
let visibilityWatcher: (() => void) | null = null;
let ratioWatcher: (() => void) | null = null;

// 简化的微信视频播放处理
useWeixinVideoAutoplay();

// 检测是否在微信环境
const isWeixin = () => /MicroMessenger/i.test(navigator.userAgent);

// 简单的视频播放方法
const playVideo = async () => {
  if (!isMounted.value || !videoRef.value || !props.videoUrl) return;
  
  const actualPlay = async () => {
    try {
      // 确保视频属性正确
      videoRef.value!.muted = true;
      videoRef.value!.playsInline = true;
      
      // 移动端额外设置
      if (isMobile.value) {
        videoRef.value!.setAttribute('webkit-playsinline', 'true');
        videoRef.value!.setAttribute('x5-playsinline', 'true');
      }
      
      await videoRef.value!.play();
      if (isMounted.value) {
        shouldPlay.value = true;
      }
    } catch (error) {
      // 微信环境下播放失败，尝试强制播放
      if (isWeixin()) {
        forcePlayWeixinVideos();
      }
      
      if (isMounted.value) {
        shouldPlay.value = false;
      }
    }
  };
  
  // 微信环境使用回调机制，非微信环境直接播放
  if (isWeixin()) {
    registerWeixinVideoCallback(actualPlay);
  } else {
    actualPlay();
  }
};

// 统一的视频播放处理逻辑
const handleVideoPlayback = (isVisible: boolean) => {
  if (!isMounted.value || !props.videoUrl || !shouldLoadMedia.value) return;
  
  // 移动端降低播放阈值，提升用户体验
  const visibilityThreshold = isMobile.value ? 0.3 : 0.6;
  const shouldPlayNow = isVisible && 
    props.visibilityRatio !== undefined && 
    props.visibilityRatio >= visibilityThreshold;

  if (shouldPlayNow) {
    shouldPlay.value = true;
    // 如果视频已加载，立即播放
    if (videoRef.value && isVideoLoaded.value) {
      playVideo();
    }
  } else {
    shouldPlay.value = false;
    if (videoRef.value && !videoRef.value.paused) {
      videoRef.value.pause();
    }
  }
};

// 安全的监听器设置
const setupWatchers = () => {
  if (!isMounted.value) return;
  
  // 监听可见性变化
  visibilityWatcher = watch(() => props.isVisible, (newVisible) => {
    if (!isMounted.value) return;
    
    // 当元素变为可见时，才开始加载媒体资源
    if (newVisible && !shouldLoadMedia.value) {
      shouldLoadMedia.value = true;
    }

    // 处理视频播放逻辑
    handleVideoPlayback(newVisible);
  });

  // 监听可见比例变化
  ratioWatcher = watch(() => props.visibilityRatio, (newRatio) => {
    if (!isMounted.value) return;
    // 使用统一的播放处理逻辑
    handleVideoPlayback(props.isVisible || false);
  });

  // 手动触发初始检查
  if (props.isVisible && !shouldLoadMedia.value) {
    shouldLoadMedia.value = true;
  }
  handleVideoPlayback(props.isVisible || false);
};

// 视频加载完成后的处理
const handleVideoLoaded = () => {
  if (!isMounted.value) return;
  
  isVideoLoaded.value = true;
  
  // 视频加载完成后，重新检查播放条件
  handleVideoPlayback(props.isVisible || false);
};

// 视频播放状态变化处理
const handlePlay = () => {
  if (isMounted.value) {
    shouldPlay.value = true;
  }
};

const handlePause = () => {
  if (isMounted.value) {
    shouldPlay.value = false;
  }
};

// 处理视频播放错误
const handleVideoError = (event: Event) => {
  console.warn('Video error:', event);
  if (isMounted.value) {
    isVideoLoaded.value = false;
    shouldPlay.value = false;
  }
};

// 处理图片加载完成
const handleImageLoad = () => {
  if (isMounted.value) {
    imageLoaded.value = true;
  }
};

// 处理图片加载错误
const handleImageError = () => {
  console.warn('Image load failed');
  if (isMounted.value) {
    imageLoaded.value = false;
  }
};

onMounted(() => {
  isMounted.value = true;
  // 在组件挂载后设置监听器
  setupWatchers();
});

onUnmounted(() => {
  isMounted.value = false; // 标记组件已卸载
  
  // 停止所有watchers
  if (visibilityWatcher) {
    visibilityWatcher();
    visibilityWatcher = null;
  }
  
  if (ratioWatcher) {
    ratioWatcher();
    ratioWatcher = null;
  }
  
  // 清理视频资源
  if (videoRef.value) {
    try {
      videoRef.value.pause();
      videoRef.value.src = '';
      videoRef.value.load(); // 重置视频元素
    } catch (error) {
      console.warn('Error cleaning up video:', error);
    }
  }
});
</script>

<template>
  <div>
    <!-- 加载占位符 -->
    <div 
        v-if="!shouldLoadMedia"
        class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center"
    >
      <div class="w-12 h-12 border-2 border-white/20 border-t-white/60 rounded-full animate-spin"></div>
    </div>

    <!-- 视频背景 -->
    <video
        v-if="props.videoUrl && shouldLoadMedia"
        ref="videoRef"
        :autoplay="false"
        :muted="true"
        :loop="true"
        :playsinline="true"
        :preload="'metadata'"
        webkit-playsinline="true"
        x5-playsinline="true"
        x5-video-player-type="h5"
        x5-video-player-fullscreen="false"
        class="absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-500"
        :class="{ 
          'opacity-100': shouldPlay && isVideoLoaded, 
          'opacity-70': !shouldPlay,
          'opacity-0': !isVideoLoaded
        }"
        @loadedmetadata="handleVideoLoaded"
        @canplay="handleVideoLoaded"
        @play="handlePlay"
        @pause="handlePause"
        @error="handleVideoError"
    >
      <source :src="props.videoUrl" type="video/mp4"/>
      您的浏览器不支持 video 标签。
    </video>

    <!-- 图片背景 -->
    <img
        v-else-if="props.imgUrl && shouldLoadMedia"
        :src="props.imgUrl"
        class="absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-500"
        :class="{ 'opacity-100': imageLoaded, 'opacity-0': !imageLoaded }"
        alt="series image"
        @load="handleImageLoad"
        @error="handleImageError"
        loading="lazy"
    />

    <!-- 默认背景 -->
    <div
        v-else-if="!props.videoUrl && !props.imgUrl"
        class="absolute top-0 left-0 w-full h-full"
        style="background-color: #264653;"
    >
    </div>

    <!-- 移动端播放状态指示器 -->
    <div 
        v-if="props.videoUrl && shouldLoadMedia && !shouldPlay && isVideoLoaded" 
        class="absolute inset-0 z-10 flex items-center justify-center bg-black/30"
    >
      <div class="text-white text-center">
        <!-- 可以添加播放按钮 -->
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 视频播放状态过渡效果
video {
  transition: opacity 0.5s ease-in-out;
  
  // 隐藏视频控制器
  &::-webkit-media-controls {
    display: none !important;
  }
  
  &::-webkit-media-controls-panel {
    display: none !important;
  }
  
  &::-webkit-media-controls-play-button {
    display: none !important;
  }
  
  &::-webkit-media-controls-start-playback-button {
    display: none !important;
  }
  
  &::-webkit-media-controls-enclosure {
    display: none !important;
  }
  
  &::-webkit-media-controls-overlay-play-button {
    display: none !important;
  }
}

// 移动端播放指示器动画
@keyframes pulse-play {
  0%, 100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

// 播放按钮悬停效果
svg {
  transition: transform 0.2s ease;
}

div:hover svg {
  transform: scale(1.1);
}
</style>