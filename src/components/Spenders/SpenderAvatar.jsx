import { Camera } from "lucide-react";
import CropAvatarModal from "../ui/sidebar/CropAvatarModal";
import useSpenderAvatarCrop from "./useSpenderAvatarCrop";
import { mono } from "./spenders.utils";

const SpenderAvatar = ({ s, rank, C, run, busy }) => {
  const {
    fileRef,
    imgRef,
    imgSrc,
    crop,
    setCrop,
    setCompletedCrop,
    pickFile,
    onImageLoad,
    closeCrop,
    cropConfirm,
  } = useSpenderAvatarCrop({ spenderId: s.id, run });

  return (
    <div style={{ textAlign: "center" }}>
      <div
        onClick={() => fileRef.current?.click()}
        title="Ganti avatar"
        style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          border: `2px solid ${C.yellow}`,
          background: s.avatar ? `url(${s.avatar}) center/cover` : C.trackBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: C.muted,
        }}
      >
        {!s.avatar && <Camera size={22} />}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={pickFile}
        style={{ display: "none" }}
      />
      {imgSrc && (
        <CropAvatarModal
          imgSrc={imgSrc}
          imgRef={imgRef}
          crop={crop}
          setCrop={setCrop}
          onImageLoad={onImageLoad}
          onComplete={(c) => setCompletedCrop(c)}
          onConfirm={cropConfirm}
          onCancel={closeCrop}
          loading={busy}
        />
      )}
      <div style={{ ...mono, fontSize: "0.6rem", color: C.muted, marginTop: 4 }}>
        #{rank}
      </div>
    </div>
  );
};

export default SpenderAvatar;
