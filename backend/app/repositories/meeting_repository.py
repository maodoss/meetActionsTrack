from abc import ABC, abstractmethod

from sqlalchemy.orm import Session, joinedload

from app.models.meeting import Meeting


class IMeetingRepository(ABC):
    @abstractmethod
    def list(self) -> list[Meeting]: ...

    @abstractmethod
    def get(self, meeting_id: int) -> Meeting | None: ...

    @abstractmethod
    def create(self, meeting: Meeting) -> Meeting: ...

    @abstractmethod
    def update(self, meeting: Meeting) -> Meeting: ...

    @abstractmethod
    def delete(self, meeting: Meeting) -> None: ...


class SqlAlchemyMeetingRepository(IMeetingRepository):
    def __init__(self, db: Session):
        self.db = db

    def list(self) -> list[Meeting]:
        return (
            self.db.query(Meeting)
            .options(joinedload(Meeting.actions))
            .order_by(Meeting.meeting_date.desc(), Meeting.created_at.desc())
            .all()
        )

    def get(self, meeting_id: int) -> Meeting | None:
        return (
            self.db.query(Meeting)
            .options(joinedload(Meeting.actions))
            .filter(Meeting.id == meeting_id)
            .first()
        )

    def create(self, meeting: Meeting) -> Meeting:
        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def update(self, meeting: Meeting) -> Meeting:
        self.db.add(meeting)
        self.db.commit()
        self.db.refresh(meeting)
        return meeting

    def delete(self, meeting: Meeting) -> None:
        self.db.delete(meeting)
        self.db.commit()
