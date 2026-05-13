# Application de gestion des recettes de transport régional

Cette application gère les recettes d'une société de transport régional avec un backend Python, une base MySQL et un frontend React.

## Structure du projet

- `backend/` : API FastAPI et modèles SQLAlchemy
- `frontend/` : interface React avec Vite
- `backend/init_db.sql` : script de création MySQL

## Étapes A à Z

### 1. Initialiser MySQL

1. Démarrez votre serveur MySQL.
2. Si vous utilisez `root` sans mot de passe, il n'est pas nécessaire de créer un utilisateur supplémentaire.

Si vous préférez créer un utilisateur dédié, exécutez :

```sql
CREATE DATABASE IF NOT EXISTS transport_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'transport_user'@'localhost' IDENTIFIED BY 'Transport@123';
GRANT ALL PRIVILEGES ON transport_db.* TO 'transport_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Configurer le backend

1. Copiez `backend/.env.example` vers `backend/.env`.
2. Ajustez les valeurs si nécessaire :

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=transport_db
SECRET_KEY=change_me_to_a_secure_key
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

### 3. Installer les dépendances backend

Ouvrez un terminal dans `d:\transport\backend` puis :

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 4. Lancer le backend

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Le backend expose l’API sur `http://127.0.0.1:8000`.

### 5. Installer le frontend

Ouvrez un terminal dans `d:\transport\frontend` puis :

```powershell
npm install
```

### 6. Lancer le frontend

```powershell
npm run dev
```

Le frontend tourne normalement sur `http://127.0.0.1:5173`.

### 7. Connexion

- Identifiant : `admin`
- Mot de passe : `Transport123`

### 8. Utilisation

- Page d’accueil responsive et sobre
- Page de connexion avec illustration et interface claire
- Tableau de bord pour saisir et consulter les recettes
- API sécurisée avec JWT

## Détails techniques

### Backend Python

- FastAPI
- SQLAlchemy + MySQL
- Authentification JWT
- CRUD pour les recettes

### Frontend React

- Vite + React
- React Router
- Axios
- Design sobre et clair

## Fichiers importants

- `backend/app/main.py` : point d'entrée de l'API
- `backend/app/models.py` : définition des tables
- `backend/app/schemas.py` : schémas de validation
- `backend/app/crud.py` : fonctions métiers
- `frontend/src/App.jsx` : routage et gestion d’authentification
- `frontend/src/components/LoginPage.jsx` : page de connexion
- `frontend/src/components/Dashboard.jsx` : gestion des recettes

## Remarques

- Mettez `SECRET_KEY` dans `backend/.env` avant déploiement.
- Si vous changez le port du frontend ou du backend, adaptez `frontend/.env`.
