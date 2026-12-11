// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDialogState } from './useDialogState';

type TItem = { id: string };
type TCallbacks = { onEdit: (item: TItem) => void; onClose: () => void };

// Each render passes a new options object, as VocabTrainerList does.
const renderDialogState = (initial: TCallbacks) => renderHook(
  ({ onEdit, onClose }: TCallbacks) => useDialogState<TItem>({ onEdit, onClose }),
  { initialProps: initial },
);

describe('useDialogState', () => {
  it('keeps handleEdit and handleClose the same when callers pass new callbacks', () => {
    // Arrange
    const { result, rerender } = renderDialogState({ onEdit: vi.fn(), onClose: vi.fn() });
    const { handleEdit, handleClose } = result.current;

    // Act
    rerender({ onEdit: vi.fn(), onClose: vi.fn() });

    // Assert
    expect(result.current.handleEdit).toBe(handleEdit);
    expect(result.current.handleClose).toBe(handleClose);
  });

  it('calls the latest onEdit and onClose after a rerender', () => {
    // Arrange
    const staleEdit = vi.fn();
    const staleClose = vi.fn();
    const latestEdit = vi.fn();
    const latestClose = vi.fn();
    const { result, rerender } = renderDialogState({ onEdit: staleEdit, onClose: staleClose });
    rerender({ onEdit: latestEdit, onClose: latestClose });
    const item = { id: 'trainer-1' };

    // Act
    act(() => {
      result.current.handleEdit(item);
      result.current.handleClose();
    });

    // Assert
    expect(latestEdit).toHaveBeenCalledWith(item);
    expect(latestClose).toHaveBeenCalledTimes(1);
    expect(staleEdit).not.toHaveBeenCalled();
    expect(staleClose).not.toHaveBeenCalled();
  });
});
