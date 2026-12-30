import { useContext, useState } from "react";
import { AuthContext } from "../authContext";
import axios from "../axios";
import uploadImage from "../uploadImage";
import usePreviews from "../usePreviews";
import Navbar from "../components/Navbar";

const Profile = () => {
  const { user, dispatch } = useContext(AuthContext);
  const [username, setUsername] = useState(user.username);
  const [picture, setPicture] = useState(user.profilePicture || "");
  const [files, setFiles] = useState([]);
  const [preview] = usePreviews(files);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);

    try {
      const profilePicture = files[0] ? await uploadImage(files[0]) : picture;
      const res = await axios.put("/users/me", {
        username,
        profilePicture,
        currentPassword,
        newPassword,
      });
      dispatch({ type: "UPDATE_USER", payload: res.data.details });
      setPicture(profilePicture);
      setFiles([]);
      setCurrentPassword("");
      setNewPassword("");
      setSaved(true);
    } catch (err) {
      console.error("Profile update failed:", err);
      setError(err.response?.data?.message || "Could not save your profile");
    }
    setBusy(false);
  };

  return (
    <>
      <Navbar />
      <main className="page auth">
        <div className="panel">
          <h1>Profile settings</h1>
          <form className="form" onSubmit={handleSubmit}>
            <div className="avatar">
              <img src={preview || picture || `${process.env.PUBLIC_URL}/logo192.png`} alt="" />
              <label htmlFor="file" className="chip">Change photo</label>
              <input
                id="file"
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              {(preview || picture) && (
                <button
                  type="button"
                  className="btn ghost"
                  style={{ alignSelf: "center" }}
                  onClick={() => {
                    setFiles([]);
                    setPicture("");
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>

            <label htmlFor="username">Username</label>
            <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />

            <label htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required={Boolean(newPassword)}
            />

            <label htmlFor="newPassword">New password (leave empty to keep it)</label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            {error && <p className="error" role="alert">{error}</p>}
            {saved && <p role="status">Saved.</p>}

            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </button>
          </form>
        </div>
      </main>
    </>
  );
};

export default Profile;
