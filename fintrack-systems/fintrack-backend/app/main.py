import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.api.v1.router import api_router
from app.models import dashboard  # noqa: F401
from app.services.dashboard_seed import seed_dashboard_data

# Autocreate database tables on startup (as a backup if migrations aren't executed first)
Base.metadata.create_all(bind=engine)
with SessionLocal() as seed_db:
    seed_dashboard_data(seed_db)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend service for tracking employee tasks, attendance, GPS logs and proofs",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS setup for Web frontends (e.g. Vite running on localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads directories exist
os.makedirs(os.path.join(settings.UPLOAD_DIR, "task_photos"), exist_ok=True)
os.makedirs(os.path.join(settings.UPLOAD_DIR, "documents"), exist_ok=True)

# Serve uploaded files statically for frontend viewing
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Version 1 API routers
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", include_in_schema=False)
def root_redirect():
    """
    Redirect root path to interactive Swagger documentation.
    """
    return RedirectResponse(url="/docs")
