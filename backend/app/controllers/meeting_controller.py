from app.schemas.extraction import ExtractionResponse
from app.schemas.meeting import MeetingCreate, MeetingUpdate
from app.services.meeting_service import MeetingService
from app.services.interfaces.action_extraction_service import IActionExtractionService


class MeetingController:
    def __init__(self, meeting_service: MeetingService, extraction_service: IActionExtractionService):
        self.meeting_service = meeting_service
        self.extraction_service = extraction_service

    def list_meetings(self):
        return self.meeting_service.list_meetings()

    def get_meeting(self, meeting_id: int):
        return self.meeting_service.get_meeting(meeting_id)

    def create_meeting(self, payload: MeetingCreate):
        return self.meeting_service.create_meeting(payload)

    def update_meeting(self, meeting_id: int, payload: MeetingUpdate):
        return self.meeting_service.update_meeting(meeting_id, payload)

    def delete_meeting(self, meeting_id: int):
        self.meeting_service.delete_meeting(meeting_id)
        return None

    def extract_actions(self, meeting_id: int) -> ExtractionResponse:
        meeting = self.meeting_service.get_meeting(meeting_id)
        return self.extraction_service.extract(meeting.content)
