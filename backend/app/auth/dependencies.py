"""
FastAPI dependencies for authentication and role-based authorization.

Usage in routes:
  # Require authentication (any role)
  @router.get("/profile", dependencies=[Depends(get_current_user)])

  # Require a specific role
  @router.get("/doors/files", dependencies=[Depends(require_role("DOORS.User"))])

  # Access user claims in the handler
  @router.get("/me")
  async def me(user: TokenClaims = Depends(get_current_user)):
      return {"name": user.name, "roles": user.roles}
"""

from typing import Callable

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth.jwt_validator import TokenClaims, TokenValidationError

# HTTPBearer extracts the token from the "Authorization: Bearer <token>" header
_bearer_scheme = HTTPBearer(auto_error=True)


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(_bearer_scheme),
) -> TokenClaims:
    """
    Validate the Bearer token and return the authenticated user's claims.
    Raises 401 if the token is missing or invalid.
    """
    jwt_validator = request.app.state.jwt_validator

    try:
        claims = await jwt_validator.validate_token(credentials.credentials)
    except TokenValidationError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        ) from e

    return claims


def require_role(required_role: str) -> Callable:
    """
    Returns a FastAPI dependency that checks if the authenticated user
    has the specified App Role. Raises 403 if not.

    Usage:
        @router.get("/doors/files", dependencies=[Depends(require_role("DOORS.User"))])
    """

    async def _role_checker(
        user: TokenClaims = Depends(get_current_user),
    ) -> TokenClaims:
        if required_role not in user.roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {required_role}",
            )
        return user

    return _role_checker
