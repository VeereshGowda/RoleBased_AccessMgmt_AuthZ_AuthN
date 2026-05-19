import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass
class AzureADConfig:
    """Microsoft Entra ID (Azure AD) configuration."""

    tenant_id: str
    client_id: str
    # OpenID Connect metadata endpoint
    authority: str = ""
    # Expected audience in the JWT token
    audience: str = ""
    # JWKS URI for token signature verification
    jwks_uri: str = ""
    # Issuer URL for token validation
    issuer: str = ""

    def __post_init__(self):
        self.authority = f"https://login.microsoftonline.com/{self.tenant_id}/v2.0"
        self.audience = self.client_id
        self.jwks_uri = f"https://login.microsoftonline.com/{self.tenant_id}/discovery/v2.0/keys"
        self.issuer = f"https://login.microsoftonline.com/{self.tenant_id}/v2.0"


def get_azure_ad_config() -> AzureADConfig:
    tenant_id = os.environ.get("AZURE_TENANT_ID", "")
    client_id = os.environ.get("AZURE_CLIENT_ID", "172a5684-5c19-404f-a01a-a1d3bb538964")

    if not tenant_id:
        raise ValueError("AZURE_TENANT_ID environment variable is required")
    if not client_id:
        raise ValueError("AZURE_CLIENT_ID environment variable is required")

    return AzureADConfig(tenant_id=tenant_id, client_id=client_id)
