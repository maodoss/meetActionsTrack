from fastapi import APIRouter, Depends, Response, status

from app.controllers.meeting_controller import MeetingController
from app.routes.dependencies import get_meeting_controller
from app.schemas.extraction import ExtractionResponse
from app.schemas.meeting import MeetingCreate, MeetingDetail, MeetingRead, MeetingUpdate

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


@router.get("", response_model=list[MeetingRead])
def list_meetings(controller: MeetingController = Depends(get_meeting_controller)):
    return controller.list_meetings()


@router.get("/{meeting_id}", response_model=MeetingDetail)
def get_meeting(meeting_id: int, controller: MeetingController = Depends(get_meeting_controller)):
    return controller.get_meeting(meeting_id)


@router.post("", response_model=MeetingRead, status_code=status.HTTP_201_CREATED)
def create_meeting(payload: MeetingCreate, controller: MeetingController = Depends(get_meeting_controller)):
    return controller.create_meeting(payload)


@router.put("/{meeting_id}", response_model=MeetingRead)
def update_meeting(
    meeting_id: int,
    payload: MeetingUpdate,
    controller: MeetingController = Depends(get_meeting_controller),
):
    return controller.update_meeting(meeting_id, payload)


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_id: int, controller: MeetingController = Depends(get_meeting_controller)):
    controller.delete_meeting(meeting_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{meeting_id}/extract-actions", response_model=ExtractionResponse)
def extract_actions(
    meeting_id: int,
    controller: MeetingController = Depends(get_meeting_controller),
):
    return controller.extract_actions(meeting_id)
