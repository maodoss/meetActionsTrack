from datetime import date, datetime
from enum import Enum

from sqlalchemy import Date, DateTime, Enum as SqlEnum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class ActionPriority(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"


class ActionStatus(str, Enum):
    TODO = "TODO"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"
    BLOCKED = "BLOCKED"


class ActionItem(Base):
    __tablename__ = "actions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    meeting_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("meetings.id", ondelete="CASCADE"), nullable=False, index=True
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    owner: Mapped[str] = mapped_column(String(255), nullable=False)
    owner_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    due_date: Mapped[date] = mapped_column(Date, nullable=False)
    priority: Mapped[ActionPriority] = mapped_column(
        SqlEnum(ActionPriority, name="action_priority", create_type=False),
        nullable=False,
        default=ActionPriority.MEDIUM,
    )
    status: Mapped[ActionStatus] = mapped_column(
        SqlEnum(ActionStatus, name="action_status", create_type=False),
        nullable=False,
        default=ActionStatus.TODO,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    meeting: Mapped["Meeting"] = relationship(back_populates="actions")

    @property
    def is_overdue(self) -> bool:
        from datetime import date, timedelta
        if not self.due_date:
            return False
        is_near_due = self.due_date <= date.today() + timedelta(days=1)
        is_active = self.status in (ActionStatus.TODO, ActionStatus.IN_PROGRESS)
        return bool(is_near_due and is_active)
