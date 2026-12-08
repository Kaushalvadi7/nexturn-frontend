import { useEffect, useState } from "react";
import { getPendingRequestCount } from "../lib/api";

const FIRST_LOAD_MIN_MS = 800; // long enough that the logo does not flash
const MAX_WAIT_MS = 4000; // a slow server must never trap visitors on the logo
const CHECK_EVERY_MS = 50;
// Data that just arrived may still bring new images, so it must stay ready for a moment.
const READY_CHECKS = 3;

const isOnFirstScreen = (element) => {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.top < window.innerHeight && rect.bottom > 0;
};

const hasLoadingImage = () => {
  const placeholders = [...document.querySelectorAll("[data-image-loading]:not(.opacity-0)")];
  const images = [...document.querySelectorAll("#smooth-wrapper img")].filter((img) => !img.complete);
  return [...placeholders, ...images].some(isOnFirstScreen);
};

const isFirstScreenReady = () =>
  getPendingRequestCount() === 0 &&
  document.fonts?.status !== "loading" &&
  !hasLoadingImage();

// Waits for the data, fonts and images at the top of each page.
// isFirstLoad stays true until the first page has been shown.
const useFirstScreenReady = (pathname) => {
  const [readyPathname, setReadyPathname] = useState(null);
  const isFirstLoad = readyPathname === null;
  const isReady = readyPathname === pathname;

  useEffect(() => {
    if (isReady) return undefined;

    const startedAt = performance.now();
    const minWait = isFirstLoad ? FIRST_LOAD_MIN_MS : 0;
    // All the data is already here (a page seen before): show it without the logo.
    const isRemembered = !isFirstLoad && getPendingRequestCount() === 0;
    let readyChecks = 0;

    const timer = setInterval(() => {
      const elapsed = performance.now() - startedAt;
      readyChecks = isFirstScreenReady() ? readyChecks + 1 : 0;
      if (isRemembered || (elapsed >= minWait && readyChecks >= READY_CHECKS) || elapsed >= MAX_WAIT_MS) {
        clearInterval(timer);
        setReadyPathname(pathname);
      }
    }, CHECK_EVERY_MS);

    return () => clearInterval(timer);
  }, [pathname, isReady, isFirstLoad]);

  return { isReady, isFirstLoad };
};

export default useFirstScreenReady;
