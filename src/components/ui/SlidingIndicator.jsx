import { useLayoutEffect, useRef } from "react";

/* Blok warna yang bergeser ke tombol aktif. Taruh sebagai anak pertama grup tombol
   (position: relative); tombol aktif ditandai aria-pressed="true" atau aria-current. */
const SlidingIndicator = ({ color, radius = 0 }) => {
  const indicatorRef = useRef(null);

  // Tanpa deps: posisi tombol bisa berubah saat label atau urutannya berubah
  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    const group = indicator.parentElement;
    const activeButton = group.querySelector(':scope > [aria-pressed="true"], :scope > [aria-current]');
    if (!activeButton) {
      indicator.style.width = "0px";
      return;
    }

    const positionIndicator = () => {
      indicator.style.transform = `translate(${activeButton.offsetLeft}px, ${activeButton.offsetTop}px)`;
      indicator.style.width = `${activeButton.offsetWidth}px`;
      indicator.style.height = `${activeButton.offsetHeight}px`;
    };
    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(group);
    observer.observe(activeButton);
    return () => observer.disconnect();
  });

  return (
    <span
      ref={indicatorRef}
      aria-hidden="true"
      className="jc-sliding-indicator"
      style={{ position: "absolute", top: 0, left: 0, padding: 0, pointerEvents: "none", background: color, borderRadius: radius }}
    />
  );
};

export default SlidingIndicator;
