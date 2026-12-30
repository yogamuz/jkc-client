import { useEffect, useRef } from "react";

// Halaman publik di dalam preview dashboard (iframe): tinggi bingkai mengikuti isi,
// supaya tidak ada scroll di dalamnya. Di luar iframe tidak melakukan apa-apa.
const usePreviewFrame = () => {
  const contentRef = useRef(null);

  useEffect(() => {
    const frame = window.frameElement;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.target.offsetHeight;
      // 0 = halaman ini sedang disembunyikan karena pindah halaman
      if (height) frame.style.height = `${height + 2}px`; // + border atas & bawah
    });
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  return contentRef;
};

export default usePreviewFrame;
