import { Link } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";

function Card({ entry, onChange, onTag }) {
  return (
    <article className="card">
      {entry.photos?.[0] ? (
        <img className="cover" src={entry.photos[0]} alt="" />
      ) : (
        <div className="cover empty">{entry.location}</div>
      )}
      <FavoriteButton id={entry._id} favorite={entry.favorite} onChange={onChange} />
      <div className="card-body">
        <h3>{entry.title}</h3>
        <p className="meta">{entry.location} · {entry.date}</p>
        <p className="excerpt">{entry.text}</p>
        {entry.tags?.length > 0 && (
          <div className="tags">
            {entry.tags.map((tag) => (
              <button type="button" className="chip" key={tag} onClick={() => onTag(tag)}>
                {tag}
              </button>
            ))}
          </div>
        )}
        <Link className="btn" to={`/view/${entry._id}`}>Read More</Link>
      </div>
    </article>
  );
}

export default Card;
