"""create initial tables"""

from alembic import op
import sqlalchemy as sa

from sqlalchemy.dialects import postgresql

revision = "20260729_0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        sa.Enum("HIGH", "MEDIUM", "LOW", name="action_priority").create(bind, checkfirst=True)
        sa.Enum("TODO", "IN_PROGRESS", "DONE", "BLOCKED", name="action_status").create(bind, checkfirst=True)

    op.create_table(
        "meetings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("meeting_date", sa.Date(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index(op.f("ix_meetings_id"), "meetings", ["id"], unique=False)

    op.create_table(
        "actions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("meeting_id", sa.Integer(), sa.ForeignKey("meetings.id", ondelete="CASCADE"), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("owner", sa.String(length=255), nullable=False),
        sa.Column("owner_email", sa.String(length=255), nullable=True),
        sa.Column("due_date", sa.Date(), nullable=False),
        sa.Column(
            "priority",
            postgresql.ENUM("HIGH", "MEDIUM", "LOW", name="action_priority", create_type=False),
            nullable=False,
            server_default="MEDIUM",
        ),
        sa.Column(
            "status",
            postgresql.ENUM("TODO", "IN_PROGRESS", "DONE", "BLOCKED", name="action_status", create_type=False),
            nullable=False,
            server_default="TODO",
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index(op.f("ix_actions_id"), "actions", ["id"], unique=False)
    op.create_index(op.f("ix_actions_meeting_id"), "actions", ["meeting_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_actions_meeting_id"), table_name="actions")
    op.drop_index(op.f("ix_actions_id"), table_name="actions")
    op.drop_table("actions")
    op.drop_index(op.f("ix_meetings_id"), table_name="meetings")
    op.drop_table("meetings")
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        sa.Enum("TODO", "IN_PROGRESS", "DONE", "BLOCKED", name="action_status").drop(bind=bind, checkfirst=True)
        sa.Enum("HIGH", "MEDIUM", "LOW", name="action_priority").drop(bind=bind, checkfirst=True)
