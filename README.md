# Library Management System

Complete library management system with Django REST Framework backend and React + TypeScript frontend.

## ⚡ Quick Start

### Option 1: Automatic Deployment with Script (Recommended)

```bash
# Make the script executable (only first time)
chmod +x deploy.sh

# Deploy the entire project
./deploy.sh
```

The script will automatically:
- ✅ Verify Docker and Docker Compose
- ✅ Build and start containers
- ✅ Run database migrations
- ✅ Option to create superuser
- ✅ Option to load test data

### Available Scripts

| Script | Description |
|--------|-------------|
| `./deploy.sh` | 🚀 Deploys the entire project with Docker |
| `./stop.sh` | 🛑 Stops services |
| `./logs.sh [service]` | 📊 Shows logs (optional: frontend, backend, db) |
| `./setup-local.sh` | 💻 Configuration for local development without Docker |

### Option 2: Manual Deployment with Docker

### Prerequisites
- Docker
- Docker Compose

### Start all services

```bash
# Build and start all containers
docker compose up --build

# Or in background
docker compose up -d --build
```

This will start:
- **Backend**: `http://localhost:8000`
- **Frontend**: `http://localhost:5173`
- **PostgreSQL**: `localhost:5432`

### First run

```bash
# Run database migrations
docker compose exec backend python manage.py migrate

# Create a superuser (optional)
docker compose exec backend python manage.py createsuperuser

# Load sample data (if seed_data command exists)
docker compose exec backend python manage.py seed_data
```

### Useful commands

```bash
# View logs of all services
docker compose logs -f

# View logs of a specific service
docker compose logs -f frontend
docker compose logs -f backend

# Stop all services
docker compose down

# Stop and remove volumes (deletes the database)
docker compose down -v

# Restart a specific service
docker compose restart frontend
```

---

## 🛠️ Local Development (without Docker)

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# or
.venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start server
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 📁 Project Structure

```
.
├── backend/              # Django REST Framework API
│   ├── config/          # Project configuration
│   ├── library/         # Main app
│   ├── Dockerfile       # Backend Dockerfile
│   └── requirements.txt
│
├── frontend/            # React + TypeScript
│   ├── src/
│   │   ├── api/        # API Client
│   │   ├── components/ # React Components
│   │   ├── pages/      # Pages
│   │   └── types/      # TypeScript Types
│   ├── Dockerfile      # Frontend Dockerfile
│   └── package.json
│
└── docker compose.yml  # Service orchestration
```

---

## 🔑 Features

### Backend
- ✅ Django REST Framework
- ✅ JWT Authentication
- ✅ PostgreSQL
- ✅ Full CRUD for Authors and Books
- ✅ Search and filters
- ✅ User registration

### Frontend
- ✅ React 18 + TypeScript
- ✅ Tailwind CSS with glassmorphism design
- ✅ Full authentication
- ✅ Authors and Books management
- ✅ Real-time search
- ✅ Modern and responsive UI

---

## 🌐 API Endpoints

### Authentication
- `POST /api/register/` - User registration
- `POST /api/token/` - Login (obtain JWT tokens)
- `POST /api/token/refresh/` - Refresh token

### Authors
- `GET /api/authors/` - List authors
- `POST /api/authors/` - Create author
- `GET /api/authors/:id/` - Get author
- `PATCH /api/authors/:id/` - Update author
- `DELETE /api/authors/:id/` - Delete author

### Books
- `GET /api/books/` - List books
- `POST /api/books/` - Create book
- `GET /api/books/:id/` - Get book
- `PATCH /api/books/:id/` - Update book
- `DELETE /api/books/:id/` - Delete book

---

## 🐞 Troubleshooting

### Frontend doesn't load
```bash
# Check logs
docker compose logs frontend

# Rebuild container
docker compose up --build frontend
```

### Database errors
```bash
# Delete and recreate database
docker compose down -v
docker compose up -d db
docker compose exec backend python manage.py migrate
```

### Hot reload not working in Docker
The `vite.config.ts` file is configured with `usePolling: true` for hot reload to work in Docker.

---

## 📝 Development Notes

- The backend uses SQLite in local development and PostgreSQL in Docker
- The frontend connects to `http://localhost:8000` by default
- Code changes are reflected automatically (hot reload)
- PostgreSQL data persists in a Docker volume

---

## 📄 License

This project is open source and available under the MIT license.
