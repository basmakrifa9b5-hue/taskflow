# TaskFlow

Application simple de gestion de tâches (API REST Node.js/Express + interface web).

## Lancer en local
```bash
npm install
npm start          # http://localhost:3000
npm test           # tests unitaires (node:test)
```

## API
| Méthode | Route | Description |
|---|---|---|
| GET | /health | État de l'application (smoke test) |
| GET | /api/tasks | Liste des tâches |
| POST | /api/tasks | Créer une tâche `{ "title": "..." }` |
| PUT | /api/tasks/:id | Modifier `{ "title"?, "done"? }` |
| DELETE | /api/tasks/:id | Supprimer |
