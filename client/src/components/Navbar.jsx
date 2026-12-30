import { useContext } from "react";
import UserMenu from "./UserMenu";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../authContext";

const Navbar = () => {
  const { user } = useContext(AuthContext);

  return (
    <nav className="nav">
      <Link to="/" className="logo">Reminisce</Link>
      <input type="checkbox" id="menu-bar" />
      <label htmlFor="menu-bar" aria-label="Menu">
        <FontAwesomeIcon icon={faBars} />
      </label>
      <ul>
        {user ? (
          <>
            <li><NavLink to="/" end>Home</NavLink></li>
            <li><NavLink to="/timeline">Timeline</NavLink></li>
            <li><NavLink to="/map">Map</NavLink></li>
            <li><NavLink to="/create">Create</NavLink></li>
            <li><UserMenu /></li>
          </>
        ) : (
          <>
            <li><NavLink to="/register">Register</NavLink></li>
            <li><NavLink to="/login">Login</NavLink></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
