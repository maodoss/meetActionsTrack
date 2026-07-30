from fastapi import Depends, Query
from sqlalchemy.orm import Session

from app.controllers.action_controller import ActionController
from app.controllers.meeting_controller import MeetingController
from app.db.database import get_db
from app.repositories.action_repository import SqlAlchemyActionRepository
from app.repositories.meeting_repository import SqlAlchemyMeetingRepository
from app.services.action_service import ActionService
from app.services.implementations.ai_extraction_service import AIExtractionService
from app.services.implementations.manual_extraction_service import ManualExtractionService
from app.services.meeting_service import MeetingService


def get_meeting_controller(
    mode: str = Query(default="manual", pattern="^(manual|ai)$"),
    db: Session = Depends(get_db),
) -> MeetingController:
    meeting_repository = SqlAlchemyMeetingRepository(db)
    meeting_service = MeetingService(meeting_repository)
    extraction_service = AIExtractionService() if mode == "ai" else ManualExtractionService()
    return MeetingController(meeting_service, extraction_service)


def get_action_controller(db: Session = Depends(get_db)) -> ActionController:
    meeting_repository = SqlAlchemyMeetingRepository(db)
    action_repository = SqlAlchemyActionRepository(db)
    action_service = ActionService(action_repository, meeting_repository)
    return ActionController(action_service)
