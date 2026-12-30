import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import axios from "../axios";

const FavoriteButton = ({ id, favorite, onChange }) => {
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      const res = await axios.put(`/entries/${id}`, { favorite: !favorite });
      onChange(res.data);
    } catch (err) {
      console.error("Could not update favorite:", err);
    }
    setBusy(false);
  };

  return (
    <button
      type="button"
      className={favorite ? "star on" : "star"}
      onClick={toggle}
      disabled={busy}
      aria-pressed={Boolean(favorite)}
      aria-label="Favorite"
      title={favorite ? "Remove from favorites" : "Add to favorites"}
    >
      <FontAwesomeIcon icon={faStar} />
    </button>
  );
};

export default FavoriteButton;
