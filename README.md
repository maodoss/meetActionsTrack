# Dizigroup meetActionsTrack — MVP DIZIGROUP

Dizigroup meetActionsTrack est une application mono-utilisateur de suivi des actions issues de réunions. Le MVP couvre la création de comptes rendus, l’ajout manuel d’actions, l’extraction assistée par IA avec validation humaine, et un tableau global de suivi.

## Fonctionnalités livrées

- Création et suppression de comptes rendus
- Saisie libre du contenu de réunion
- Création manuelle d’actions liées à un compte rendu
- Extraction optionnelle via IA avec relecture obligatoire avant enregistrement
- Tableau global des actions avec filtres par statut, responsable, priorité
- Mise à jour rapide du statut depuis le dashboard
- Signalement visuel des actions en retard
- Édition et suppression des actions depuis le détail du compte rendu et depuis le dashboard

## Stack technique

### Backend
- FastAPI
- SQLAlchemy 2
- PostgreSQL
- Alembic
- Pydantic
- Architecture en couches: routes → controllers → services → repositories → models
- Injection de dépendances par composition dans les dépendances FastAPI

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router

## Architecture backend

```text
app/
├── controllers/
├── core/
├── db/
├── models/
├── repositories/
├── routes/
├── schemas/
└── services/
    ├── interfaces/
    └── implementations/
```

### Application des principes SOLID
- **Single Responsibility** : chaque repository/service a une responsabilité unique
- **Open/Closed** : extraction d’actions branchée via l’interface `IActionExtractionService`
- **Liskov Substitution** : `ManualExtractionService` et `AIExtractionService` sont interchangeables
- **Interface Segregation** : interfaces distinctes par domaine (`IMeetingRepository`, `IActionRepository`)
- **Dependency Inversion** : contrôleurs et services dépendent d’abstractions

## Endpoints REST

### Meetings
- `GET /api/meetings`
- `GET /api/meetings/{id}`
- `POST /api/meetings`
- `PUT /api/meetings/{id}`
- `DELETE /api/meetings/{id}`
- `POST /api/meetings/{id}/extract-actions?mode=manual|ai`

### Actions
- `GET /api/actions`
- `GET /api/actions/{id}`
- `POST /api/actions`
- `POST /api/actions/bulk/{meeting_id}`
- `PUT /api/actions/{id}`
- `DELETE /api/actions/{id}`

## Lancement rapide avec Docker

### 1) Variables d’environnement
À la racine du projet, créez un fichier `.env` si vous voulez activer l’IA:

```env
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AQ...
```

### 2) Démarrer les services
```bash
docker compose up --build
```

### 3) Accès
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Swagger: http://localhost:8000/docs

## Lancement local sans Docker

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Variables d’environnement

### Backend
- `DATABASE_URL` : connexion PostgreSQL
- `OPENAI_API_KEY` : optionnelle, active l’extraction IA pour OpenAI
- `GEMINI_API_KEY` : optionnelle, active l’extraction IA pour Gemini

### Frontend
- `VITE_API_URL` : URL du backend
- `REACT_APP_API_URL` : fallback compatible avec votre contrainte de nommage

## Notes produit

- Le MVP est **mono-utilisateur** et **sans authentification**
- Le mode IA est **optionnel** : si la clé manque ou si l’API échoue, le mode manuel reste opérationnel
- La validation finale des actions proposées par l’IA est toujours humaine
- Le modèle IA utilisé côté backend est paramétré dans le service `AIExtractionService`

## Évolutions recommandées

1. Authentification légère et audit trail
2. Historique des changements de statut
3. Notifications des échéances à venir
4. Affectation des responsables via annuaire
5. Export CSV/PDF du tableau de suivi
