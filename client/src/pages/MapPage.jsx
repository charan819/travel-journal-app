import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../authContext";
import useFetch from "../useFetch";
import Navbar from "../components/Navbar";
import { EntriesMap } from "../components/Maps";

const MapPage = () => {
  const { user } = useContext(AuthContext);
  const { data, loading, error } = useFetch(`/entries/author/${user._id}`);
  const pinned = useMemo(
    () =>
      data
        .filter((entry) => entry.coords)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data]
  );
  const [focus, setFocus] = useState(null);
  const [playing, setPlaying] = useState(false);

  // While playing, move to the next stop every few seconds.
  useEffect(() => {
    if (!playing) return;
    const next = pinned.findIndex((entry) => entry._id === focus?.id) + 1;
    const timer = setTimeout(
      () => {
        if (next < pinned.length) {
          setFocus({ id: pinned[next]._id });
        } else {
          setFocus(null);
          setPlaying(false);
        }
      },
      focus ? 4000 : 0
    );
    return () => clearTimeout(timer);
  }, [playing, focus, pinned]);

  const play = () => {
    setFocus(null);
    setPlaying(!playing);
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="map-head">
          <h1>Your journey</h1>
          {pinned.length > 1 && (
            <button type="button" className="btn" onClick={play}>
              {playing ? "Stop" : "▶ Play journey"}
            </button>
          )}
        </div>
        {loading ? (
          <p className="note">Loading...</p>
        ) : error ? (
          <p className="error" role="alert">{error}</p>
        ) : !pinned.length ? (
          // No map until there is something to show on it.
          <div className="panel empty-state">
            <p>No places pinned yet.</p>
            <p className="note">Open a trip, click Edit, then Add map pin.</p>
            <Link className="btn" to={data.length ? "/" : "/create"}>
              {data.length ? "Choose a trip" : "Add your first trip"}
            </Link>
          </div>
        ) : (
          <div className="map-layout">
            <ul className="places">
              {pinned.map((entry, i) => (
                <li key={entry._id} className={focus?.id === entry._id ? "active" : ""}>
                  <span className="stop">{i + 1}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setFocus({ id: entry._id });
                    }}
                  >
                    {entry.title}
                    <small>{entry.location} · {entry.date}</small>
                  </button>
                  <Link to={`/view/${entry._id}`}>Open</Link>
                </li>
              ))}
            </ul>
            <EntriesMap entries={pinned} focus={focus} route />
          </div>
        )}
      </main>
    </>
  );
};

export default MapPage;
