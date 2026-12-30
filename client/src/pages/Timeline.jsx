import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../authContext";
import useFetch from "../useFetch";
import Navbar from "../components/Navbar";

const Stat = ({ number, label }) => (
  <div className="stat">
    <strong>{number}</strong>
    <span>{label}</span>
  </div>
);

const Timeline = () => {
  const { user } = useContext(AuthContext);
  const { data, loading, error } = useFetch(`/entries/author/${user._id}`);

  const trips = [...data].sort((a, b) => b.date.localeCompare(a.date));
  const years = [...new Set(trips.map((trip) => trip.date.slice(0, 4)))];
  // "Kyoto" and "kyoto " count as one place.
  const places = new Set(trips.map((trip) => trip.location.trim().toLowerCase()));
  const photos = trips.reduce((sum, trip) => sum + (trip.photos?.length || 0), 0);

  return (
    <>
      <Navbar />
      <main className="page narrow">
        <h1>Timeline</h1>
        {loading ? (
          <p className="note">Loading...</p>
        ) : error ? (
          <p className="error" role="alert">{error}</p>
        ) : !trips.length ? (
          <p className="note">
            No trips yet. <Link to="/create">Add your first one</Link>
          </p>
        ) : (
          <>
            <div className="stats">
              <Stat number={trips.length} label="Trips" />
              <Stat number={places.size} label="Places" />
              <Stat number={photos} label="Photos" />
              <Stat number={trips.filter((t) => t.favorite).length} label="Favorites" />
            </div>
            <Link className="btn" to="/book">Make PDF book</Link>

            {years.map((year) => (
              <section key={year}>
                <h2 className="year">{year}</h2>
                <ol className="timeline">
                  {trips
                    .filter((trip) => trip.date.startsWith(year))
                    .map((trip) => (
                      <li key={trip._id}>
                        <Link to={`/view/${trip._id}`}>
                          {trip.photos?.[0] && <img src={trip.photos[0]} alt="" />}
                          <span>
                            <strong>{trip.title}</strong>
                            <small>{trip.date} · {trip.location}</small>
                          </span>
                        </Link>
                      </li>
                    ))}
                </ol>
              </section>
            ))}
          </>
        )}
      </main>
    </>
  );
};

export default Timeline;
