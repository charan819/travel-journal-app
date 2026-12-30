import axios from "axios";

// Plain axios on purpose: Cloudinary rejects cross-origin requests that carry
// credentials, which our API instance does.
const uploadImage = async (file) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "upload");

  const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
  const res = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    data
  );
  return res.data.secure_url;
};

export default uploadImage;
