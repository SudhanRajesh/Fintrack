# FinTrack Backend API

FinTrack Backend is a FastAPI-powered service designed to manage user authentication, tracking tasks, recording daily attendance, logging real-time GPS locations, commenting, and uploading task-related photo verification.

## Tech Stack
- **FastAPI**
- **SQLAlchemy & Alembic**
- **Pydantic v2**
- **JWT (python-jose, passlib)**
- **PostgreSQL / SQLite**
- **Pytest**

## Project Structure
```text
fintrack-backend/
├── app/
│   ├── main.py                # App entrypoint
│   ├── core/                  # Configurations, database connection, security utilities, and global dependencies
│   ├── models/                # SQLAlchemy database models
│   ├── schemas/               # Pydantic request/response validation schemas
│   ├── api/v1/                # Endpoint routing layer
│   ├── services/              # Business logic layer
│   └── utils/                 # Utilities (haversine formula, GPS calculations, file storage)
├── uploads/                   # Media uploads local directory (task photos, documents)
├── migrations/                # Alembic database migrations
├── tests/                     # Unit and integration tests
├── .env                       # Local environment configurations
├── requirements.txt           # Python packages requirements
├── Dockerfile                 # Web service container setup
└── docker-compose.yml         # Dev database and web service stack orchestration
```

## Running the Application

### Option A: Using Docker (Recommended)
Make sure you have Docker and Docker Compose installed, then run:
```bash
docker-compose up --build
```
The application will be accessible at `http://localhost:8000`. 
API docs can be accessed at `http://localhost:8000/docs`.

### Option B: Local Setup (without Docker)
1. **Create and Activate Virtual Environment**
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
2. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```
3. **Configure Environment**
   Copy `.env.example` to `.env` and configure your settings:
   ```bash
   cp .env.example .env
   ```
4. **Run Migrations**
   ```bash
   alembic upgrade head
   ```
5. **Start Dev Server**
   ```bash
   uvicorn app.main:app --reload
   ```

## Running Tests
Run pytest in the backend directory:
```bash
pytest
```
