import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faStar } from "@fortawesome/free-solid-svg-icons";
import Navbar from "../components/Navbar";
import Card from "../components/Card";
import useFetch from "../useFetch";
import { AuthContext } from "../authContext";

const KEYS = ["title", "location", "date", "text"];

const Home = () => {
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const { user } = useContext(AuthContext);
  const { data, setData, loading, error } = useFetch(`/entries/author/${user._id}`);

  const needle = query.trim().toLowerCase();
  const shown = data
    .filter((item) => !onlyFavorites || item.favorite)
    .filter(
      (item) =>
        KEYS.some((key) => item[key]?.toLowerCase().includes(needle)) ||
        item.tags?.some((tag) => tag.includes(needle))
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const replace = (updated) =>
    setData((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));

  return (
    <>
      <Navbar />
      <header className="hero">
        <h1>Explore</h1>
        <div className="search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search places, dates or tags"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          type="button"
          className={onlyFavorites ? "chip active" : "chip"}
          aria-pressed={onlyFavorites}
          onClick={() => setOnlyFavorites(!onlyFavorites)}
        >
          <FontAwesomeIcon icon={faStar} /> Favorites only
        </button>
      </header>

      <main className="page">
        {loading ? (
          <p className="note">Loading...</p>
        ) : error ? (
          <p className="error" role="alert">{error}</p>
        ) : !data.length ? (
          <p className="note">
            No trips yet. <Link to="/create">Add your first one</Link>
          </p>
        ) : !shown.length ? (
          <p className="note">Nothing matches.</p>
        ) : (
          <div className="grid">
            {shown.map((item) => (
              <Card key={item._id} entry={item} onChange={replace} onTag={setQuery} />
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Home;
