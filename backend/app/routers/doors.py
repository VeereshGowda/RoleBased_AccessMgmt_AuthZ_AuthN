"""
DOORS endpoints — protected by the DOORS.User App Role.

All routes under /api/doors/* require the user to have the DOORS.User role.
"""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user, require_role
from app.auth.jwt_validator import TokenClaims

router = APIRouter(
    prefix="/api/doors",
    tags=["doors"],
    dependencies=[Depends(require_role("DOORS.User"))],
)


@router.get("/files")
async def list_files(user: TokenClaims = Depends(get_current_user)):
    """List files available in DOORS for the authenticated user."""
    return {
        "message": f"DOORS files for {user.name}",
        "files": [
            {"id": "1", "name": "Requirements_v1.docx", "status": "approved"},
            {"id": "2", "name": "TestCases_v2.xlsx", "status": "draft"},
        ],
    }


@router.post("/upload")
async def upload_file(user: TokenClaims = Depends(get_current_user)):
    """Upload a file to DOORS."""
    return {"message": f"File upload initiated by {user.name}", "status": "success"}
