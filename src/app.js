const express = require('express');
const path = require('path');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  let tasks = [];
  let nextId = 1;

  // Endpoint de santé : utilisé par le smoke test
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', app: 'taskflow', version: process.env.APP_VERSION || '1.0.0' });
  });

  app.get('/api/tasks', (req, res) => res.json(tasks));

  app.post('/api/tasks', (req, res) => {
    const title = (req.body && req.body.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Le titre est obligatoire' });
    const task = { id: nextId++, title, done: false, createdAt: new Date().toISOString() };
    tasks.push(task);
    res.status(201).json(task);
  });

  app.put('/api/tasks/:id', (req, res) => {
    const task = tasks.find(t => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: 'Tâche introuvable' });
    if (typeof req.body.title === 'string' && req.body.title.trim()) task.title = req.body.title.trim();
    if (typeof req.body.done === 'boolean') task.done = req.body.done;
    res.json(task);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(t => t.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Tâche introuvable' });
    tasks.splice(index, 1);
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp };
