import React, { useState, useEffect, useRef } from "react";
import ConfirmModal from "./ConfirmModal";

function TodoList({ todos, fetchTodos }) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [recentlyDeleted, setRecentlyDeleted] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState(null);
  const [filter, setFilter] = useState("All");

  const listRef = useRef(null);
  const prevLength = useRef(todos.length);


  useEffect(() => {
    if (todos.length > prevLength.current && listRef.current) {
      listRef.current.scrollTop = 0;
    }
    prevLength.current = todos.length;
  }, [todos]);

  
  const confirmDelete = (todo) => {
    setTodoToDelete(todo);
    setShowModal(true);
  };

  
  const handleDeleteConfirmed = async () => {
    if (!todoToDelete) return;
    setRecentlyDeleted(todoToDelete);
    try {
      await fetch(`http://localhost:5000/api/todos/${todoToDelete.id}`, {
        method: "DELETE",
      });
      fetchTodos();
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setShowModal(false);
      setTodoToDelete(null);
    }
  };


  const handleUndo = async () => {
    if (!recentlyDeleted) return;
    const { id, ...rest } = recentlyDeleted;
    rest.completed = rest.completed || false;
    try {
      await fetch(`http://localhost:5000/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rest),
      });
      setRecentlyDeleted(null);
      fetchTodos();
    } catch (err) {
      console.error("Undo failed", err);
    }
  };

  
  const toggleComplete = async (todo) => {
    try {
      await fetch(`http://localhost:5000/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...todo, completed: !todo.completed }),
      });
      fetchTodos();
    } catch (err) {
      console.error("Toggle complete failed", err);
    }
  };


  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description || "");
    setEditDeadline(todo.deadline || "");
  };


  const saveEdit = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          deadline: editDeadline,
        }),
      });
      setEditingId(null);
      fetchTodos();
    } catch (err) {
      console.error("Edit failed", err);
    }
  };

  
  const clearAll = async () => {
    if (!window.confirm("Clear all todos?")) return;
    try {
      await fetch("http://localhost:5000/api/todos", { method: "DELETE" });
      fetchTodos();
    } catch (err) {
      console.error("Clear all failed", err);
    }
  };

  
  const filteredTodos = todos.filter((todo) => {
    if (filter === "Active") return !todo.completed;
    if (filter === "Completed") return todo.completed;
    return true;
  });

 
  filteredTodos.sort((a, b) => {
    const dateA = new Date(a.deadline || a.createdAt);
    const dateB = new Date(b.deadline || b.createdAt);
    return dateA - dateB;
  });

  const orderedTodos = [...filteredTodos].reverse();

  return (
    <div className="todo-container">

      {recentlyDeleted && (
        <div className="undo-container">
          <button className="btn undo-btn" onClick={handleUndo}>
            Undo Delete
          </button>
        </div>
      )}

     
      <div className="task-counter">
        Active: {todos.filter((t) => !t.completed).length} | Completed:{" "}
        {todos.filter((t) => t.completed).length} | Total: {todos.length}
      </div>
     <h2 className="todo-heading">Tasks</h2>
     
      <div className="filter-buttons">
        <button onClick={() => setFilter("All")}>All</button>
        <button onClick={() => setFilter("Active")}>Active</button>
        <button onClick={() => setFilter("Completed")}>Completed</button></div>
        <div>
        <button className="btn clear-btn" onClick={clearAll}>
          Clear All
        </button>
      </div>

     
      <ul className="todo-list" ref={listRef}>
        {orderedTodos.map((todo) => (
          <li
            key={todo.id}
            className={`todo-card ${todo.completed ? "completed" : ""}`}
          >
            {editingId === todo.id ? (
              <div className="edit-container">
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Title"
                />
                <input
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Description"
                />
                <input
                  type="date"
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                />
                <button
                  className="btn save-btn"
                  onClick={() => saveEdit(todo.id)}
                >
                  Save
                </button>
                <button
                  className="btn cancel-btn"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="todo-display">
                <div className="todo-info">
                  <strong>{todo.title}</strong>
                  {todo.description && <p>{todo.description}</p>}
                  {todo.deadline && (
                    <small className="deadline">
                      Deadline: {new Date(todo.deadline).toLocaleDateString()}
                    </small>
                  )}
                </div>

                <div className="todo-buttons">
                  <button
                    className="btn complete-btn"
                    onClick={() => toggleComplete(todo)}
                  >
                    {todo.completed ? "Mark Active" : "Complete"}
                  </button>
                  <button
                    className="btn update-btn"
                    onClick={() => startEdit(todo)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn delete-btn"
                    onClick={() => confirmDelete(todo)}
                  >
                    Delete
                  </button>
                  {todo.createdAt && (
                    <span className="todo-timestamp">
                      Created: {new Date(todo.createdAt).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      
      {showModal && (
        <ConfirmModal
          message="Are you sure you want to delete this todo?"
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default TodoList;

