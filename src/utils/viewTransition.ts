import { flushSync } from 'react-dom';

export interface ViewTransitionOptions {
  /** Optional View Transition types (Chrome 125+) or CSS class hooks on <html> */
  classNames?: string[];
  /** Called synchronously right after flushSync(update) while the new DOM is live */
  afterUpdate?: () => void;
  /** Called after the view transition finishes (or immediately if skipped) */
  onFinish?: () => void;
}

export function supportsViewTransitions(): boolean {
  return (
    typeof document !== 'undefined' &&
    typeof (document as Document & { startViewTransition?: unknown }).startViewTransition ===
      'function'
  );
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * Runs a synchronous React state update inside `document.startViewTransition`
 * using `flushSync`. Falls back to a plain synchronous update when the API is
 * unavailable or `prefers-reduced-motion: reduce` is active.
 */
export function runViewTransition(
  update: () => void,
  options: ViewTransitionOptions = {}
): void {
  const { classNames = [], afterUpdate, onFinish } = options;

  if (prefersReducedMotion() || !supportsViewTransitions()) {
    update();
    afterUpdate?.();
    onFinish?.();
    return;
  }

  const root = document.documentElement;
  if (classNames.length > 0) {
    root.classList.add(...classNames);
  }

  const cleanup = () => {
    if (classNames.length > 0) {
      root.classList.remove(...classNames);
    }
    onFinish?.();
  };

  try {
    const startVT = (
      document as Document & {
        startViewTransition: (cb: () => void) => {
          finished: Promise<void>;
          ready?: Promise<void>;
          updateCallbackDone?: Promise<void>;
        };
      }
    ).startViewTransition.bind(document);

    const transition = startVT(() => {
      flushSync(() => {
        update();
      });
      afterUpdate?.();
    });

    transition.ready?.catch(() => {});
    transition.updateCallbackDone?.catch(() => {});
    transition.finished.then(cleanup, cleanup);
  } catch {
    update();
    afterUpdate?.();
    cleanup();
  }
}
