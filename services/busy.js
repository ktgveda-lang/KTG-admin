
let pending = 0;
let watchdog;

const sync = () => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (pending > 0) root.setAttribute("data-busy", "true");
  else root.removeAttribute("data-busy");
};

export const beginBusy = () => {
  pending += 1;
  sync();
  // Safety net: a request that never answers must not lock the screen for good
  clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    pending = 0;
    sync();
  }, 60000);
};

export const endBusy = () => {
  pending = Math.max(0, pending - 1);
  sync();
};

export const isBusy = () => pending > 0;
