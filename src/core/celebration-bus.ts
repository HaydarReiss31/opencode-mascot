const bus = new EventTarget();

const VERSION_EVENT = "mascot:version";

export function emitVersion(version: string): void {
  bus.dispatchEvent(new CustomEvent(VERSION_EVENT, { detail: { version } }));
}

export function onVersion(handler: (version: string) => void): () => void {
  const listener = (e: Event) => {
    const detail = (e as CustomEvent).detail as { version: string };
    handler(detail.version);
  };
  bus.addEventListener(VERSION_EVENT, listener);
  return () => bus.removeEventListener(VERSION_EVENT, listener);
}
