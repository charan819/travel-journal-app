import { useState } from "react";

// OpenStreetMap's search service. It allows searches started by a person,
// not search-as-you-type, so this runs only on Enter or the button.
const SEARCH_URL = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=";

const PlaceSearch = ({ initial, onPick }) => {
  const [query, setQuery] = useState(initial || "");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const search = async () => {
    if (!query.trim() || busy) return;
    setBusy(true);
    setMessage("");
    setResults([]);
    try {
      const res = await fetch(SEARCH_URL + encodeURIComponent(query.trim()));
      if (!res.ok) throw new Error(res.status);
      const found = await res.json();
      setResults(found);
      if (!found.length) setMessage("No place found. Try another name.");
    } catch (err) {
      console.error("Place search failed:", err);
      setMessage("Search is not working. Click the map instead.");
    }
    setBusy(false);
  };

  const pick = (place) => {
    onPick({ lat: Number(place.lat), lng: Number(place.lon) });
    setResults([]);
  };

  return (
    <>
      <div className="place-search">
        <input
          aria-label="Search a place"
          placeholder="Search a place"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter searches here instead of saving the whole entry.
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
        />
        <button type="button" className="btn" onClick={search} disabled={busy}>
          {busy ? "..." : "Search"}
        </button>
      </div>
      {message && <p className="hint">{message}</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((place) => (
            <li key={place.place_id}>
              <button type="button" onClick={() => pick(place)}>
                {place.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default PlaceSearch;
