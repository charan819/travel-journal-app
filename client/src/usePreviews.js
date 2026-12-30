import { useEffect, useState } from "react";

// Object URLs for the chosen files, released when the choice changes.
const usePreviews = (files) => {
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  return urls;
};

export default usePreviews;
