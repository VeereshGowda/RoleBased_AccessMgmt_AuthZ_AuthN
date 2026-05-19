"""
SharePoint endpoints — protected by the SharePoint.User App Role.

All routes under /api/sharepoint/* require the user to have the SharePoint.User role.
"""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user, require_role
from app.auth.jwt_validator import TokenClaims

router = APIRouter(
    prefix="/api/sharepoint",
    tags=["sharepoint"],
    dependencies=[Depends(require_role("SharePoint.User"))],
)


@router.get("/sites")
async def list_sites(user: TokenClaims = Depends(get_current_user)):
    """List SharePoint sites accessible to the authenticated user."""
    return {
        "message": f"SharePoint sites for {user.name}",
        "sites": [
            {"id": "1", "name": "Engineering Hub", "url": "https://contoso.sharepoint.com/sites/engineering"},
            {"id": "2", "name": "Project Docs", "url": "https://contoso.sharepoint.com/sites/projectdocs"},
        ],
    }


@router.get("/documents")
async def list_documents(user: TokenClaims = Depends(get_current_user)):
    """List recent documents from SharePoint."""
    return {
        "message": f"Recent documents for {user.name}",
        "documents": [
            {"id": "1", "name": "Q4_Report.pdf", "modified": "2026-05-15"},
            {"id": "2", "name": "Architecture_Diagram.vsdx", "modified": "2026-05-10"},
        ],
    }
