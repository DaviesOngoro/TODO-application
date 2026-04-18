const STORAGE_KEY = "todo-app.tasks";

const todoInput = document.getElementById("todoInput");
const addTodoBtn = document.getElementById("addTodoBtn");
const todoList = document.getElementById("todoList");

let tasks = loadTasks();

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (task) =>
        task &&
        typeof task.id === "number" &&
        typeof task.text === "string" &&
        typeof task.completed === "boolean"
    );
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  todoList.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.dataset.id = String(task.id);

    const taskButton = document.createElement("button");
    taskButton.type = "button";
    taskButton.className = "task-toggle";
    if (task.completed) taskButton.classList.add("completed");
    taskButton.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

    li.append(taskButton, deleteButton);
    todoList.appendChild(li);
  });
}

function addTask() {
  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    text,
    completed: false,
  });

  saveTasks();
  renderTasks();
  todoInput.value = "";
  todoInput.focus();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

addTodoBtn.addEventListener("click", addTask);

todoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTask();
});

todoList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const taskItem = target.closest("li");
  if (!taskItem) return;

  const id = Number(taskItem.dataset.id);
  if (!Number.isFinite(id)) return;

  if (target.classList.contains("delete-btn")) {
    deleteTask(id);
    return;
  }

  if (target.classList.contains("task-toggle")) {
    toggleTask(id);
  }
});

renderTasks();