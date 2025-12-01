<script setup lang="ts">
import {ref} from "vue";
import {Button} from "ant-design-vue";
import {PlusOutlined, SaveOutlined} from "@ant-design/icons-vue";
import {useManagementHomeStore} from "@/store/managementHomeStore";
import {ISeriesItem} from "@/common/apis/management/managementProductApi";
import DraggableEditor from "@/views/pages/management/home-page/components/menu/draggable-editor.vue";
import SeriesForm from "@/views/pages/management/home-page/components/menu/components/series/series-form.vue";
import {IHomePageSeriesItem} from "@/common/apis/base/interface";

const store = useManagementHomeStore();
const isSaving = ref(false);

const onBindSeriesSelected = (series: ISeriesItem) => {
  const editing = store.seriesManager.editingSeries;
  editing.seriesId = series.id;
  editing.videoUrl ||= series.videoUrl;
  editing.imgUrl ||= series.imgUrl;
  editing.description ||= series.description;
  editing.name ||= series.name;
};
</script>

<template>
  <div class="w-full h-full flex flex-col gap-5">
    <!-- 顶部按钮 -->
    <div class="flex justify-center items-center gap-4">
      <Button type="dashed" class="flex justify-center items-center"
              @click="store.seriesManager.createNewSeries()" block>
        <PlusOutlined/>
        新增
      </Button>
    </div>

    <!-- 拖拽列表 / 编辑器 -->
    <DraggableEditor v-model="store.homePageInfo.series" :editorMode="store.seriesManager.isEditorMode" item-key="id"
                     @drag-end="store.seriesManager.handleDragEnd" @edit="store.seriesManager.openSeriesEditor"
                     @copy="store.seriesManager.copySeries"
                     @delete="(item) => store.seriesManager.onSeriesDelete(item.id)">
      <!-- 列表内容插槽 -->
      <template #item="{ item }">
        <div class="flex justify-between items-center">
          <span class="item-title">{{ item.name }}</span>
        </div>
      </template>

      <!-- 编辑器插槽 -->
      <template #editor>
        <SeriesForm v-model="store.seriesManager.editingSeries" @bind-series-selected="onBindSeriesSelected"
                    @cancel="store.seriesManager.closeSeriesEditor"
                    @confirm="store.seriesManager.saveNewSeries"/>
      </template>
    </DraggableEditor>
  </div>
</template>

<style scoped lang="scss">
.item-title {
  @apply text-sm font-medium text-black truncate;
}
</style>
