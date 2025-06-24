
"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"
import type { ToastActionElement, ToastProps } from "@/components/ui/toast"

const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 5000;

export type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
}

type ToastContextType = {
  toasts: ToasterToast[]
  toast: (props: Omit<ToasterToast, 'id'>) => { id: string, dismiss: () => void }
  dismiss: (toastId?: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

// This is the hook components will use
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

// This is the provider that will wrap the application in layout.tsx
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToasterToast[]>([]);

  const dismiss = useCallback((toastId?: string) => {
    setToasts((prevToasts) =>
      toastId
        ? prevToasts.filter((t) => t.id !== toastId)
        : []
    );
  }, []);

  const toast = useCallback((props: Omit<ToasterToast, 'id'>) => {
    const id = genId();
    const newToast: ToasterToast = {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) {
          // Allow the toast's internal close button to trigger dismissal
          dismiss(id);
        }
      },
    };

    setToasts((prevToasts) => [newToast, ...prevToasts].slice(0, TOAST_LIMIT));

    // Automatically dismiss after a delay
    const dismissTimeout = setTimeout(() => {
        dismiss(id);
    }, props.duration || TOAST_REMOVE_DELAY);

    // Return an object with the id and a dismiss function for manual control
    return {
        id,
        dismiss: () => {
            clearTimeout(dismissTimeout);
            dismiss(id);
        }
    };
  }, [dismiss]);


  // Use React.createElement instead of JSX to be compatible with the .ts file extension
  return React.createElement(
    ToastContext.Provider,
    { value: { toasts, toast, dismiss } },
    children
  );
}
