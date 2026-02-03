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
import type { Editor } from '@tiptap/core';

const props = defineProps<{
  editor: Editor | null;
}>();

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
  console.log('关闭选区输入框');
  instruction.value = '';
};

const submitRequest = async () => {
  if (!instruction.value.trim() || !editorStore.currentHighlight) {
    return;
  }

  // 将 TipTap 编辑器实例传递给 submitEditRequest
  await submitEditRequest(instruction.value, props.editor);
  closeSelectionBox();
};

const handleSelection = (e: MouseEvent) => {
  // 检查点击目标是否在输入框内
  if (e.target && typeof (e.target as HTMLElement).closest === 'function') {
    const target = e.target as HTMLElement;
    if (target.closest('.selection-box')) {
      // 如果点击在输入框内，不执行任何逻辑
      return;
    }
  }

  // 首先检查是否有TipTap编辑器实例
  if (props.editor) {
    const selection = props.editor.state.selection;
    const isCollapsed = selection.from === selection.to;

    if (isCollapsed) {
      editorStore.setHighlight(null);
      editorStore.setSelectionBoxPosition({ visible: false });
      console.log('选区为空，关闭输入框');
      return;
    }

    // 使用TipTap的API获取选区信息
    const selectedText = props.editor.state.doc.textBetween(
      selection.from,
      selection.to,
      ' '
    );
    // 获取选区在文档中的位置（TipTap文档的下标位置）
    const startIndex = selection.from;
    const endIndex = selection.to;

    // 获取选区的DOM信息
    const range = window.getSelection()?.getRangeAt(0);
    if (range) {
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

        // 这里需要实现获取markdownBlock和blockId的逻辑
        const markdownBlock = selectedText;
        const blockId = `block-${Date.now()}`;

        editorStore.setHighlight({
          selectedText,
          markdownBlock,
          blockId,
          fullMarkdown: editorStore.fullMarkdown,
          startIndex,
          endIndex,
        });
      }
    }
  } else {
    // 降级方案：如果没有TipTap编辑器实例，使用原始的Selection API
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      editorStore.setHighlight(null);
      editorStore.setSelectionBoxPosition({ visible: false });
      console.log('选区为空，关闭输入框', selection, selection?.isCollapsed);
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

      // 计算选中文本在完整Markdown中的起始和结束下标
      let startIndex = -1;
      let endIndex = -1;

      if (selectedText) {
        const fullMarkdown = editorStore.fullMarkdown;
        let tempStartIndex = fullMarkdown.indexOf(selectedText);

        if (tempStartIndex !== -1) {
          startIndex = tempStartIndex;
          endIndex = startIndex + selectedText.length;
        }
      }

      editorStore.setHighlight({
        selectedText,
        markdownBlock,
        blockId,
        fullMarkdown: editorStore.fullMarkdown,
        startIndex,
        endIndex,
      });
    }
  }
};

// 点击事件处理函数
const handleClick = (e: MouseEvent) => {
  if (e.target && typeof (e.target as HTMLElement).closest === 'function') {
    const target = e.target as HTMLElement;
    // 检查点击目标是否在弹窗内或编辑器内
    const isInSelectionBox = target.closest('.selection-box');
    const isInMarkdownEditor = target.closest('.markdown-editor');

    // 只有当点击目标不在弹窗内且不在编辑器内时，才关闭弹窗
    if (!isInSelectionBox && !isInMarkdownEditor) {
      closeSelectionBox();
    }
  }
};

// 键盘事件处理函数
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    closeSelectionBox();
  }
};

onMounted(() => {
  document.addEventListener('mouseup', handleSelection);
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  document.removeEventListener('mouseup', handleSelection);
  document.removeEventListener('click', handleClick);
  document.removeEventListener('keydown', handleKeyDown);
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
