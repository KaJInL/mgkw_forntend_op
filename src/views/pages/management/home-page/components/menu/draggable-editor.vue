<script setup lang="ts">
import {ref, watch, defineProps, defineEmits} from "vue";
import {VueDraggable} from "vue-draggable-plus";
import {EditOutlined, CopyOutlined, CloseOutlined} from "@ant-design/icons-vue";

const props = defineProps<{
  modelValue: any[];
  itemKey?: string | ((item: any) => string | number);
  animation?: number;
  editorMode?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: any[]): void;
  (e: "drag-end", value: any[]): void;
  (e: "edit", item: any): void;
  (e: "copy", item: any): void;
  (e: "delete", item: any): void;
}>();

// 内部列表，和 v-model 绑定
const internalList = ref<any[]>([]);

watch(
    () => props.modelValue,
    (v) => {
      internalList.value = [...v];
    },
    {immediate: true, deep: true}
);

const onEnd = () => {
  emit("update:modelValue", internalList.value);
  emit("drag-end", internalList.value);
};

const getItemKey = (element: any, index: number) => {
  const keyProp = props.itemKey || 'id';
  if (typeof keyProp === 'string') {
    return element[keyProp] || index;
  } else {
    return keyProp(element);
  }
};
// 监听内部列表变化 (已注释调试代码)
// watch(() => internalList.value, (newValue) => {
//   console.log('Internal list changed:', newValue)
// })
</script>

<template>
  <div class="w-full h-full">
    
    <!-- 拖拽列表 -->
    <div v-if="!props.editorMode" class="w-full h-full flex flex-col gap-5">
      <VueDraggable
          v-model="internalList"
          :animation="animation || 300"
          :item-key="itemKey || 'id'"
          handle=".drag-handle"
          @end="onEnd"
          class="item-list"
      >
        <div 
          v-for="(element, index) in internalList" 
          :key="getItemKey(element, index)"
          class="item"
        >
          <!-- 拖拽手柄 -->
          <div class="drag-indicator drag-handle"></div>
          <!-- 内容插槽 -->
          <div class="item-content flex justify-between items-center">
            <slot name="item" :item="element" :index="index"/>

            <!-- 默认操作按钮 -->
            <div class="flex gap-2">
              <EditOutlined @click="emit('edit', element)"/>
              <CopyOutlined @click="emit('copy', element)"/>
              <CloseOutlined @click="emit('delete', element)"/>
            </div>
          </div>
        </div>
      </VueDraggable>
    </div>

    <!-- 编辑器模式 -->
    <div v-else class="editor-container bg-white flex flex-col gap-4">
      <slot name="editor"></slot>
    </div>
  </div>
</template>

<style scoped lang="scss">
.item-list {
  @apply flex flex-col gap-4;

  .item {
    @apply flex border border-black rounded-md bg-white cursor-pointer transition-all duration-300 ease-out;

    &:hover {
      @apply shadow-lg;
      transform: translateY(2px);
    }

    .drag-indicator {
      @apply w-6 flex-shrink-0 relative cursor-grab rounded-l-md;
      background: linear-gradient(135deg, 
        #2c3e50 0%, 
        #34495e 50%, 
        #2c3e50 100%
      );
      position: relative;
      overflow: hidden;
      
      &:active {
        @apply cursor-grabbing;
      }

      // 添加拖拽纹理
      &::before {
        content: '';
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 3px;
        height: 20px;
        background: repeating-linear-gradient(
          to bottom,
          rgba(255, 255, 255, 0.3) 0px,
          rgba(255, 255, 255, 0.3) 2px,
          transparent 2px,
          transparent 4px
        );
        border-radius: 1px;
        transition: all 0.3s ease;
      }

      // 悬停效果
      &:hover {
        background: linear-gradient(135deg, 
          #34495e 0%, 
          #3d566e 50%, 
          #34495e 100%
        );
        
        &::before {
          background: repeating-linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0.5) 0px,
            rgba(255, 255, 255, 0.5) 2px,
            transparent 2px,
            transparent 4px
          );
          transform: translate(-50%, -50%) scale(1.1);
        }
      }

      // 激活状态
      &:active {
        background: linear-gradient(135deg, 
          #1a252f 0%, 
          #2c3e50 50%, 
          #1a252f 100%
        );
        
        &::before {
          transform: translate(-50%, -50%) scale(0.9);
        }
      }
    }

    .item-content {
      @apply flex-1 py-3 pl-4 pr-4 flex items-center min-h-12;
    }
  }
}

.editor-container {
  @apply flex flex-col gap-4;
}
</style>
