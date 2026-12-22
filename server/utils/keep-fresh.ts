// Serves a loaded value for ttl milliseconds. If a reload fails, the last good value stays in use.
export function keepFresh<T>(load: () => Promise<T>, ttl: number, now: () => number = Date.now): () => Promise<T> {
  let good: { value: T } | undefined;
  let at = 0;
  let pending: Promise<T> | undefined;
  return () => {
    if (good && now() - at < ttl) return Promise.resolve(good.value);
    pending ??= load()
      .then(
        (value) => {
          good = { value };
          at = now();
          return value;
        },
        (error: unknown) => {
          if (!good) throw error;
          // The message can carry connection details, so only the error type is logged.
          console.error('Content reload failed: %s', error instanceof Error ? error.name : 'unknown error');
          at = now();
          return good.value;
        },
      )
      .finally(() => (pending = undefined));
    return pending;
  };
}
