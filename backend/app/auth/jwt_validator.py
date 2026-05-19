"""
JWT Token Validator for Microsoft Entra ID.

Validates the Bearer token from the Authorization header:
  - Fetches JWKS (JSON Web Key Set) from Entra ID to verify token signature
  - Validates issuer, audience, and expiry
  - Extracts user claims including the `roles` claim
"""

import logging
from dataclasses import dataclass

import httpx
from jose import JWTError, jwt

from app.auth.config import AzureADConfig

logger = logging.getLogger(__name__)


@dataclass
class TokenClaims:
    """Parsed claims from a validated JWT token."""
    sub: str               # Subject (user object ID)
    name: str              # Display name
    preferred_username: str  # Email / UPN
    roles: list[str]       # App Roles assigned to the user


class TokenValidationError(Exception):
    """Raised when JWT token validation fails."""


class JWTValidator:
    """Validates JWTs issued by Microsoft Entra ID."""

    def __init__(self, config: AzureADConfig):
        self._config = config
        self._jwks: dict | None = None

    async def _fetch_jwks(self) -> dict:
        """Fetch the JSON Web Key Set from Entra ID (cached after first call)."""
        if self._jwks is not None:
            return self._jwks

        async with httpx.AsyncClient() as client:
            response = await client.get(self._config.jwks_uri)
            response.raise_for_status()
            self._jwks = response.json()
            return self._jwks

    def clear_cache(self):
        """Clear JWKS cache (useful for key rotation)."""
        self._jwks = None

    async def validate_token(self, token: str) -> TokenClaims:
        """
        Validate a JWT token and return parsed claims.

        Raises TokenValidationError if the token is invalid.
        """
        try:
            jwks = await self._fetch_jwks()

            # Decode the token header to find the signing key
            unverified_header = jwt.get_unverified_header(token)
            kid = unverified_header.get("kid")
            if not kid:
                raise TokenValidationError("Token header missing 'kid'")

            # Find the matching key in the JWKS
            rsa_key = {}
            for key in jwks.get("keys", []):
                if key.get("kid") == kid:
                    rsa_key = key
                    break

            if not rsa_key:
                # Key not found — might be rotated. Clear cache and retry once.
                self.clear_cache()
                jwks = await self._fetch_jwks()
                for key in jwks.get("keys", []):
                    if key.get("kid") == kid:
                        rsa_key = key
                        break

            if not rsa_key:
                raise TokenValidationError("Unable to find matching signing key")

            # Validate and decode the token
            payload = jwt.decode(
                token,
                rsa_key,
                algorithms=["RS256"],
                audience=self._config.audience,
                issuer=self._config.issuer,
                options={
                    "verify_aud": True,
                    "verify_iss": True,
                    "verify_exp": True,
                },
            )

            return TokenClaims(
                sub=payload.get("sub", ""),
                name=payload.get("name", ""),
                preferred_username=payload.get("preferred_username", ""),
                roles=payload.get("roles", []),
            )

        except JWTError as e:
            logger.warning("JWT validation failed: %s", e)
            raise TokenValidationError(f"Token validation failed: {e}") from e
        except httpx.HTTPError as e:
            logger.error("Failed to fetch JWKS: %s", e)
            raise TokenValidationError("Failed to fetch signing keys") from e
