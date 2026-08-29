from app.models.timeline import TimelineEvent
from app.repositories.base import CRUDRepository


class TimelineEventRepository(CRUDRepository[TimelineEvent]):
    model = TimelineEvent
    search_columns = ("title", "organization", "description_markdown")
    default_order = ("start_date",)
