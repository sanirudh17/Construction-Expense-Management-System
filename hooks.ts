import { useStore } from './store';

export const useConfirmDelete = (entityLabel: string, deleteFn: (id: string) => void) => {
  const { showToast } = useStore();
  return (id: string) => {
    if (window.confirm(`Delete this ${entityLabel}? This cannot be undone.`)) {
      deleteFn(id);
      showToast(`${entityLabel} deleted.`, 'success');
    }
  };
};