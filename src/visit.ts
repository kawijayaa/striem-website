// The router swaps pages without reloading, so a page's script only runs the
// first time. This runs it again on each visit; the signal stops the last one.
export function everyVisit(run: (signal: AbortSignal) => void) {
  let last: AbortController | undefined;
  const start = () => {
    last?.abort();
    last = new AbortController();
    run(last.signal);
  };
  document.addEventListener("astro:after-swap", start);
  start();
}
