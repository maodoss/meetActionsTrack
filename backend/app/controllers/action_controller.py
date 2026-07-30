from app.schemas.action import ActionCreate, ActionUpdate
from app.schemas.extraction import ExtractedActionPayload
from app.services.action_service import ActionService


class ActionController:
    def __init__(self, action_service: ActionService):
        self.action_service = action_service

    def list_actions(self):
        return self.action_service.list_actions()

    def get_action(self, action_id: int):
        return self.action_service.get_action(action_id)

    def create_action(self, payload: ActionCreate):
        return self.action_service.create_action(payload)

    def bulk_create_actions(self, meeting_id: int, payload: list[ExtractedActionPayload]):
        return self.action_service.create_actions_from_extraction(meeting_id, payload)

    def update_action(self, action_id: int, payload: ActionUpdate):
        return self.action_service.update_action(action_id, payload)

    def delete_action(self, action_id: int):
        self.action_service.delete_action(action_id)
        return None
