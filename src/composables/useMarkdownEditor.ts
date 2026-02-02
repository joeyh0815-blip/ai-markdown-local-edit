import { ref, computed } from 'vue';
import { useEditorStore } from '@/stores/editor';

export function useMarkdownEditor() {
  const editorStore = useEditorStore();

  const content = computed({
    get: () => editorStore.fullMarkdown,
    set: (value) => editorStore.setContent(value),
  });

  const currentVersion = computed(() => editorStore.currentVersion);
  const canGoBack = computed(() => editorStore.canGoBack);
  const canGoForward = computed(() => editorStore.canGoForward);

  const setContent = (newContent: string) => {
    editorStore.setContent(newContent);
  };

  const addVersion = (content: string, historyId?: string) => {
    editorStore.addVersion(content, historyId);
  };

  const switchToVersion = (index: number) => {
    editorStore.switchToVersion(index);
  };

  const goBack = () => {
    editorStore.goBack();
  };

  const goForward = () => {
    editorStore.goForward();
  };

  return {
    content,
    currentVersion,
    canGoBack,
    canGoForward,
    setContent,
    addVersion,
    switchToVersion,
    goBack,
    goForward,
  };
}
