"""
PMT Tool endpoints — protected by the PMT.User App Role.

All routes under /api/pmt/* require the user to have the PMT.User role.
"""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user, require_role
from app.auth.jwt_validator import TokenClaims

router = APIRouter(
    prefix="/api/pmt",
    tags=["pmt"],
    dependencies=[Depends(require_role("PMT.User"))],
)


@router.get("/projects")
async def list_projects(user: TokenClaims = Depends(get_current_user)):
    """List PMT projects accessible to the authenticated user."""
    return {
        "message": f"PMT projects for {user.name}",
        "projects": [
            {"id": "1", "name": "Project Alpha", "status": "active"},
            {"id": "2", "name": "Project Beta", "status": "planning"},
        ],
    }


@router.get("/tasks")
async def list_tasks(user: TokenClaims = Depends(get_current_user)):
    """List tasks assigned to the authenticated user."""
    return {
        "message": f"Tasks for {user.name}",
        "tasks": [
            {"id": "1", "title": "Review design doc", "priority": "high", "due": "2026-05-25"},
            {"id": "2", "title": "Update test plan", "priority": "medium", "due": "2026-06-01"},
        ],
    }
