import axios from "axios";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";
axios.defaults.withCredentials = true;
const Login = ({ setUser }) => {
  const [LoginData, setLoginData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginData({ ...LoginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5000/login", LoginData, {
        withCredentials: true,
      });
      alert(res.data.message);
      if (res.data.success) {
        setUser(res.data.user);
      }
    } catch (err) {
      if (err.response) {
        alert(err.response.data.message);
      } else {
        alert("Something Went Wrong!");
      }
    }
  };

  return (
    <div className="main">
      <div className="login-div">
        <h2>Login</h2>
        <form onSubmit={handleLogin} className="login-form">
          <input
            type="text"
            name="username"
            value={LoginData.username}
            onChange={handleChange}
            placeholder="Enter your Username"
            minLength={4}
            maxLength={25}
            required
          />
          <input
            type="password"
            name="password"
            value={LoginData.password}
            onChange={handleChange}
            placeholder="Enter Password"
            required
          />
          <button type="submit">Login</button>
        </form>
        <p>
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
