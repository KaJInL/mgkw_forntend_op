<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useDeviceInfo } from '@/composition/useIsMobile'
import designApi, { type IDesignListItem, type IDesignListReq } from '@/common/apis/web-site/designApi'

const router = useRouter()

// 响应式设备检测
const { isMobile } = useDeviceInfo()

// 数据状态
const designList = ref<IDesignListItem[]>([])
const loading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const pageSize = 20

// 滚动容器引用
const scrollContainer = ref<HTMLElement>()

// 获取设计作品列表
const fetchDesignList = async (reset = false) => {
  if (loading.value || (!hasMore.value && !reset)) return
  
  loading.value = true
  
  try {
    const params: IDesignListReq = {
      pageNo: reset ? 1 : currentPage.value,
      pageSize
    }
    
    const response = await designApi.getDesignList(params)
    
    if (response.isSuccess && response.data) {
      const newItems = response.data.list || []
      
      if (reset) {
        designList.value = newItems
        currentPage.value = 1
      } else {
        designList.value.push(...newItems)
      }
      
      // 检查是否还有更多数据
      hasMore.value = newItems.length === pageSize
      
      if (!reset) {
        currentPage.value++
      }
    }
  } catch (error) {
    console.error('获取设计作品列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 滚动加载更多
const handleScroll = () => {
  if (!scrollContainer.value || loading.value || !hasMore.value) return
  
  const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
  const threshold = 100 // 距离底部100px时加载
  
  if (scrollTop + clientHeight >= scrollHeight - threshold) {
    fetchDesignList()
  }
}

// 初始化
onMounted(async () => {
  await fetchDesignList(true)
  
  // 添加滚动监听
  nextTick(() => {
    if (scrollContainer.value) {
      scrollContainer.value.addEventListener('scroll', handleScroll)
    }
  })
})

// 图片加载错误处理
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMDAgMTIwQzExMC40NTcgMTIwIDEyMCAxMTAuNDU3IDEyMCAxMDBDMTIwIDg5LjU0MjkgMTEwLjQ1NyA4MCAxMDAgODBDODkuNTQyOSA4MCA4MCA4OS41NDI5IDgwIDEwMEM4MCAxMTAuNDU3IDg5LjU0MjkgMTIwIDEwMCAxMjBaIiBmaWxsPSIjRTVFN0VCIi8+CjxwYXRoIGQ9Ik02MCA2MEgxNDBWMTQwSDYwVjYwWiIgc3Ryb2tlPSIjRTVFN0VCIiBzdHJva2Utd2lkdGg9IjIiLz4KPHN2Zz4K'
}

// 跳转到设计详情页
const goToDesignDetail = (designId: number) => {
  router.push(`/design/${designId}`)
}

// 组件卸载时移除监听
import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (scrollContainer.value) {
    scrollContainer.value.removeEventListener('scroll', handleScroll)
  }
})
</script>

<template>
  <div 
    ref="scrollContainer"
    class="min-h-screen overflow-y-auto bg-gray-50"
  >
    <div class="container mx-auto px-4 py-8">
      <!-- 页面标题 -->
<!--      <div class="text-center mb-8">-->
<!--        <h1 class="text-3xl font-bold text-gray-800 mb-2">设计作品</h1>-->
<!--        <p class="text-gray-600">发现更多精彩设计</p>-->
<!--      </div>-->
      
      <!-- 设计作品网格 -->
      <div 
        class="grid gap-4 mb-8"
        :class="{
          'grid-cols-2': isMobile,
          'grid-cols-4': !isMobile
        }"
      >
        <div
          v-for="design in designList"
          :key="design.id"
          class="group cursor-pointer"
          @click="goToDesignDetail(design.id)"
        >
          <!-- 图片容器 -->
          <div class="relative aspect-square overflow-hidden rounded-lg bg-gray-200">
            <img
              :src="design.coverImgUrl"
              :alt="design.title"
              class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
              @error="handleImageError"
            />
            
            <!-- 悬浮遮罩 (仅桌面端显示) -->
            <div 
              v-if="!isMobile"
              class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center"
            >
              <div class="text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                查看详情
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-8">
        <div class="flex items-center space-x-2 text-gray-600">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600"></div>
          <span>加载中...</span>
        </div>
      </div>
      
      <!-- 无更多数据提示 -->
      <div 
        v-else-if="!hasMore && designList.length > 0" 
        class="text-center py-8 text-gray-500"
      >
        没有更多作品了
      </div>
      
      <!-- 空状态 -->
      <div 
        v-else-if="!loading && designList.length === 0"
        class="text-center py-16"
      >
        <div class="text-gray-400 text-6xl mb-4">🎨</div>
        <h3 class="text-xl font-medium text-gray-600 mb-2">暂无设计作品</h3>
        <p class="text-gray-500">精彩作品即将上线，敬请期待</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 自定义滚动条样式
:deep(.container) {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

:deep(.container::-webkit-scrollbar) {
  width: 6px;
}

:deep(.container::-webkit-scrollbar-track) {
  background: transparent;
}

:deep(.container::-webkit-scrollbar-thumb) {
  background-color: #cbd5e1;
  border-radius: 3px;
}

:deep(.container::-webkit-scrollbar-thumb:hover) {
  background-color: #94a3b8;
}

// 图片加载失败样式
img[src=""], img:not([src]) {
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
}
</style>