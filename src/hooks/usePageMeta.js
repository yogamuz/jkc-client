import { useEffect } from "react";
import { SITE_URL } from "../constants/seo";

const setHead = (selector, attr, value) =>
  document.head.querySelector(selector)?.setAttribute(attr, value);

// Samakan <head> dengan halaman yang sedang dibuka saat pindah halaman tanpa reload.
// Tag-nya sudah ada di index.html, jadi hanya nilainya yang diganti (tidak pernah dobel).
const usePageMeta = ({ title, description, path, noindex }) => {
  useEffect(() => {
    const url = SITE_URL + (path ?? window.location.pathname);
    document.title = title;
    setHead('meta[name="robots"]', "content", noindex ? "noindex" : "index, follow");
    setHead('link[rel="canonical"]', "href", url);
    setHead('meta[property="og:url"]', "content", url);
    setHead('meta[property="og:title"]', "content", title);
    if (description) {
      setHead('meta[name="description"]', "content", description);
      setHead('meta[property="og:description"]', "content", description);
    }
  }, [title, description, path, noindex]);
};

export default usePageMeta;
