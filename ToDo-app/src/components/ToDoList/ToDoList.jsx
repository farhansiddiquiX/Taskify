import React, { useState, useEffect } from "react";
import "./ToDoList.css";
import axios from "axios";
axios.defaults.withCredentials = true;
const ToDoList = ({ user, setUser }) => {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState("all");
  const [editText, setEditText] = useState("");
  const [disabledBtn, setDisabledBtn] = useState(false);
  const now = new Date();
  const friendlyDate = now.toLocaleString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/tasks")
      .then((res) => setTasks(res.data.map((t) => ({ ...t, edit: false }))))
      .catch((err) => console.error(err));
  }, []);

  const handleLogout = () => {
    axios
      .post("http://localhost:5000/logout")
      .then((res) => {
        if (res.data.success) {
          setTasks([]);
          setUser(null);
        }
      })
      .catch((err) => console.error(err));
  };

  const AddTask = () => {
    const newTasks = tasks.map((item) => ({ ...item, edit: false }));
    setTasks(newTasks);
    if (task.trim() === "") return;
    axios
      .post("http://localhost:5000/tasks", {
        text: task,
        completed: false,
        date: friendlyDate,
      })
      .then((res) => {
        setTasks((prev) => [
          ...prev,
          { text: task, completed: false, date: friendlyDate, edit: false },
        ]);
        setTask("");
        setDisabledBtn(false);
      })
      .catch((err) => console.error(err));
  };

  const handleDelete = (index) => {
    const taskToDelete = tasks[index];
    axios
      .delete(`http://localhost:5000/tasks/${taskToDelete.id}`)
      .then(() => setTasks(tasks.filter((item, i) => i !== index)))
      .catch((err) => console.error(err));
  };

  const handleCheck = (index) => {
    const newTasks = [...tasks];
    const updated = {
      ...newTasks[index],
      completed: !newTasks[index].completed,
    };
    newTasks[index] = updated;
    setTasks(newTasks);
    axios
      .put(`http://localhost:5000/tasks/${updated.id}`, updated)
      .catch((err) => console.error(err));
  };

  const handleEdit = (i) => {
    setEditText(tasks[i].text);
    const newTasks = [...tasks];
    newTasks[i].edit = true;
    setTasks(newTasks);
    setDisabledBtn(true);
  };

  const onSave = (i) => {
    if (editText.trim() === "") return;
    const newTasks = [...tasks];
    newTasks[i].text = editText;
    newTasks[i].edit = false;
    axios
      .put(`http://localhost:5000/tasks/${newTasks[i].id}`, newTasks[i])
      .then(() => {
        setTasks(newTasks);
        setDisabledBtn(false);
      })
      .catch((err) => console.error(err));
  };
  const handleCancel = (i) => {
    const newTasks = [...tasks];
    newTasks[i].edit = false;
    setTasks(newTasks);
    setDisabledBtn(false);
  };
  const displayedTasks = tasks.filter((t) =>
    tab === "all" ? true : tab === "pending" ? !t.completed : t.completed,
  );

  return (
    <div className="main-cont">
      <div className="nav">
        <h5>Taskify</h5>
        <div className="user-info">
          <span>Hi, {user.username}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
      <div className="todo-cont">
        <h2>Your To-Do List</h2>

        <div className="form-cont">
          <input
            type="text"
            placeholder="Add New Task"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
          <button onClick={AddTask}>Add +</button>
        </div>

        <div className="tabs">
          <button
            className={tab === "all" ? "active" : ""}
            onClick={() => setTab("all")}
          >
            All
          </button>
          <button
            className={tab === "pending" ? "active" : ""}
            onClick={() => setTab("pending")}
          >
            Pending
          </button>
          <button
            className={tab === "completed" ? "active" : ""}
            onClick={() => setTab("completed")}
          >
            Completed
          </button>
        </div>

        {displayedTasks.length === 0 && <p className="text">No tasks here</p>}
        {displayedTasks.map((t, index) => (
          <div
            key={index}
            className="Task-Cont"
            style={{ backgroundColor: t.completed ? "#715ce7" : "white" }}
          >
            <div>
              <input
                type="checkbox"
                className={t.edit ? "hide" : ""}
                checked={t.completed}
                onChange={() => handleCheck(tasks.indexOf(t))}
              />
            </div>
            <div className="task-det">
              {t.edit ? (
                <>
                  <input
                    className="edittext"
                    type="text"
                    value={editText}
                    onChange={(e) => {
                      setEditText(e.target.value);
                    }}
                  />
                  <br />
                  <button id="save" onClick={() => onSave(tasks.indexOf(t))}>
                    Save
                  </button>
                  <button onClick={() => handleCancel(tasks.indexOf(t))}>
                    Cancel
                  </button>
                </>
              ) : (
                <h3
                  style={{
                    textDecoration: t.completed ? "line-through" : "none",
                  }}
                >
                  {t.text}
                </h3>
              )}
              <h4>Added on : {t.date}</h4>
              <button
                id="edit"
                className={`${t.completed ? "hide" : ""} ${t.edit ? "hide" : ""}`}
                onClick={() => handleEdit(tasks.indexOf(t))}
                disabled={disabledBtn}
              >
                Edit
              </button>
              <button
                id="delete"
                className={t.edit ? "hide" : ""}
                onClick={() => handleDelete(tasks.indexOf(t))}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToDoList;
