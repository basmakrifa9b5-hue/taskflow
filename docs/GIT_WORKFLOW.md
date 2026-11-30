# Git Workflow - TaskFlow

## 1. Branches

- `main` : branche principale stable et protégée. Elle reçoit les versions validées depuis `dev`.
- `dev` : branche d'intégration protégée. Elle reçoit les modifications des branches feature.
- `feature/*` : branches utilisées par les membres pour développer de nouvelles fonctionnalités ou réaliser des corrections.

## 2. Règles de collaboration

- Aucun push direct sur `main` ou `dev`.
- Chaque fonctionnalité doit être développée sur une branche feature.
- Chaque branche feature doit faire l'objet d'une Pull Request vers `dev`.
- Chaque Pull Request nécessite au moins une approbation.

## 3. Convention des commits

- `feat:` ajout d'une fonctionnalité.
- `fix:` correction d'un problème.
- `docs:` modification de la documentation.
- `chore:` tâches de maintenance et configuration.

## 4. Versionnement

Les versions stables sont identifiées par des tags Git au format `vX.Y.Z`.

Exemple : `v1.0.0`.
