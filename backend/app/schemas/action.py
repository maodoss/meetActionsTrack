from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.action_item import ActionPriority, ActionStatus


class ActionBase(BaseModel):
    description: str = Field(min_length=3)
    owner: str = Field(min_length=1, max_length=255)
    owner_email: str | None = None
    due_date: date
    priority: ActionPriority = ActionPriority.MEDIUM
    status: ActionStatus = ActionStatus.TODO


class ActionCreate(ActionBase):
    meeting_id: int


class ActionUpdate(BaseModel):
    description: str | None = None
    owner: str | None = None
    owner_email: str | None = None
    due_date: date | None = None
    priority: ActionPriority | None = None
    status: ActionStatus | None = None


class ActionRead(ActionBase):
    id: int
    meeting_id: int
    created_at: datetime
    updated_at: datetime
    is_overdue: bool = False

    model_config = ConfigDict(from_attributes=True)
