<script setup lang="ts">
interface Props {
  detailRichText?: string
}

defineProps<Props>()
</script>

<template>
  <div class="relative py-6 group">
    <!-- 顶部装饰线：左实右虚 -->
    <div class="flex items-center mb-8 opacity-60">
      <div class="w-12 h-[1px] bg-[#C5A059]"></div>
      <div class="w-2 h-2 rounded-full border border-[#C5A059] mx-2"></div>
      <div class="flex-1 h-[1px] bg-gradient-to-r from-[#C5A059] to-transparent opacity-30"></div>
    </div>

    <!-- 标题区域 -->
    <div class="mb-8 pl-2 border-l-2 border-[#C5A059]/50">
      <h3 class="text-xl font-serif text-[#e5e5e5] tracking-[0.2em] mb-1">
        详细<span class="text-[#C5A059]">鉴赏</span>
      </h3>
      <div class="text-[10px] text-[#666] font-sans tracking-[0.3em] uppercase">Detailed Appreciation</div>
    </div>

    <!-- 详情内容 -->
    <div class="relative px-2">
      <!-- 背景水印（仅装饰） -->
      <div class="absolute top-0 right-0 text-[100px] leading-none font-serif text-[#C5A059] opacity-[0.03] select-none pointer-events-none" style="writing-mode: vertical-rl;">
        匠心
      </div>

      <div 
        v-if="detailRichText" 
        v-html="detailRichText"
        class="prose prose-invert max-w-none custom-prose font-serif"
      ></div>
      
      <!-- 空状态 -->
      <div v-else class="py-12 flex flex-col items-center justify-center relative overflow-hidden">
        <div class="absolute inset-0 border border-[#333] opacity-50 m-4"></div>
        <div class="absolute inset-0 border border-[#333] opacity-30 m-5"></div>
        
        <span class="text-[#555] font-serif text-sm tracking-widest relative z-10 bg-[#141414] px-4">
          暂无详细描述
        </span>
      </div>
    </div>

    <!-- 底部结束符 -->
    <div class="flex justify-center mt-12 opacity-30">
      <div class="w-1 h-1 bg-[#C5A059] rounded-full mx-1"></div>
      <div class="w-1 h-1 bg-[#C5A059] rounded-full mx-1"></div>
      <div class="w-1 h-1 bg-[#C5A059] rounded-full mx-1"></div>
    </div>
  </div>
</template>

<style scoped>
/* 深度定制 Typography 插件样式以适配暗黑金风格 */
.custom-prose :deep(p) {
  color: #a3a3a3; /* 浅灰色文本 */
  line-height: 2; /* 宽松的行高，增加呼吸感 */
  margin-bottom: 1.5em;
  font-weight: 300;
  text-align: justify; /* 两端对齐，更像书籍排版 */
}

.custom-prose :deep(h1),
.custom-prose :deep(h2),
.custom-prose :deep(h3),
.custom-prose :deep(h4) {
  color: #d4d4d4;
  font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;
  font-weight: 500;
  letter-spacing: 0.05em;
  margin-top: 2em;
  margin-bottom: 0.8em;
  border-left: 2px solid #C5A059;
  padding-left: 0.8em;
}

.custom-prose :deep(strong) {
  color: #C5A059; /* 金色强调 */
  font-weight: 600;
}

.custom-prose :deep(a) {
  color: #C5A059;
  text-decoration: none;
  border-bottom: 1px dotted #C5A059;
  transition: all 0.3s ease;
}

.custom-prose :deep(a:hover) {
  color: #e5e5e5;
  border-bottom-style: solid;
}

.custom-prose :deep(ul),
.custom-prose :deep(ol) {
  color: #a3a3a3;
  padding-left: 1.5em;
  margin-bottom: 1.5em;
}

.custom-prose :deep(li) {
  margin-top: 0.5em;
  margin-bottom: 0.5em;
}

.custom-prose :deep(li::marker) {
  color: #C5A059; /* 列表标记改为金色 */
}

.custom-prose :deep(img) {
  border-radius: 2px;
  border: 1px solid #333;
  opacity: 0.9;
  transition: opacity 0.3s ease;
  margin: 2em auto;
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
}

.custom-prose :deep(img:hover) {
  opacity: 1;
  border-color: #C5A059;
}

.custom-prose :deep(blockquote) {
  border-left-color: #C5A059;
  background-color: rgba(197, 160, 89, 0.05); /* 极淡的金色背景 */
  color: #d4d4d4;
  font-style: italic;
  padding: 1em 1.5em;
  margin: 2em 0;
  border-radius: 0 4px 4px 0;
}

.custom-prose :deep(hr) {
  border-color: #333;
  margin-top: 3em;
  margin-bottom: 3em;
  position: relative;
}

/* 在 hr 中间加装饰 */
.custom-prose :deep(hr::after) {
  content: "§";
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background-color: #141414; /* 匹配背景色 */
  padding: 0 10px;
  color: #555;
  font-family: serif;
}
</style>