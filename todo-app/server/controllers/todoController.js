const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "todos.json");


let todos = [];
let idCounter = 1;

if (fs.existsSync(dataFile)) {
  const fileData = fs.readFileSync(dataFile, "utf-8");
  todos = JSON.parse(fileData);
  idCounter = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
}


const saveTodos = () => {
  fs.writeFileSync(dataFile, JSON.stringify(todos, null, 2));
};


const getTodos = (req, res) => {
  res.json(todos);
};


const addTodo = (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  const newTodo = {
    id: idCounter++,
    title,
    description: description || "",
    completed: false,
    createdAt: new Date().toISOString()
  };

  todos.push(newTodo);
  saveTodos();
  res.status(201).json(newTodo);
};


const updateTodo = (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: "Todo not found" });

  todo.title = req.body.title ?? todo.title;
  todo.description = req.body.description ?? todo.description;
  todo.completed = req.body.completed ?? todo.completed;

  saveTodos();
  res.json(todo);
};


const deleteTodo = (req, res) => {
  const id = parseInt(req.params.id);
  todos = todos.filter(t => t.id !== id);

  saveTodos();
  res.json({ message: "Deleted successfully" });
};


const clearAllTodos = (req, res) => {
  todos = [];
  saveTodos();
  res.json({ message: "All todos cleared successfully" });
};

module.exports = { getTodos, addTodo, updateTodo, deleteTodo, clearAllTodos };
