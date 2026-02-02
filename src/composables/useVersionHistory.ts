import { computed } from 'vue';
import { useEditorStore } from '@/stores/editor';
import type { DocumentVersion } from '@/types/editor';

export function useVersionHistory() {
  const editorStore = useEditorStore();

  const versions = computed(() => editorStore.versions);
  const currentVersionIndex = computed(() => editorStore.currentVersionIndex);
  const currentVersion = computed(() => editorStore.currentVersion);

  const switchToVersion = (index: number) => {
    editorStore.switchToVersion(index);
  };

  const getVersionById = (version: number): DocumentVersion | undefined => {
    return editorStore.versions.find(v => v.version === version);
  };

  const getVersionByIndex = (index: number): DocumentVersion | undefined => {
    if (index >= 0 && index < editorStore.versions.length) {
      return editorStore.versions[index];
    }
    return undefined;
  };

  return {
    versions,
    currentVersionIndex,
    currentVersion,
    switchToVersion,
    getVersionById,
    getVersionByIndex,
  };
}
