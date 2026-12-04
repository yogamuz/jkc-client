import { useState, useRef } from "react";
import { centerCrop, makeAspectCrop } from "react-image-crop";
import { uploadSpenderAvatar } from "../../services/siteService";

// Logika pilih file -> crop -> upload avatar spender.
// `run` adalah wrapper busy/onSaved/onError milik SpenderCard.
const useSpenderAvatarCrop = ({ spenderId, run }) => {
  const fileRef = useRef(null);
  const imgRef = useRef(null);
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);

  const pickFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImgSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const onImageLoad = (e) => {
    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
    setCrop(
      centerCrop(
        makeAspectCrop({ unit: "%", width: 80 }, 1, width, height),
        width,
        height,
      ),
    );
  };

  const closeCrop = () => {
    setImgSrc("");
    setCompletedCrop(null);
  };

  const cropConfirm = () => {
    if (!completedCrop || !imgRef.current) return;
    run(async () => {
      const img = imgRef.current;
      const scaleX = img.naturalWidth / img.width;
      const scaleY = img.naturalHeight / img.height;
      const size = 300;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.getContext("2d").drawImage(
        img,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        size,
        size,
      );
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      );
      const file = new File([blob], "avatar.jpg", { type: "image/jpeg" });
      await uploadSpenderAvatar(spenderId, file);
      closeCrop();
    }, "Avatar diganti.");
  };

  return {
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
  };
};

export default useSpenderAvatarCrop;
