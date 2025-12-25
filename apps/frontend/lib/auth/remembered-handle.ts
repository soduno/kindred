const STORAGE_KEY = "kindred.rememberedHandle";
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

/** Subscribes to the remembered username, also when another tab changes it. */
export function subscribeRememberedHandle(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function readRememberedHandle(): string {
  return window.localStorage.getItem(STORAGE_KEY) ?? "";
}

export function writeRememberedHandle(handle: string | null): void {
  if (handle) {
    window.localStorage.setItem(STORAGE_KEY, handle);
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  notify();
}
