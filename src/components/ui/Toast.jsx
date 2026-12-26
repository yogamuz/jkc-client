import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useDataPageColors } from "../../constants/dataPage.constants";

/* Notif kecil di kanan atas. Teks kosong = tidak tampil. Sukses hilang sendiri setelah 3 detik;
   error tetap tampil sampai ditutup supaya tidak terlewat. */
const Toast = ({ text, error = false, onClose, top = "72px" }) => {
  const C = useDataPageColors();

  useEffect(() => {
    if (!text || error) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
    // onClose sengaja tidak ikut: fungsinya baru tiap render dan akan mengulang hitungan
  }, [text, error]);

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {text && (
          <motion.div
            key={text}
            role={error ? "alert" : "status"}
            className="jc-toast"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
            style={{ top, background: C.bg, color: C.text, borderColor: C.border }}
          >
            {error ? <CircleAlert size={16} color={C.magenta} aria-hidden="true" /> : <CircleCheck size={16} color={C.green} aria-hidden="true" />}
            <span>{text}</span>
            {error && (
              <button type="button" aria-label="Tutup" onClick={onClose} style={{ color: C.muted }}>
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  );
};

export default Toast;
