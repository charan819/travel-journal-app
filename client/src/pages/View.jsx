import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faMapLocationDot,
  faCircleArrowLeft,
  faCircleArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "../components/Navbar";
import FavoriteButton from "../components/FavoriteButton";
import { EntriesMap } from "../components/Maps";
import useFetch from "../useFetch";
import axios from "../axios";

const Entry = ({ entry, onChange }) => {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [deleteError, setDeleteError] = useState("");
  const [pins] = useState(() => (entry.coords ? [entry] : []));
  const total = entry.photos?.length || 0;

  const move = (step) => setSlide((slide + step + total) % total);

  const handleDelete = async () => {
    if (!window.confirm("Delete this entry? This cannot be undone.")) return;
    try {
      await axios.delete(`/entries/${entry._id}`);
      localStorage.removeItem(`draft:${entry.author}:${entry._id}`);
      navigate("/");
    } catch (err) {
      console.error("Error deleting entry:", err);
      setDeleteError(err.response?.data?.message || "Could not delete the entry");
    }
  };

  return (
    <article className="panel entry">
      <div className="entry-head">
        <h1>{entry.title}</h1>
        <FavoriteButton id={entry._id} favorite={entry.favorite} onChange={onChange} />
      </div>
      <p className="meta">
        <FontAwesomeIcon icon={faCalendar} /> {entry.date}
        {"  "}
        <FontAwesomeIcon icon={faMapLocationDot} /> {entry.location}
      </p>
      {entry.tags?.length > 0 && (
        <div className="tags">
          {entry.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
        </div>
      )}

      {total > 0 && (
        <div className="slides">
          <img src={entry.photos[slide]} alt="entry" />
          {total > 1 && (
            <div className="arrows">
              <button type="button" onClick={() => move(-1)} aria-label="Previous photo">
                <FontAwesomeIcon icon={faCircleArrowLeft} />
              </button>
              <span>{slide + 1} / {total}</span>
              <button type="button" onClick={() => move(1)} aria-label="Next photo">
                <FontAwesomeIcon icon={faCircleArrowRight} />
              </button>
            </div>
          )}
        </div>
      )}

      <p className="story">{entry.text}</p>
      {pins.length > 0 && <EntriesMap entries={pins} className="map-mini" />}

      {deleteError && <p className="error" role="alert">{deleteError}</p>}
      <div className="actions">
        <Link className="btn" to={`/edit/${entry._id}`}>Edit</Link>
        <button type="button" className="btn danger" onClick={handleDelete}>Delete</button>
      </div>
    </article>
  );
};

const View = () => {
  const { id } = useParams();
  const { data, setData, loading, error } = useFetch(`/entries/${id}`);

  return (
    <>
      <Navbar />
      <main className="page narrow">
        {loading ? (
          <p className="note">Loading...</p>
        ) : error ? (
          <p className="error" role="alert">{error}</p>
        ) : (
          <Entry key={data._id} entry={data} onChange={setData} />
        )}
      </main>
    </>
  );
};

export default View;
