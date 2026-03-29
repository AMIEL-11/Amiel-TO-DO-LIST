// --- 1. SETUP & ELEMENT SELECTION ---
const taskList = document.getElementById('task-list');
const addBtn = document.getElementById('add-btn');
const taskInput = document.getElementById('new-task-input');
const priorityInput = document.getElementById('priority-input');
const searchInput = document.getElementById('search');
const categoryButtons = document.querySelectorAll('.pill');
const clearHistoryBtn = document.getElementById('clear-history');

// Load tasks from browser memory or start empty
let tasks = JSON.parse(localStorage.getItem('zenTasks')) || [];
let currentFilter = 'all';

// Helper: Save current state to browser memory
function save() {
    localStorage.setItem('zenTasks', JSON.stringify(tasks));
}

// Helper: Send a system notification
function sendNotification(title, message) {
    if (!("Notification" in window)) return; 

    if (Notification.permission === "granted") {
        try {
            new Notification(title, {
                body: message,
                icon: "https://cdn-icons-png.flaticon.com"
            });
        } catch (e) {
            console.log("Notification failed:", e);
        }
    }
}

// --- 2. THE RENDERING ENGINE (The "Brain") ---
function renderTasks() {
    const searchText = searchInput.value.toLowerCase();
    taskList.innerHTML = '';

    // FILTER LOGIC
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchText);
        
        // If user is searching, show results from ALL categories/history
        if (searchText.length > 0) {
            return matchesSearch;
        }

        // Standard Tab Filtering
        if (currentFilter === 'all') return true; 
        if (currentFilter === 'done') return task.completed;
        // In Work/Personal tabs, only show active (not done) tasks
        return task.category === currentFilter && !task.completed;
    });

    // Generate HTML for each task
    filteredTasks.forEach((task) => {
        const realIndex = tasks.indexOf(task);
        const card = document.createElement('article');
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div style="flex-grow: 1; ${task.completed ? 'opacity: 0.5; text-decoration: line-through;' : ''}">
                <span class="priority-tag priority-${task.priority}">${task.priority}</span>
                <p style="font-weight: 500; margin: 5px 0;">${task.text}</p>
                <small style="color: #A69080; text-transform: capitalize;">${task.category}</small>
            </div>
            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                   style="accent-color: #9DB49B; width: 22px; height: 22px; cursor: pointer;" 
                   onclick="toggleTask(${realIndex})">
        `;
        taskList.appendChild(card);
    });

    // Update the visual counter
    document.getElementById('task-count').innerText = filteredTasks.length;
}

// --- 3. USER ACTIONS ---

// Check/Uncheck a task
window.toggleTask = function(index) {
    tasks[index].completed = !tasks[index].completed;
    
    if (tasks[index].completed) {
        sendNotification("Task Crushed! ✅", `Well done! You finished: ${tasks[index].text}`);
    }
    
    save();
    renderTasks();
};

// Add a new task
addBtn.addEventListener('click', () => {
    // Request notification permission when user interacts
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }

    if (taskInput.value.trim() === '') return;

    const newTask = {
        text: taskInput.value,
        priority: priorityInput.value,
        // If adding while on "All" or "Done", default to "work"
        category: (currentFilter === 'all' || currentFilter === 'done') ? 'work' : currentFilter,
        completed: false
    };

    tasks.push(newTask);
    save();
    taskInput.value = '';
    renderTasks();
});

// Category/Tab Switching
categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.getAttribute('data-filter');
        renderTasks();
    });
});

// Real-time Search
searchInput.addEventListener('input', renderTasks);

// Delete all finished tasks
if(clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm("Delete all completed tasks from history?")) {
            tasks = tasks.filter(t => !t.completed);
            save();
            renderTasks();
        }
    });
}

// --- 4. START THE APP ---
renderTasks();
