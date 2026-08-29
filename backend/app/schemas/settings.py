from pydantic import BaseModel


class SiteSettingsPublicOut(BaseModel):
    """Public-safe subset only — never leaks secrets, per docs/SECURITY.md."""

    contact_form_enabled: bool
    theme_default: str


class SiteSettingsAdminOut(SiteSettingsPublicOut):
    contact_email: str | None = None
    maintenance_mode: bool
    analytics_id: str | None = None


class SiteSettingsUpdate(BaseModel):
    contact_email: str | None = None
    contact_form_enabled: bool | None = None
    maintenance_mode: bool | None = None
    analytics_id: str | None = None
    theme_default: str | None = None
