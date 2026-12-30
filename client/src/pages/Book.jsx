import { useContext, useState } from "react";
import { AuthContext } from "../authContext";
import useFetch from "../useFetch";
import Navbar from "../components/Navbar";

// Printing before the photos arrive would leave blank boxes in the PDF.
const waitForImages = () =>
  Promise.all(
    Array.from(document.images, (img) =>
      img.complete
        ? null
        : new Promise((done) => {
            img.onload = img.onerror = done;
          })
    )
  );

const Book = () => {
  const { user } = useContext(AuthContext);
  const { data, loading, error } = useFetch(`/entries/author/${user._id}`);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [busy, setBusy] = useState(false);

  const trips = data
    .filter((trip) => !onlyFavorites || trip.favorite)
    .sort((a, b) => a.date.localeCompare(b.date));

  const print = async () => {
    setBusy(true);
    await waitForImages();
    setBusy(false);
    window.print();
  };

  return (
    <>
      <Navbar />
      <main className="page narrow">
        <div className="no-print book-tools">
          <label>
            <input
              type="checkbox"
              checked={onlyFavorites}
              onChange={(e) => setOnlyFavorites(e.target.checked)}
            />{" "}
            Favorites only
          </label>
          <button type="button" className="btn" onClick={print} disabled={busy || !trips.length}>
            {busy ? "Loading photos..." : "Save as PDF"}
          </button>
          <p className="hint">In the print window, choose “Save as PDF”.</p>
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        {loading ? (
          <p className="note">Loading...</p>
        ) : !trips.length ? (
          !error && <p className="note">No trips to put in the book.</p>
        ) : (
          <>
            <h1 className="book-title">{user.username}'s travel book</h1>
            {trips.map((trip) => (
              <article className="book-trip" key={trip._id}>
                <h2>{trip.title}</h2>
                <p className="meta">{trip.date} · {trip.location}</p>
                {trip.photos?.length > 0 && (
                  <div className="book-photos">
                    {trip.photos.map((url) => <img key={url} src={url} alt="" />)}
                  </div>
                )}
                <p className="story">{trip.text}</p>
              </article>
            ))}
          </>
        )}
      </main>
    </>
  );
};

export default Book;
