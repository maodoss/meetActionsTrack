from datetime import date

from fastapi import HTTPException, status

from app.models.action_item import ActionItem, ActionStatus
from app.repositories.action_repository import IActionRepository
from app.repositories.meeting_repository import IMeetingRepository
from app.schemas.action import ActionCreate, ActionUpdate
from app.schemas.extraction import ExtractedActionPayload


class ActionService:
    def __init__(self, action_repository: IActionRepository, meeting_repository: IMeetingRepository):
        self.action_repository = action_repository
        self.meeting_repository = meeting_repository

    def list_actions(self) -> list[ActionItem]:
        return self.action_repository.list()

    def get_action(self, action_id: int) -> ActionItem:
        action = self.action_repository.get(action_id)
        if not action:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action introuvable")
        return action

    def create_action(self, payload: ActionCreate) -> ActionItem:
        if not self.meeting_repository.get(payload.meeting_id):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Compte rendu introuvable")
        action = ActionItem(**payload.model_dump())
        return self.action_repository.create(action)

    def create_actions_from_extraction(
        self, meeting_id: int, extracted_actions: list[ExtractedActionPayload]
    ) -> list[ActionItem]:
        if not self.meeting_repository.get(meeting_id):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Compte rendu introuvable")
        actions = [
            ActionItem(
                meeting_id=meeting_id,
                description=item.description,
                owner=item.owner,
                owner_email=item.owner_email,
                due_date=date.fromisoformat(item.due_date) if item.due_date else None,
                priority=item.priority,
                status=item.status,
            )
            for item in extracted_actions
        ]
        return self.action_repository.bulk_create(actions)

    def update_action(self, action_id: int, payload: ActionUpdate) -> ActionItem:
        action = self.get_action(action_id)
        for key, value in payload.model_dump(exclude_unset=True).items():
            setattr(action, key, value)
        return self.action_repository.update(action)

    def delete_action(self, action_id: int) -> None:
        action = self.get_action(action_id)
        self.action_repository.delete(action)


def is_overdue(action: ActionItem) -> bool:
    from datetime import timedelta
    if not action.due_date:
        return False
    is_near_due = action.due_date <= date.today() + timedelta(days=1)
    is_active = action.status in (ActionStatus.TODO, ActionStatus.IN_PROGRESS)
    return bool(is_near_due and is_active)
