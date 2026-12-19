import { useEffect, useState } from 'react';

interface ToastItem {
  id: number;
  message: string;
}

type Listener = (items: ToastItem[]) => void;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();

function emit(): void {
  const snapshot = [...items];
  listeners.forEach((fn) => fn(snapshot));
}

export function showToast(message: string): void {
  const id = nextId++;
  items = [...items, { id, message }];
  emit();
  setTimeout(() => {
    items = items.filter((item) => item.id !== id);
    emit();
  }, 2500);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 z-[90] pointer-events-none space-y-2 w-full max-w-xs px-3"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-slate-900/95 border border-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl text-center backdrop-blur animate-modal"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
