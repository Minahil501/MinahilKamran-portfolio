from pydantic import BaseModel, EmailStr, Field


class ContactMessageCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    subject: str | None = Field(default=None, max_length=300)
    message: str = Field(min_length=1, max_length=5000)
    # Honeypot field: real users never fill this (it's hidden via CSS on the
    # frontend); bots that auto-fill every field will, so silently drop them.
    website: str | None = None


class ContactMessageOut(BaseModel):
    id: str
    name: str
    email: str
    subject: str | None = None
    message: str
    is_read: bool
