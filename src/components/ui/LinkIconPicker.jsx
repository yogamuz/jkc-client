import { useRef, useState } from "react";
import { centerCrop, makeAspectCrop } from "react-image-crop";
import { Camera, Trash2 } from "lucide-react";
import CropAvatarModal from "./sidebar/CropAvatarModal";
import { uploadSiteLinkIcon } from "../../services/siteService";

// Banyak SVG tidak punya width/height sehingga tampil 0px di jendela crop; ukurannya diisi dari viewBox
const svgToDataUrl = (text) => {
  const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  const box = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
  const w = box[2] || parseFloat(svg.getAttribute("width"));
  const h = box[3] || parseFloat(svg.getAttribute("height"));
  if (w > 0 && h > 0) {
    if (!box[2]) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const scale = 320 / Math.max(w, h);
    svg.setAttribute("width", w * scale);
    svg.setAttribute("height", h * scale);
  }
  return `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
};

// SVG aman diterima di sini: cropConfirm menggambarnya ulang jadi PNG, file mentahnya tidak pernah dikirim
const LinkIconPicker = ({ iconUrl, onChange, disabled, buttonStyle, children }) => {
  const fileRef = useRef(null);
  const imgRef = useRef(null);
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pickFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setCrop(undefined);
    const reader = new FileReader();
    const isSvg = file.type === "image/svg+xml";
    reader.onload = () => setImgSrc(isSvg ? svgToDataUrl(reader.result) : reader.result);
    reader.onerror = () => setError("Gambar tidak bisa dibaca.");
    if (isSvg) reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const onImageLoad = ({ currentTarget: { width, height } }) => {
    const size = Math.min(width, height) * 0.9;
    setCrop(centerCrop(makeAspectCrop({ unit: "px", width: size }, 1, width, height), width, height));
  };

  const cropConfirm = async () => {
    const img = imgRef.current;
    if (loading || !img || !crop?.width || !crop.height) return;

    setLoading(true);
    setError("");
    try {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const scaleX = img.naturalWidth / img.width;
      const scaleY = img.naturalHeight / img.height;
      canvas.getContext("2d").drawImage(
        img,
        crop.x * scaleX, crop.y * scaleY, crop.width * scaleX, crop.height * scaleY,
        0, 0, size, size,
      );
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Ikon gagal dipotong.");
      const result = await uploadSiteLinkIcon(new File([blob], "link-icon.png", { type: "image/png" }));
      onChange(result.iconUrl);
      setImgSrc("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.4rem" }}>
      {iconUrl && (
        <img src={iconUrl} alt="" width={28} height={28} style={{ borderRadius: "50%", objectFit: "cover" }} />
      )}
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={pickFile} hidden />
      <div className={iconUrl ? "jc-join" : undefined} style={{ "--jc-join-border": buttonStyle.color }}>
        <button
          type="button"
          title={iconUrl ? "GANTI IKON" : "UPLOAD IKON"}
          aria-label={iconUrl ? "GANTI IKON" : "UPLOAD IKON"}
          disabled={disabled}
          style={{ ...buttonStyle, minHeight: 28 }}
          onClick={() => fileRef.current?.click()}
        >
          <Camera size={14} aria-hidden="true" />
        </button>
        {iconUrl && (
          <button
            type="button"
            title="HAPUS IKON"
            aria-label="HAPUS IKON"
            disabled={disabled}
            style={{ ...buttonStyle, minHeight: 28, color: "#ff6b6b" }}
            onClick={() => onChange("")}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      {children}
      {!imgSrc && error && <span role="alert">{error}</span>}
      {imgSrc && (
        <CropAvatarModal
          imgSrc={imgSrc}
          imgRef={imgRef}
          crop={crop}
          setCrop={setCrop}
          onImageLoad={onImageLoad}
          onImageError={() => setError("Format gambar tidak bisa dibuka.")}
          onConfirm={cropConfirm}
          onCancel={() => { setImgSrc(""); setError(""); }}
          loading={loading}
          disableCancel={loading}
          confirmDisabled={!crop?.width}
          error={error}
          title="CROP IKON"
        />
      )}
    </div>
  );
};

export default LinkIconPicker;
