
const list = document.getElementById('list');
const form = document.getElementById('form');
const titleInput = document.getElementById('title');

const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const pendingTasks = document.getElementById('pendingTasks');

const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');

const submitBtn = document.getElementById('submitBtn');
const cancelEdit = document.getElementById('cancelEdit');

let tasks = [];
let currentFilter = 'all';
let editingId = null;

// ==============================
// API REQUESTS
// ==============================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        let message = 'Une erreur est survenue.';
        try {
            const data = await response.json();
            message = data.error || message;
        } catch (_) {}
        throw new Error(message);
    }

    if (response.status === 204) return null;

    return response.json();
}

// ==============================
// LOAD TASKS
// ==============================

async function loadTasks() {
    try {
        tasks = await apiRequest('/api/tasks');
        renderDashboard();
    } catch (error) {
        console.error(error);
        alert('Impossible de charger les tâches. Vérifie que le serveur fonctionne.');
    }
}

// ==============================
// DASHBOARD STATISTICS
// ==============================

function renderDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.done).length;
    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    renderTasks();
}

// ==============================
// DISPLAY TASKS
// ==============================

function renderTasks() {
    list.innerHTML = '';

    const search = searchInput.value.trim().toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search);

        const matchesFilter =
            currentFilter === 'all' ||
            (currentFilter === 'completed' && task.done) ||
            (currentFilter === 'pending' && !task.done);

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement('li');

        if (task.done) li.classList.add('done');

        // Task title and checkbox
        const taskMain = document.createElement('div');
        taskMain.className = 'task-main';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.setAttribute('aria-label', 'Marquer la tâche comme terminée');

        checkbox.addEventListener('change', () => {
            updateTask(task.id, { done: checkbox.checked });
        });

        const span = document.createElement('span');
        span.textContent = task.title;

        taskMain.append(checkbox, span);

        // Task status
        const status = document.createElement('span');
        status.className = task.done
            ? 'status completed'
            : 'status pending';

        status.textContent = task.done
            ? 'Terminée'
            : 'En attente';

        // Action buttons
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editButton = document.createElement('button');
        editButton.className = 'edit-btn';
        editButton.textContent = 'Modifier';
        editButton.addEventListener('click', () => startEditing(task));

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-btn';
        deleteButton.textContent = 'Supprimer';
        deleteButton.addEventListener('click', () => deleteTask(task.id));

        actions.append(editButton, deleteButton);

        li.append(taskMain, status, actions);
        list.appendChild(li);
    });

    emptyState.classList.toggle('hidden', filteredTasks.length > 0);

    taskCount.textContent =
        `${filteredTasks.length} tâche(s) affichée(s)`;
}

// ==============================
// ADD TASK
// ==============================

form.addEventListener('submit', async event => {
    event.preventDefault();

    const title = titleInput.value.trim();

    if (!title) {
        alert('Veuillez saisir un titre.');
        return;
    }

    try {
        if (editingId !== null) {
            await apiRequest(`/api/tasks/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title })
            });

            resetForm();
        } else {
            await apiRequest('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title })
            });
        }

        titleInput.value = '';
        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
});

// ==============================
// EDIT TASK
// ==============================

function startEditing(task) {
    editingId = task.id;
    titleInput.value = task.title;

    submitBtn.textContent = 'Enregistrer les modifications';
    cancelEdit.classList.remove('hidden');

    titleInput.focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetForm() {
    editingId = null;
    titleInput.value = '';
    submitBtn.textContent = '+ Ajouter une tâche';
    cancelEdit.classList.add('hidden');
}

cancelEdit.addEventListener('click', resetForm);

// ==============================
// UPDATE TASK
// ==============================

async function updateTask(id, changes) {
    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(changes)
        });

        await loadTasks();

    } catch (error) {
        alert(error.message);
        await loadTasks();
    }
}

// ==============================
// DELETE TASK
// ==============================

async function deleteTask(id) {
    const confirmed = confirm(
        'Voulez-vous vraiment supprimer cette tâche ?'
    );

    if (!confirmed) return;

    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: 'DELETE'
        });

        if (editingId === id) resetForm();

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// ==============================
// SEARCH
// ==============================

searchInput.addEventListener('input', renderTasks);

// ==============================
// FILTERS
// ==============================

function changeFilter(filter) {
    currentFilter = filter;

    document.querySelectorAll('.filter-btn').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.filter === filter
        );
    });

    document.querySelectorAll('.nav-link').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.filter === filter
        );
    });

    renderTasks();
}

document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => {
        changeFilter(button.dataset.filter);
    });
});

document.querySelectorAll('.nav-link').forEach(button => {
    button.addEventListener('click', () => {
        changeFilter(button.dataset.filter);
    });
});

// ==============================
// INITIALIZATION
// ==============================

loadTasks();
