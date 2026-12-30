import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../authContext";
import axios from "../axios";
import { clearAllDrafts } from "../drafts";

const UserMenu = () => {
  const navigate = useNavigate();
  const { user, dispatch } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on a click elsewhere or on Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (!ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const logout = async () => {
    try {
      await axios.post("/users/logout");
    } catch (err) {
      console.error("Logout failed:", err);
    }
    clearAllDrafts();
    dispatch({ type: "LOGOUT" });
    navigate("/");
  };

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {user.profilePicture ? (
          <img className="avatar-small" src={user.profilePicture} alt="" />
        ) : (
          <span className="avatar-small">{user.username[0]}</span>
        )}
        {user.username} ▾
      </button>
      {open && (
        <div className="dropdown">
          <Link to="/profile" onClick={() => setOpen(false)}>Profile settings</Link>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
