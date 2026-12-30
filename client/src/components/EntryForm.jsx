import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import uploadImage from "../uploadImage";
import usePreviews from "../usePreviews";
import { LocationPicker } from "./Maps";

const MAX_PHOTOS = 3;

const parseTags = (value) => [
  ...new Set(
    value
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
  ),
];

const Photo = ({ src, onRemove }) => (
  <div className="thumb">
    <img src={src} alt="" />
    <button type="button" onClick={onRemove} aria-label="Remove photo">
      <FontAwesomeIcon icon={faXmark} />
    </button>
  </div>
);

// Shared by the Create and Edit pages.
const EntryForm = ({ entry = {}, submitLabel, onSave }) => {
  const [info, setInfo] = useState({
    title: entry.title || "",
    location: entry.location || "",
    date: entry.date || "",
    text: entry.text || "",
  });
  const [tags, setTags] = useState((entry.tags || []).join(", "));
  const [coords, setCoords] = useState(entry.coords || null);
  const [showMap, setShowMap] = useState(Boolean(entry.coords));
  const [kept, setKept] = useState(entry.photos || []);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const previews = usePreviews(files);

  const handleChange = (e) => {
    setInfo((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleFiles = (e) => {
    const chosen = Array.from(e.target.files);
    e.target.value = "";
    if (kept.length + files.length + chosen.length > MAX_PHOTOS) {
      setError(`Choose at most ${MAX_PHOTOS} images`);
      return;
    }
    setError("");
    setFiles([...files, ...chosen]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const uploaded = await Promise.all(files.map(uploadImage));
      await onSave({
        ...info,
        tags: parseTags(tags),
        coords,
        photos: [...kept, ...uploaded],
      });
    } catch (err) {
      console.error("Saving the entry failed:", err);
      setError(err.response?.data?.message || "Could not save the entry");
      setBusy(false);
    }
  };

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <label htmlFor="title">Title</label>
      <input id="title" value={info.title} onChange={handleChange} placeholder="A morning in Kyoto" required />

      <div className="row">
        <div>
          <label htmlFor="location">Place</label>
          <input id="location" value={info.location} onChange={handleChange} placeholder="Kyoto, Japan" required />
        </div>
        <div>
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={info.date} onChange={handleChange} required />
        </div>
      </div>

      <label htmlFor="text">Your story</label>
      <textarea id="text" rows="8" value={info.text} onChange={handleChange} required />

      <label htmlFor="tags">Tags (separate with commas)</label>
      <input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="food, temples" />

      <label>Photos (up to {MAX_PHOTOS})</label>
      <div className="thumbs">
        {kept.map((url) => (
          <Photo key={url} src={url} onRemove={() => setKept(kept.filter((u) => u !== url))} />
        ))}
        {previews.map((url, i) => (
          <Photo key={url} src={url} onRemove={() => setFiles(files.filter((_, n) => n !== i))} />
        ))}
        {kept.length + files.length < MAX_PHOTOS && (
          <label htmlFor="file" className="thumb add" title="Add photos">
            <FontAwesomeIcon icon={faPlus} />
          </label>
        )}
      </div>
      <input id="file" type="file" accept="image/*" multiple onChange={handleFiles} hidden />

      <label>Map pin (optional)</label>
      {showMap ? (
        <>
          <p className="hint">Zoom in, then click the place.</p>
          <LocationPicker value={coords} onChange={setCoords} />
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setCoords(null);
              setShowMap(false);
            }}
          >
            Remove pin
          </button>
        </>
      ) : (
        <button type="button" className="btn ghost" onClick={() => setShowMap(true)}>
          Add map pin
        </button>
      )}

      {error && <p className="error" role="alert">{error}</p>}

      <button className="btn" type="submit" disabled={busy}>
        {busy ? "Saving..." : submitLabel}
      </button>
    </form>
  );
};

export default EntryForm;
