<script setup lang="ts">
import {IProductSkuRes, IProductSpecRes} from "@/common/apis/web-site/productApi";
import {ShoppingCartOutlined} from '@ant-design/icons-vue'
import {computed, ref, watch} from "vue";

const props = defineProps<{
  skus: IProductSkuRes[],
  specs: IProductSpecRes[]
}>()

const emits = defineEmits<{
  (e: 'onBuy', sku: IProductSkuRes ): void
}>()


const selectedSpecs = ref<Record<string, string>>({})


// 初始化默认选择
watch(
    () => props.specs,
    (newSpecs) => {
      if (!newSpecs) return

      const initSelected: Record<string, string> = {}
      newSpecs.forEach(spec => {
        if (spec.values.length > 0) {
          initSelected[spec.name] = spec.values[0]
        }
      })
      selectedSpecs.value = initSelected
    },
    {immediate: true}
    )

// 匹配 SKU
const currentSku = computed(() => {
      return props.skus.find(sku =>
          Object.entries(selectedSpecs.value).every(([k, v]) => sku.attributes[k] === v)
      )
    }
)

// 监听当前SKU变化，自动通知父组件
watch(currentSku, (newSku) => {
  if (newSku) {
    emits('onBuy', newSku)
  }
}, { immediate: true })

const onBuy = () => {
  if (currentSku.value) {
    emits('onBuy', currentSku.value)
  }
}
</script>

<template>
  <div class="flex flex-col gap-6 font-serif">
    <!-- 每个规格 横向排列 -->
    <div
        v-for="spec in props.specs"
        :key="spec.name"
        class="flex flex-col items-start"
    >
      <div class="flex items-center mb-3">
         <div class="w-2 h-2 rounded-full border border-[#C5A059] mr-2"></div>
         <div class="text-[#e5e5e5] text-sm tracking-widest font-bold">{{ spec.name }}</div>
      </div>
      
      <div class="flex flex-col w-full gap-2 pl-4 border-l border-[#333]">
        <button
            v-for="value in spec.values"
            :key="value"
            @click="selectedSpecs[spec.name] = value"
            class="group relative px-4 py-3 text-sm text-left transition-all duration-300 w-full"
            :class="{
            'text-[#e5e5e5] bg-[#1a1a1a]': selectedSpecs[spec.name] === value,
            'text-[#888] hover:text-[#C5A059] hover:bg-[#111]': selectedSpecs[spec.name] !== value
          }"
        >
          <!-- 选中时的装饰边框 -->
          <div v-if="selectedSpecs[spec.name] === value" class="absolute inset-0 border border-[#C5A059]/50"></div>
          
          <!-- 选中时的左侧指示条 -->
          <div v-if="selectedSpecs[spec.name] === value" class="absolute left-0 top-0 bottom-0 w-1 bg-[#C5A059]"></div>
          
          <div class="flex justify-between items-center relative z-10">
             <span class="tracking-wide">{{ value }}</span>
             <span v-if="selectedSpecs[spec.name] === value" class="text-[#C5A059] text-xs">●</span>
          </div>
        </button>
      </div>
    </div>
  </div>

  <div v-if="currentSku" class="mt-8 pt-8 border-t border-[#333]">
    <div class="flex items-end justify-between mb-6">
       <span class="text-[#666] text-xs tracking-widest">PRICE</span>
       <div class="text-[#C5A059] font-serif">
          <span class="text-sm align-top mr-1">¥</span>
          <span class="text-3xl font-light">{{ String(currentSku.price) }}</span>
       </div>
    </div>
    
    <button
        class="w-full relative overflow-hidden group bg-[#8B2323] hover:bg-[#a52a2a] text-[#f0f0f0] py-4 shadow-lg transition-all duration-500 border border-[#C5A059]/20"
        @click="onBuy"
    >
      <!-- 金色边框流光效果 -->
      <div class="absolute inset-0 border border-[#C5A059] opacity-30 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div class="relative z-10 flex items-center justify-center gap-3">
        <span class="tracking-[0.2em] font-serif text-sm">CONFIRM PURCHASE</span>
        <div class="w-[1px] h-4 bg-[#C5A059]/50"></div>
        <span class="tracking-[0.2em] font-serif text-sm">立即下单</span>
      </div>
    </button>
  </div>
</template>

<style scoped lang="scss">
button {
  transition: all 0.3s ease;
}
</style>