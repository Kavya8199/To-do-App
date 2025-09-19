const express = require("express");
const cors = require("cors");
const { getTodos, addTodo, updateTodo, deleteTodo, clearAllTodos } = require("./controllers/todoController");
const app = express();
const PORT = 5000;
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Todo backend server is running!");
});
app.get("/api/todos", getTodos);
app.post("/api/todos", addTodo);
app.put("/api/todos/:id", updateTodo);
app.delete("/api/todos/:id", deleteTodo);
app.delete("/api/todos/clear-all", clearAllTodos); 
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
