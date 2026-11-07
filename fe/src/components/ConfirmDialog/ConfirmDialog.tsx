import { useEffect, useId, useRef } from 'react';
import { BaseButton } from '@/components/BaseButton';

interface Props {
  title: string;
  message: string;
  action: string;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, action, pending, onConfirm, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => {
      element?.close();
      opener?.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-control border border-line bg-panel p-5 text-fg backdrop:bg-black/70"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="text-xl">
        {title}
      </h2>
      <p className="mt-2 text-muted">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <BaseButton onClick={onClose}>Keep it</BaseButton>
        <BaseButton variant="danger" disabled={pending} onClick={onConfirm}>
          {action}
        </BaseButton>
      </div>
    </dialog>
  );
}
