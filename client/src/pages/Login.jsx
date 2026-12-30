import React, { useContext, useState } from "react";
import Navbar from "../components/Navbar";
import axios from "../axios"; // Using centralized axios config
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../authContext";

function Login() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");

  const { dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    dispatch({ type: "LOGIN_START" });

    try {
      const res = await axios.post("/users/login", credentials); // withCredentials handled by instance
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: res.data.details,
      });
      navigate("/");
    } catch (err) {
      const message =
        err.response?.data?.message || "An error occurred while logging in";
      setError(message);
      dispatch({ type: "LOGIN_FAILURE", payload: message });
    }
  };

  return (
    <>
      <Navbar />
      <main className="page auth">
        <div className="panel">
          <h1>Welcome Back!</h1>
          <form className="form" onSubmit={handleSubmit}>
            <div className="txt_field">
              <input
                type="text"
                placeholder="username"
                id="username"
                onChange={handleChange}
                className="lInput"
                required
              />
            </div>
            <div className="txt_field">
              <input
                type="password"
                placeholder="password"
                id="password"
                onChange={handleChange}
                className="lInput"
                required
              />
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn" type="submit">
                Login
              </button>
            <div className="switch">
              <p>
                Not registered? <Link to="/register">Register</Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

export default Login;
