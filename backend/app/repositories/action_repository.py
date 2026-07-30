from __future__ import annotations

from abc import ABC, abstractmethod

from sqlalchemy.orm import Session

from app.models.action_item import ActionItem


class IActionRepository(ABC):
    @abstractmethod
    def list(self) -> list[ActionItem]: ...

    @abstractmethod
    def get(self, action_id: int) -> ActionItem | None: ...

    @abstractmethod
    def create(self, action: ActionItem) -> ActionItem: ...

    @abstractmethod
    def update(self, action: ActionItem) -> ActionItem: ...

    @abstractmethod
    def delete(self, action: ActionItem) -> None: ...

    @abstractmethod
    def bulk_create(self, actions: list[ActionItem]) -> list[ActionItem]: ...


class SqlAlchemyActionRepository(IActionRepository):
    def __init__(self, db: Session):
        self.db = db

    def list(self) -> list[ActionItem]:
        return self.db.query(ActionItem).order_by(ActionItem.created_at.desc()).all()

    def get(self, action_id: int) -> ActionItem | None:
        return self.db.query(ActionItem).filter(ActionItem.id == action_id).first()

    def create(self, action: ActionItem) -> ActionItem:
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def update(self, action: ActionItem) -> ActionItem:
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def delete(self, action: ActionItem) -> None:
        self.db.delete(action)
        self.db.commit()

    def bulk_create(self, actions: list[ActionItem]) -> list[ActionItem]:
        self.db.add_all(actions)
        self.db.commit()
        for action in actions:
            self.db.refresh(action)
        return actions
