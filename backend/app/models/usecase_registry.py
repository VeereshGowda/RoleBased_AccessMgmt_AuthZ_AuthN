"""
Use Case Registry — Configuration-driven mapping of App Roles to use cases.

To add a new use case:
  1. Create the App Role in Entra ID App Registration (e.g., "NewTool.User")
  2. Create a Security Group and assign it to the App Role
  3. Add an entry below
  4. Create a new FastAPI router for the use case
"""

from dataclasses import dataclass


@dataclass
class UseCase:
    key: str          # Internal identifier (used in API paths)
    role: str         # Entra ID App Role value (must match exactly)
    label: str        # Display name shown in the UI
    description: str  # Short description for the tile
    icon: str         # Icon name (frontend maps this to an icon component)
    route: str        # Frontend route path


# --------------------------------------------------------------------------
# Registry: Add new use cases here. No other code changes needed.
# --------------------------------------------------------------------------
USECASE_REGISTRY: dict[str, UseCase] = {
    "doors": UseCase(
        key="doors",
        role="DOORS.User",
        label="DOORS",
        description="Access and upload files to DOORS",
        icon="doors",
        route="/doors",
    ),
    "sharepoint": UseCase(
        key="sharepoint",
        role="SharePoint.User",
        label="SharePoint",
        description="Access and interact with SharePoint",
        icon="sharepoint",
        route="/sharepoint",
    ),
    "pmt": UseCase(
        key="pmt",
        role="PMT.User",
        label="PMT Tool",
        description="Access and interact with the PMT tool",
        icon="pmt",
        route="/pmt",
    ),
}


def get_usecases_for_roles(roles: list[str]) -> list[dict]:
    """Return the list of use cases the user is authorized for, based on their roles."""
    authorized = []
    for uc in USECASE_REGISTRY.values():
        if uc.role in roles:
            authorized.append({
                "key": uc.key,
                "label": uc.label,
                "description": uc.description,
                "icon": uc.icon,
                "route": uc.route,
            })
    return authorized
