from fastapi import APIRouter, Depends, Response, status

from app.controllers.action_controller import ActionController
from app.routes.dependencies import get_action_controller
from app.schemas.action import ActionCreate, ActionRead, ActionUpdate
from app.schemas.extraction import ExtractedActionPayload
from app.services.action_service import is_overdue

router = APIRouter(prefix="/api/actions", tags=["actions"])


def serialize_action(action):
    payload = ActionRead.model_validate(action)
    payload.is_overdue = is_overdue(action)
    return payload


@router.get("", response_model=list[ActionRead])
def list_actions(controller: ActionController = Depends(get_action_controller)):
    return [serialize_action(action) for action in controller.list_actions()]


@router.get("/{action_id}", response_model=ActionRead)
def get_action(action_id: int, controller: ActionController = Depends(get_action_controller)):
    return serialize_action(controller.get_action(action_id))


@router.post("", response_model=ActionRead, status_code=status.HTTP_201_CREATED)
def create_action(payload: ActionCreate, controller: ActionController = Depends(get_action_controller)):
    return serialize_action(controller.create_action(payload))


@router.post("/bulk/{meeting_id}", response_model=list[ActionRead], status_code=status.HTTP_201_CREATED)
def bulk_create_actions(
    meeting_id: int,
    payload: list[ExtractedActionPayload],
    controller: ActionController = Depends(get_action_controller),
):
    return [serialize_action(item) for item in controller.bulk_create_actions(meeting_id, payload)]


@router.put("/{action_id}", response_model=ActionRead)
def update_action(
    action_id: int,
    payload: ActionUpdate,
    controller: ActionController = Depends(get_action_controller),
):
    return serialize_action(controller.update_action(action_id, payload))


@router.delete("/{action_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_action(action_id: int, controller: ActionController = Depends(get_action_controller)):
    controller.delete_action(action_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
