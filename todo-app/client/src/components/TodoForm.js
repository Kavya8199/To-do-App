import React, { useState } from "react";

function TodoForm({ fetchTodos }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTodo = {
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString()
    };

    try {
      await fetch("http://localhost:5000/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTodo),
      });
      setTitle("");
      setDescription("");
      fetchTodos();
      
    } catch (err) {
      console.error("Add todo failed", err);
    }
  };
  return (
    <form className="todo-form" onSubmit={handleAdd}>
     
      <input
        id="todo-title"
        name="title"
        type="text"
        placeholder="Enter Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        className="todo-input title-input"
      />
      <input
        id="todo-description"
        name="description"
        type="text"
        placeholder="Enter Description (......optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="todo-input description-input"
      />
      <button className="add-btn" type="submit">
        Add
      </button>
      
    </form>
  );
}

export default TodoForm;
