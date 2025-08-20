const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const session = require("express-session");

const app = express();
const port = 5000;
//Frontend Port Setup
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
//  Session Setup
app.use(
  session({
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 2,
    },
  })
);

// MySql connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "todo_db",
});

db.connect((err) => {
  if (err) console.log("DB connection error:", err);
  else console.log("Connected to MySQL");
});

// Register endpoint
app.post("/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All Fields are Required!" });
  }

  const checkq = "select * from users where username=? or email = ?";
  db.query(checkq, [username, email], (err, results) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .json({ success: false, message: "Database Error !" });
    }
    if (results.length > 0) {
      let usernameExists = false;
      let emailExists = false;

      for (let row of results) {
        if (row.username === username) {
          usernameExists = true;
        }
        if (row.email === email) {
          emailExists = true;
        }
      }

      if (usernameExists && emailExists) {
        return res.status(400).json({
          success: false,
          message: "Username and Email Already Exists",
        });
      } else if (usernameExists) {
        return res
          .status(400)
          .json({ success: false, message: "Username Already Exists" });
      } else if (emailExists) {
        return res
          .status(400)
          .json({ success: false, message: "Email Already Exists" });
      }
    } else {
      const q = "insert into users (username, email, password) values (?,?,?)";
      db.query(q, [username, email, password], (err, result) => {
        if (err) {
          console.log(err);
          return res
            .status(500)
            .json({ success: false, message: "Database Error !" });
        } else {
          res.json({ success: true, message: "Registered SuccessFully!" });
        }
      });
    }
  });
});
//Login Endpoint
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields required" });
  }
  const sql = "select * from users where username = ?";
  db.query(sql, [username], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "database Error!" });
    }
    if (results.length === 0) {
      return res.status(401).json({ message: "User Not Found!" });
    } else {
      const user = results[0];
      if (user.password === password) {
        req.session.user = {
          id: user.id,
          username: user.username,
          email: user.email,
        };

        return res.json({
          success: true,
          message: "Login SuccessFul",
          user: req.session.user,
        });
      } else {
        return res
          .status(401)
          .json({ success: false, message: "Invalid password" });
      }
    }
  });
});
//Fetch Tasks of Logged in Users
app.get("/tasks", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });

  const sql = "select * from tasks where user_id = ?";
  db.query(sql, [req.session.user.id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database Error!" });
    res.json(results);
  });
});
//Store Tasks of Logged in Users
app.post("/tasks", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });

  const { text, completed, date } = req.body;
  const sql =
    "insert into tasks (user_id, text, completed, date) values (?,?,?,?)";
  db.query(sql, [req.session.user.id, text, completed, date], (err, result) => {
    if (err) return res.status(500).json({ message: "Database Error" });
    res.json({ success: true, taskId: result.insertId });
  });
});
//Update tasks info for logged in users
app.put("/tasks/:id", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });
  const { text, completed } = req.body;
  const sql = "update tasks set text=?, completed=? where id=? and user_id=?";
  db.query(
    sql,
    [text, completed, req.params.id, req.session.user.id],
    (err) => {
      if (err) {
        return res.status(500).json({ message: "Database Error!" });
      } else {
        res.json({ success: true });
      }
    }
  );
});
//Delete Tasks on Backend
app.delete("/tasks/:id", (req, res) => {
  if (!req.session.user)
    return res.status(401).json({ message: "Not logged in" });

  const sql = "delete from tasks where id=? and user_id=?";
  //First session id and then userid
  db.query(sql, [req.params.id, req.session.user.id], (err) => {
    if (err) return res.status(500).json({ message: "Database Error!" });
    res.json({ success: true });
  });
});
//Check if session is active
app.get("/check-session", (req, res) => {
  if (req.session.user) {
    res.json({ loggedIn: true, user: req.session.user });
  } else {
    res.json({ loggedIn: false });
  }
});
//Logout Endpoint
app.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Logout error" });
    res.clearCookie("connect.sid");
    res.json({ success: true, message: "Logged out" });
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
