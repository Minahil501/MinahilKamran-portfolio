from app.models.certification import Certification
from app.repositories.base import CRUDRepository


class CertificationRepository(CRUDRepository[Certification]):
    model = Certification
    search_columns = ("name", "issuing_organization")
    default_order = ("display_order",)
