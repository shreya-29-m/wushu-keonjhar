import { createContext, useContext } from 'react';

export const ToastContext = createContext({
  toasts: [],
  showToast: () => {},
  dismissToast: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}
