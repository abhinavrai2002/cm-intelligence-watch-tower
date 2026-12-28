"""Phase 4 CM Announcement Intelligence Tables

Revision ID: 002_phase4_announcements
Revises: 001_phase3_national_rankings
Create Date: 2026-11-24 22:50:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '002_phase4_announcements'
down_revision: Union[str, None] = '001_phase3_national_rankings'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Progress updates table
    op.create_table(
        'announcement_progress_updates',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('update_id', sa.String(length=64), nullable=False),
        sa.Column('announcement_id', sa.String(length=64), nullable=False),
        sa.Column('previous_progress_pct', sa.Integer(), nullable=False),
        sa.Column('new_progress_pct', sa.Integer(), nullable=False),
        sa.Column('update_date', sa.String(length=32), nullable=False),
        sa.Column('updated_by', sa.String(length=150), nullable=False),
        sa.Column('milestone_title', sa.String(length=200), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('evidence_attached', sa.Boolean(), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_announcement_progress_updates_announcement_id'), 'announcement_progress_updates', ['announcement_id'], unique=False)
    op.create_index(op.f('ix_announcement_progress_updates_update_id'), 'announcement_progress_updates', ['update_id'], unique=True)

    # 2. Evidence table
    op.create_table(
        'announcement_evidence',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('evidence_id', sa.String(length=64), nullable=False),
        sa.Column('announcement_id', sa.String(length=64), nullable=False),
        sa.Column('evidence_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('file_url', sa.String(length=300), nullable=False),
        sa.Column('submitted_by', sa.String(length=150), nullable=False),
        sa.Column('submitted_date', sa.String(length=32), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False),
        sa.Column('verification_notes', sa.Text(), nullable=True),
        sa.Column('verified_by', sa.String(length=150), nullable=True),
        sa.Column('verified_date', sa.String(length=32), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_announcement_evidence_announcement_id'), 'announcement_evidence', ['announcement_id'], unique=False)
    op.create_index(op.f('ix_announcement_evidence_evidence_id'), 'announcement_evidence', ['evidence_id'], unique=True)

    # 3. Timeline table
    op.create_table(
        'announcement_timeline',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('event_id', sa.String(length=64), nullable=False),
        sa.Column('announcement_id', sa.String(length=64), nullable=False),
        sa.Column('event_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('timestamp', sa.String(length=32), nullable=False),
        sa.Column('actor', sa.String(length=150), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_announcement_timeline_announcement_id'), 'announcement_timeline', ['announcement_id'], unique=False)

    # 4. Risks table
    op.create_table(
        'announcement_risks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('risk_id', sa.String(length=64), nullable=False),
        sa.Column('announcement_id', sa.String(length=64), nullable=False),
        sa.Column('risk_level', sa.String(length=32), nullable=False),
        sa.Column('risk_reason', sa.Text(), nullable=False),
        sa.Column('triggering_rule', sa.String(length=150), nullable=False),
        sa.Column('detection_date', sa.String(length=32), nullable=False),
        sa.Column('current_progress', sa.Integer(), nullable=False),
        sa.Column('recommended_action', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_announcement_risks_announcement_id'), 'announcement_risks', ['announcement_id'], unique=False)


def downgrade() -> None:
    op.drop_table('announcement_risks')
    op.drop_table('announcement_timeline')
    op.drop_table('announcement_evidence')
    op.drop_table('announcement_progress_updates')
