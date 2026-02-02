<template>
  <div class="selection-overlay">
    <!-- 选区高亮 -->
    <div v-if="editorStore.currentHighlight" class="selection-highlight" :style="{
      top: `${selectionBox.top}px`,
      left: `${selectionBox.left}px`,
      width: `${selectionBox.width}px`,
      height: `${selectionBox.height}px`,
    }"></div>

    <!-- 选区输入框 -->
    <div v-if="editorStore.selectionBox.visible" class="selection-box" :style="{
      top: `${editorStore.selectionBox.top}px`,
      left: `${editorStore.selectionBox.left}px`,
    }">
      <div class="selection-box-header">
        <h4>修改建议</h4>
        <button class="close-btn" @click="closeSelectionBox">
          ×
        </button>
      </div>
      <div class="selection-box-body">
        <el-input v-model="instruction" type="textarea" placeholder="请输入如何修改这段话..." :rows="3" />
      </div>
      <div class="selection-box-footer">
        <el-button @click="closeSelectionBox">取消</el-button>
        <el-button type="primary" @click="submitRequest" :loading="editorStore.isRequesting">
          确认
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '@/stores/editor';
import { useLLMRequest } from '@/composables/useLLMRequest';

const editorStore = useEditorStore();
const { submitEditRequest } = useLLMRequest();

const instruction = ref('');
const selectionBox = reactive({
  top: 0,
  left: 0,
  width: 0,
  height: 0,
});

const closeSelectionBox = () => {
  editorStore.setSelectionBoxPosition({ visible: false });
  instruction.value = '';
};

const submitRequest = async () => {
  if (!instruction.value.trim() || !editorStore.currentHighlight) {
    return;
  }

  await submitEditRequest(instruction.value);
  closeSelectionBox();
};

const handleSelection = () => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    editorStore.setHighlight(null);
    editorStore.setSelectionBoxPosition({ visible: false });
    return;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  const editorRect = document.querySelector('.markdown-editor')?.getBoundingClientRect();

  if (editorRect) {
    selectionBox.top = rect.top - editorRect.top;
    selectionBox.left = rect.left - editorRect.left;
    selectionBox.width = rect.width;
    selectionBox.height = rect.height;

    // 设置选区输入框位置
    editorStore.setSelectionBoxPosition({
      top: rect.bottom - editorRect.top + 10,
      left: rect.left - editorRect.left,
      visible: true,
    });

    // 获取选中的文本和相关信息
    const selectedText = selection.toString();
    // 这里需要实现获取markdownBlock和blockId的逻辑
    const markdownBlock = selectedText;
    const blockId = `block-${Date.now()}`;

    editorStore.setHighlight({
      selectedText,
      markdownBlock,
      blockId,
      fullMarkdown: editorStore.fullMarkdown,
      startIndex: 0,
      endIndex: selectedText.length,
    });
  }
};

onMounted(() => {
  document.addEventListener('mouseup', handleSelection);
  document.addEventListener('click', (e) => {
    if (e.target && typeof (e.target as HTMLElement).closest === 'function') {
      const target = e.target as HTMLElement;
      if (!target.closest('.selection-box') && !target.closest('.markdown-editor')) {
        closeSelectionBox();
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSelectionBox();
    }
  });
});

onUnmounted(() => {
  document.removeEventListener('mouseup', handleSelection);
  document.removeEventListener('click', () => { });
  document.removeEventListener('keydown', () => { });
});
</script>

<style scoped>
.selection-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}

.selection-highlight {
  position: absolute;
  background-color: rgba(66, 153, 225, 0.3);
  border-radius: 4px;
  pointer-events: none;
}

.selection-box {
  position: absolute;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 300px;
  z-index: 100;
  pointer-events: auto;
}

.selection-box-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
}

.selection-box-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #666;
}

.selection-box-body {
  padding: 16px;
}

.selection-box-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #e0e0e0;
  background-color: #f9f9f9;
  border-radius: 0 0 8px 8px;
}
</style>
