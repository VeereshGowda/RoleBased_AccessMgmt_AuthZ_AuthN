"""
User profile endpoint — returns the authenticated user's identity and authorized use cases.
"""

from fastapi import APIRouter, Depends

from app.auth.dependencies import get_current_user
from app.auth.jwt_validator import TokenClaims
from app.models.usecase_registry import get_usecases_for_roles

router = APIRouter(prefix="/api", tags=["users"])


@router.get("/me")
async def get_my_profile(user: TokenClaims = Depends(get_current_user)):
    """
    Returns the current user's profile and the list of use cases they are authorized for.
    The frontend calls this after login to determine which tiles to render.
    """
    return {
        "name": user.name,
        "email": user.preferred_username,
        "roles": user.roles,
        "usecases": get_usecases_for_roles(user.roles),
    }
