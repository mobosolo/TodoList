class Task {
  constructor(id, description, completed = false, dueDate) {
    this.id = id;
    this.description = description;
    this.completed = completed;
    this.dueDate = dueDate;
  }
}

class TaskListManager {
  constructor() {
    this.tasks = [];
  }

  addTask(description) {
    const id = Date.now();
    const newTask = new Task(id, description, false);
    this.tasks.push(newTask);
    this.saveTasks();
    return newTask;
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.saveTasks();
  }

  toggleTaskCompleted(id) {
    const task = this.tasks.find((task) => task.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      return true;
    }
    return false;
  }

  saveTasks() {
    try {
      const tasksJson = JSON.stringify(this.tasks);
      localStorage.setItem("tasks", tasksJson);
      return true;
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      return false;
    }
  }

  loadTasks() {
    try {
      const tasksJson = localStorage.getItem("tasks");
      this.tasks = tasksJson ? JSON.parse(tasksJson) : [];
      return true;
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
      this.tasks = [];
      return false;
    }
  }
}

const taskManager = new TaskListManager();
const taskList = document.querySelector("#taskList");
const addButton = document.querySelector("#addButton");
const taskInput = document.querySelector("#taskInput");
const modal = document.querySelector("#taskModal");
const openModalBtn = document.querySelector("#openModalBtn");
const cancelButton = document.querySelector("#cancelButton");
// nouveaux selecteur pour la date
const dayNameDisplay = document.querySelector("#dayName");
const dayDetailsDisplay = document.querySelector("#dayDetails");
const prevDayBtn = document.querySelector("#prevDayBtn");
const nextDayBtn = document.querySelector("#nextDayBtn");

let currentDate = new Date();// date actuel

function updateDateDisplay() {
  // Options pour le nom du jour (ex: "Jeudi")
  const dayNameOptions = {
    weekday: "long",
  };

  // Options pour les détails (ex: "30 octobre 2025")
  const dayDetailsOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  // formatage et affichage
  const dayName = currentDate.toLocaleDateString("fr-FR", dayNameOptions);
  dayNameDisplay.textContent = dayName;

  const dayDetails = currentDate.toLocaleDateString("fr-FR", dayDetailsOptions);
  dayDetailsDisplay.textContent = dayDetails;
}

// Ouvrir le modal
openModalBtn.addEventListener("click", () => {
  modal.style.display = "block";
  taskInput.value = ""; // Réinitialise l'input
  taskInput.focus(); // Met le focus sur l'input
});

// Fermer le modal
function closeModal() {
  modal.style.display = "none";
}

// Fermer le modal si on clique en dehors
window.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

function renderTasks() {
  taskList.innerHTML = "";

  taskManager.tasks.forEach((task) => {
    const li = document.createElement("li");
    li.dataset.taskId = task.id; // <-- ajouté : permet de retrouver l'id via la délégation d'événements
    if (task.completed) li.classList.add("completed");

    li.innerHTML = `
            <input type="checkbox" ${task.completed ? "checked" : ""}>
            <span>${task.description}</span>
            <button class="delete-btn" aria-label="Supprimer la tâche">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path fill-rule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 013.878.512.75.75 0 11-.256 1.478l-.209-.035-1.005 13.07a3 3 0 01-2.991 2.77H8.084a3 3 0 01-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 01-.256-1.478A48.567 48.567 0 017.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 013.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 013.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 00-6 0v-.113c0-.794.609-1.428 1.364-1.452zm-.355 5.945a.75.75 0 10-1.5.058l.347 9a.75.75 0 101.499-.058l-.346-9zm5.48.058a.75.75 0 10-1.498-.058l-.347 9a.75.75 0 001.5.058l.345-9z" clip-rule="evenodd"/>
                </svg>
            </button>
        `;

    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener("change", () => {
      taskManager.toggleTaskCompleted(task.id);
      li.classList.toggle("completed");
    });

    const deleteBtn = li.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => {
      taskManager.deleteTask(task.id);
      renderTasks();
    });

    taskList.appendChild(li);
  });
}

function init() {
  taskManager.loadTasks();

  addButton.addEventListener("click", () => {
    const description = taskInput.value.trim();
    if (description !== "") {
      taskManager.addTask(description);
      taskInput.value = "";
      closeModal();
      renderTasks();
    }
  });

  // Ajouter la tâche avec la touche Entrée
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addButton.click();
    }
  });

  taskList.addEventListener("click", (event) => {
    const li = event.target.closest("li");
    if (!li) return;
    const taskId = parseInt(li.dataset.taskId);

    if (event.target.classList.contains("delete-btn")) {
      taskManager.deleteTask(taskId);
      renderTasks();
    }

    // 4. Vérifier le type de l'élément cliqué (bascule du statut)
    if (event.target.type === "checkbox") {
      taskManager.toggleTaskCompleted(taskId);
      renderTasks();
    }
  });
  renderTasks();
  updateDateDisplay();
}

document.addEventListener("DOMContentLoaded", init);
