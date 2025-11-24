# Library Management System

Sistema completo de gestión de biblioteca con backend Django REST Framework y frontend React + TypeScript.

## ⚡ Inicio Rápido

### Opción 1: Despliegue Automático con Script (Recomendado)

```bash
# Hacer el script ejecutable (solo primera vez)
chmod +x deploy.sh

# Desplegar todo el proyecto
./deploy.sh
```

El script hará automáticamente:
- ✅ Verificar Docker y Docker Compose
- ✅ Construir y levantar los contenedores
- ✅ Ejecutar migraciones de base de datos
- ✅ Opción para crear superusuario
- ✅ Opción para cargar datos de prueba

### Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `./deploy.sh` | 🚀 Despliega todo el proyecto con Docker |
| `./stop.sh` | 🛑 Detiene los servicios |
| `./logs.sh [service]` | 📊 Muestra logs (opcional: frontend, backend, db) |
| `./setup-local.sh` | 💻 Configuración para desarrollo local sin Docker |

### Opción 2: Despliegue Manual con Docker

### Requisitos Previos
- Docker
- Docker Compose

### Levantar todos los servicios

```bash
# Construir y levantar todos los contenedores
docker compose up --build

# O en segundo plano
docker compose up -d --build
```

Esto iniciará:
- **Backend**: `http://localhost:8000`
- **Frontend**: `http://localhost:5173`
- **PostgreSQL**: `localhost:5432`

### Primera ejecución

```bash
# Ejecutar migraciones de la base de datos
docker compose exec backend python manage.py migrate

# Crear un superusuario (opcional)
docker compose exec backend python manage.py createsuperuser

# Cargar datos de ejemplo (si existe seed_data command)
docker compose exec backend python manage.py seed_data
```

### Comandos útiles

```bash
# Ver logs de todos los servicios
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f frontend
docker compose logs -f backend

# Detener todos los servicios
docker compose down

# Detener y eliminar volúmenes (elimina la base de datos)
docker compose down -v

# Reiniciar un servicio específico
docker compose restart frontend
```

---

## 🛠️ Desarrollo Local (sin Docker)

### Backend

```bash
cd backend

# Crear y activar entorno virtual
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# o
.venv\Scripts\activate  # Windows

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar migraciones
python manage.py migrate

# Crear superusuario
python manage.py createsuperuser

# Iniciar servidor
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

---

## 📁 Estructura del Proyecto

```
.
├── backend/              # Django REST Framework API
│   ├── config/          # Configuración del proyecto
│   ├── library/         # App principal
│   ├── Dockerfile       # Dockerfile del backend
│   └── requirements.txt
│
├── frontend/            # React + TypeScript
│   ├── src/
│   │   ├── api/        # Cliente API
│   │   ├── components/ # Componentes React
│   │   ├── pages/      # Páginas
│   │   └── types/      # Tipos TypeScript
│   ├── Dockerfile      # Dockerfile del frontend
│   └── package.json
│
└── docker compose.yml  # Orquestación de servicios
```

---

## 🔑 Características

### Backend
- ✅ Django REST Framework
- ✅ Autenticación JWT
- ✅ PostgreSQL
- ✅ CRUD completo para Authors y Books
- ✅ Búsqueda y filtros
- ✅ Registro de usuarios

### Frontend
- ✅ React 18 + TypeScript
- ✅ Tailwind CSS con diseño glassmorphism
- ✅ Autenticación completa
- ✅ Gestión de Authors y Books
- ✅ Búsqueda en tiempo real
- ✅ UI moderna y responsiva

---

## 🌐 Endpoints API

### Autenticación
- `POST /api/register/` - Registro de usuario
- `POST /api/token/` - Login (obtener tokens JWT)
- `POST /api/token/refresh/` - Refrescar token

### Authors
- `GET /api/authors/` - Listar autores
- `POST /api/authors/` - Crear autor
- `GET /api/authors/:id/` - Obtener autor
- `PATCH /api/authors/:id/` - Actualizar autor
- `DELETE /api/authors/:id/` - Eliminar autor

### Books
- `GET /api/books/` - Listar libros
- `POST /api/books/` - Crear libro
- `GET /api/books/:id/` - Obtener libro
- `PATCH /api/books/:id/` - Actualizar libro
- `DELETE /api/books/:id/` - Eliminar libro

---

## 🐞 Troubleshooting

### El frontend no carga
```bash
# Verificar logs
docker compose logs frontend

# Reconstruir el contenedor
docker compose up --build frontend
```

### Errores de base de datos
```bash
# Eliminar y recrear la base de datos
docker compose down -v
docker compose up -d db
docker compose exec backend python manage.py migrate
```

### Hot reload no funciona en Docker
El archivo `vite.config.ts` está configurado con `usePolling: true` para que funcione el hot reload en Docker.

---

## 📝 Notas de Desarrollo

- El backend usa SQLite en desarrollo local y PostgreSQL en Docker
- El frontend se conecta a `http://localhost:8000` por defecto
- Los cambios en el código se reflejan automáticamente (hot reload)
- Los datos de PostgreSQL persisten en un volumen Docker

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
