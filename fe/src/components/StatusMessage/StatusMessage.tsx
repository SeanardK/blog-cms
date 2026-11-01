import type { ReactNode } from 'react';

interface Props {
  title: string;
  text?: string;
  alert?: boolean;
  children?: ReactNode;
}

export function StatusMessage({ title, text, alert, children }: Props) {
  return (
    <div role={alert ? 'alert' : undefined} className="grid justify-items-center gap-2 px-4 py-16 text-center">
      <p className="font-serif text-2xl">{title}</p>
      {text && <p className="text-muted">{text}</p>}
      {children}
    </div>
  );
}
