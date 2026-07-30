from pydantic import BaseModel, Field

from app.models.action_item import ActionPriority, ActionStatus


class ExtractedActionPayload(BaseModel):
    description: str = Field(min_length=3)
    owner: str | None = None
    owner_email: str | None = None
    due_date: str | None = None
    priority: ActionPriority = ActionPriority.MEDIUM
    status: ActionStatus = ActionStatus.TODO
    missing_fields: list[str] = Field(default_factory=list)


class ExtractionResponse(BaseModel):
    mode: str
    available: bool
    message: str
    actions: list[ExtractedActionPayload]
