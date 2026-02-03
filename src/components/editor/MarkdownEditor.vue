<template>
    <div class="markdown-editor">
        <div class="editor-content" ref="editorContainer">
            <editor-content v-if="editor" :editor="editor" />
        </div>
        <SelectionOverlay v-if="editor" :editor="editor" />
    </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import { useEditorStore } from '@/stores/editor';
import SelectionOverlay from './SelectionOverlay.vue';
import * as markdownIt from 'markdown-it';

const md = new markdownIt.default({ html: true, breaks: true, linkify: true });

const editorContainer = ref<HTMLElement | null>(null);
const editorStore = useEditorStore();

const defaultMarkdown = '# 欢迎使用 Markdown 局部编辑器\n\n这是一个支持局部 AI 编辑的 Markdown 编辑器。\n\n## 功能特点\n\n- ✅ 支持对文档中的某一段/某一句进行选中\n- ✅ 用自然语言描述如何修改选中部分\n- ✅ LLM 只对选中部分进行修改，保持其余内容不变\n- ✅ 所有 AI 操作均有可追溯的对话记录\n- ✅ 支持版本历史管理和回退\n\n## 使用方法\n\n1. 在文档中选中一段文本\n2. 在弹出的输入框中描述你想如何修改这段内容\n3. 点击确认按钮，等待 AI 处理\n4. 查看修改结果，如有需要可回退到之前版本\n';

// 转换 Markdown 为 HTML
const defaultContent = md.render(defaultMarkdown);

const editor = useEditor({
    extensions: [
        StarterKit,
    ],
    content: editorStore.fullMarkdown || defaultContent,
    editorProps: {
        attributes: {
            class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none',
        },
    },
    onUpdate: ({ editor }) => {
        // 同步编辑器内容到 store
        editorStore.setContent(editor.getHTML());
        // 同时更新 fullMarkdown
        // 注意：这里需要根据实际情况转换 HTML 为 Markdown
        // 暂时使用 HTML 作为 fullMarkdown
        editorStore.fullMarkdown = editor.getHTML();
    },
});

// 提供一个方法来更新编辑器内容
const updateEditorContent = (content: string) => {
    if (editor.value) {
        try {
            // 使用单独的命令调用，避免链式调用问题
            editor.value.commands.setContent(content);
            editor.value.commands.focus();
        } catch (error) {
            console.error('使用 TipTap API 更新内容失败:', error);
        }
    }
};

// 提供一个方法来替换编辑器中的内容
const replaceEditorContent = (startIndex: number, endIndex: number, newContent: string) => {
    if (editor.value) {
        try {
            // 使用 TipTap 的 API 进行精确替换
            // 使用 insertContentAt 的范围参数形式（推荐）
            editor.value.commands.insertContentAt(
                { from: startIndex, to: endIndex },
                newContent
            );

            // 执行聚焦操作
            editor.value.commands.focus();
        } catch (error) {
            console.error('使用 TipTap API 替换失败:', error);
            // 这里可以添加降级方案
        }
    }
};

// 暴露方法给父组件
defineExpose({
    editor,
    updateEditorContent,
    replaceEditorContent,
});

onUnmounted(() => {
    if (editor.value) {
        editor.value.destroy();
    }
});
</script>

<style scoped>
.markdown-editor {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 600px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    overflow: hidden;
}

.editor-content {
    width: 100%;
    height: 100%;
    padding: 24px;
    overflow-y: auto;
    font-size: 16px;
    line-height: 1.6;
}

.editor-content :deep(h1) {
    font-size: 24px;
    font-weight: 600;
    margin: 24px 0 16px;
}

.editor-content :deep(h2) {
    font-size: 20px;
    font-weight: 600;
    margin: 20px 0 14px;
}

.editor-content :deep(p) {
    margin: 12px 0;
}

.editor-content :deep(ul),
.editor-content :deep(ol) {
    margin: 12px 0;
    padding-left: 24px;
}

.editor-content :deep(li) {
    margin: 6px 0;
}

.editor-content :deep(code) {
    background-color: #f5f5f5;
    padding: 2px 4px;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 0.9em;
}

.editor-content :deep(pre) {
    background-color: #f5f5f5;
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 12px 0;
}

.editor-content :deep(pre code) {
    background-color: transparent;
    padding: 0;
}

.editor-content :deep(blockquote) {
    border-left: 4px solid #e0e0e0;
    padding-left: 16px;
    margin: 12px 0;
    color: #666;
}
</style>
