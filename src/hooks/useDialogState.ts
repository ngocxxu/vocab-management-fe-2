import { useCallback, useEffect, useRef, useState } from 'react';

type UseDialogStateOptions<T> = {
  onClose?: () => void;
  onEdit?: (item: T) => void;
};

type UseDialogStateReturn<T> = {
  open: boolean;
  setOpen: (open: boolean) => void;
  editMode: boolean;
  editingItem: T | null;
  handleEdit: (item: T) => void;
  handleClose: () => void;
  reset: () => void;
};

export const useDialogState = <T>(
  options?: UseDialogStateOptions<T>,
): UseDialogStateReturn<T> => {
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  // Callers often pass a new options object on every render. Keep the latest one in a ref, so the
  // handlers below stay the same function between renders.
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const handleEdit = useCallback((item: T) => {
    setEditingItem(item);
    setEditMode(true);
    setOpen(true);
    optionsRef.current?.onEdit?.(item);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setEditMode(false);
    setEditingItem(null);
    optionsRef.current?.onClose?.();
  }, []);

  const reset = useCallback(() => {
    setEditMode(false);
    setEditingItem(null);
  }, []);

  return {
    open,
    setOpen,
    editMode,
    editingItem,
    handleEdit,
    handleClose,
    reset,
  };
};
