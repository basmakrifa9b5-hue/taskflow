const list = document.getElementById('list');
const form = document.getElementById('form');
const titleInput = document.getElementById('title');

async function load() {
  const tasks = await (await fetch('/api/tasks')).json();
  list.innerHTML = '';
  tasks.forEach(t => {
    const li = document.createElement('li');
    if (t.done) li.className = 'done';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.done;
    cb.onchange = async () => {
      await fetch('/api/tasks/' + t.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ done: cb.checked }) });
      load();
    };
    const span = document.createElement('span');
    span.textContent = t.title;
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = 'Supprimer';
    del.onclick = async () => { await fetch('/api/tasks/' + t.id, { method: 'DELETE' }); load(); };
    li.append(cb, span, del);
    list.appendChild(li);
  });
}

form.onsubmit = async (e) => {
  e.preventDefault();
  await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: titleInput.value }) });
  titleInput.value = '';
  load();
};

load();
