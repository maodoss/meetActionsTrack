from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.action import ActionRead


class MeetingBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    meeting_date: date
    content: str = Field(min_length=10)


class MeetingCreate(MeetingBase):
    pass


class MeetingUpdate(BaseModel):
    title: str | None = None
    meeting_date: date | None = None
    content: str | None = None


class MeetingRead(MeetingBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MeetingDetail(MeetingRead):
    actions: list[ActionRead] = Field(default_factory=list)
