import "./App.css";
import Login from "./components/Login/Login";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Register from "./components/Register/Register";
import ToDoList from "./components/ToDoList/ToDoList";
import { useState, useEffect } from "react";
function App() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    axios
      .get("http://localhost:5000/check-session", { withCredentials: true })
      .then((res) => {
        if (res.data.loggedIn) setUser(res.data.user);
      });
  }, []);
  return (
    <>
      <Router>
        <Routes>
          <Route
            path="/login"
            element={
              !user ? <Login setUser={setUser} /> : <Navigate to="/taskify" />
            }
          />
          <Route
            path="/register"
            element={!user ? <Register /> : <Navigate to="/taskify" />}
          />
          <Route
            path="/taskify"
            element={
              user ? (
                <ToDoList setUser={setUser} user={user} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="*"
            element={<Navigate to={user ? "/taskify" : "/login"} />}
          />
        </Routes>
      </Router>
    </>
  );
}

export default App;
