import React, { useState } from "react";
import Navbar from "../components/Navbar";
import { faPlusCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import axios from "../axios";
import uploadImage from "../uploadImage";
import usePreviews from "../usePreviews";


function Register() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [preview] = usePreviews(files);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState({});

  const handleChange = (e) => {
    setInfo((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const profilePicture = files[0] ? await uploadImage(files[0]) : "";

      await axios.post("/users/register", { ...info, profilePicture });
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || "Registration failed");
      setBusy(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="page auth">
        <div className="panel">
          <h1>Join Us</h1>

          <form className="form" onSubmit={handleSubmit}>
            <div className="avatar">
              <img
                src={preview || `${process.env.PUBLIC_URL}/logo192.png`}
                alt=""
              />

              <div className="txt_field_img">
                <label htmlFor="file">
                  Image
                  <FontAwesomeIcon className="icon" icon={faPlusCircle} />
                </label>
                <input
                  type="file"
                  id="file"
                  accept="image/*"
                  onChange={(e) => setFiles(Array.from(e.target.files))}
                  style={{ display: "none" }}
                />
              </div>
            </div>

            <div className="formInput">
              <div className="txt_field">
                <input
                  type="text"
                  placeholder="username"
                  id="username"
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="txt_field">
                <input
                  type="email"
                  placeholder="email"
                  id="email"
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="txt_field">
                <input
                  type="password"
                  placeholder="password"
                  id="password"
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && <p className="error" role="alert">{error}</p>}

            <button className="btn" type="submit" disabled={busy}>
                Register
              </button>
            <div className="switch">
              <p>
                Already Registered? <Link to="/login">Login</Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

export default Register;