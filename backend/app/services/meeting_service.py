from fastapi import HTTPException, status

from app.models.meeting import Meeting
from app.repositories.meeting_repository import IMeetingRepository
from app.schemas.meeting import MeetingCreate, MeetingUpdate


class MeetingService:
    def __init__(self, repository: IMeetingRepository):
        self.repository = repository

    def list_meetings(self) -> list[Meeting]:
        return self.repository.list()

    def get_meeting(self, meeting_id: int) -> Meeting:
        meeting = self.repository.get(meeting_id)
        if not meeting:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Compte rendu introuvable")
        return meeting

    def create_meeting(self, payload: MeetingCreate) -> Meeting:
        meeting = Meeting(**payload.model_dump())
        return self.repository.create(meeting)

    def update_meeting(self, meeting_id: int, payload: MeetingUpdate) -> Meeting:
        meeting = self.get_meeting(meeting_id)
        for key, value in payload.model_dump(exclude_unset=True).items():
            setattr(meeting, key, value)
        return self.repository.update(meeting)

    def delete_meeting(self, meeting_id: int) -> None:
        meeting = self.get_meeting(meeting_id)
        self.repository.delete(meeting)
