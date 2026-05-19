"""
FastAPI application entry point.

Configures CORS, JWT validation, and registers all use-case routers.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.config import get_azure_ad_config
from app.auth.jwt_validator import JWTValidator
from app.routers import doors, pmt, sharepoint, users

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize shared resources on startup."""
    config = get_azure_ad_config()
    app.state.jwt_validator = JWTValidator(config)
    logger.info("Entra ID JWT validator initialized (tenant: %s)", config.tenant_id)
    yield


app = FastAPI(
    title="AuthN-AuthZ App",
    description="Role-based access management with Microsoft Entra ID App Roles",
    version="1.0.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS — allow the React frontend to call the API
# In production, restrict origins to your actual frontend URL
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # React dev server
        "http://localhost:5173",   # Vite dev server
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Register routers
# ---------------------------------------------------------------------------
app.include_router(users.router)
app.include_router(doors.router)
app.include_router(sharepoint.router)
app.include_router(pmt.router)


@app.get("/api/health")
async def health_check():
    """Unauthenticated health-check endpoint for Azure App Service probes."""
    return {"status": "healthy"}
