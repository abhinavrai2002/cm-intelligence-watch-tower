"""Phase 8 Public Grievance Intelligence Tables

Revision ID: 006_phase8_grievance_intelligence
Revises: 005_phase7_economic_intelligence
Create Date: 2026-11-25 01:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '006_phase8_grievance_intelligence'
down_revision: Union[str, None] = '005_phase7_economic_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Public Grievances master table
    op.create_table(
        'public_grievances',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('grievance_id', sa.String(length=64), nullable=False),
        sa.Column('citizen_name_masked', sa.String(length=100), nullable=False, server_default='C*** S***'),
        sa.Column('citizen_mobile_masked', sa.String(length=32), nullable=False, server_default='98****1234'),
        sa.Column('citizen_gender', sa.String(length=32), nullable=False, server_default='Prefer not to say'),
        sa.Column('subject', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('category_code', sa.String(length=64), nullable=False),
        sa.Column('category_name', sa.String(length=100), nullable=False),
        sa.Column('subcategory', sa.String(length=100), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=64), nullable=False),
        sa.Column('block_name', sa.String(length=100), nullable=True),
        sa.Column('panchayat_name', sa.String(length=100), nullable=True),
        sa.Column('location_address', sa.String(length=255), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=128), nullable=False),
        sa.Column('responsible_office', sa.String(length=255), nullable=False),
        sa.Column('assigned_officer', sa.String(length=128), nullable=True),
        sa.Column('priority', sa.String(length=32), nullable=False, server_default='MEDIUM'),
        sa.Column('source_channel', sa.String(length=64), nullable=False, server_default='LOK_SHIKAYAT'),
        sa.Column('registration_date', sa.Date(), nullable=False),
        sa.Column('sla_deadline_days', sa.Integer(), nullable=False, server_default='30'),
        sa.Column('sla_deadline_date', sa.Date(), nullable=False),
        sa.Column('resolution_date', sa.Date(), nullable=True),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='REGISTERED'),
        sa.Column('escalation_level', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('is_overdue', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_escalated', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_recurring', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('recurring_cluster_id', sa.String(length=64), nullable=True),
        sa.Column('related_announcement_id', sa.String(length=64), nullable=True),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('resolution_summary', sa.Text(), nullable=True),
        sa.Column('action_taken', sa.Text(), nullable=True),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='NOT_APPLICABLE'),
        sa.Column('verified_by', sa.String(length=128), nullable=True),
        sa.Column('verification_date', sa.Date(), nullable=True),
        sa.Column('verification_remarks', sa.Text(), nullable=True),
        sa.Column('citizen_satisfaction_rating', sa.Integer(), nullable=True),
        sa.Column('citizen_feedback_comment', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_public_grievances_id'), 'public_grievances', ['id'], unique=False)
    op.create_index(op.f('ix_public_grievances_grievance_id'), 'public_grievances', ['grievance_id'], unique=True)
    op.create_index(op.f('ix_public_grievances_district_code'), 'public_grievances', ['district_code'], unique=False)
    op.create_index(op.f('ix_public_grievances_department_code'), 'public_grievances', ['department_code'], unique=False)
    op.create_index(op.f('ix_public_grievances_status'), 'public_grievances', ['status'], unique=False)
    op.create_index(op.f('ix_public_grievances_priority'), 'public_grievances', ['priority'], unique=False)

    # 2. Grievance Categories table
    op.create_table(
        'grievance_categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('category_code', sa.String(length=64), nullable=False),
        sa.Column('category_name', sa.String(length=128), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('default_sla_days', sa.Integer(), nullable=False, server_default='30'),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('subcategories', sa.Text(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grievance_categories_category_code'), 'grievance_categories', ['category_code'], unique=True)

    # 3. Grievance Timeline Events table
    op.create_table(
        'grievance_timeline_events',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('grievance_id', sa.String(length=64), nullable=False),
        sa.Column('event_type', sa.String(length=64), nullable=False),
        sa.Column('from_status', sa.String(length=64), nullable=True),
        sa.Column('to_status', sa.String(length=64), nullable=True),
        sa.Column('action_by', sa.String(length=128), nullable=False),
        sa.Column('remarks', sa.Text(), nullable=False),
        sa.Column('evidence_url', sa.String(length=255), nullable=True),
        sa.Column('event_date', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grievance_timeline_events_grievance_id'), 'grievance_timeline_events', ['grievance_id'], unique=False)

    # 4. Grievance Escalations table
    op.create_table(
        'grievance_escalations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('escalation_id', sa.String(length=64), nullable=False),
        sa.Column('grievance_id', sa.String(length=64), nullable=False),
        sa.Column('escalation_level', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('trigger_reason', sa.String(length=128), nullable=False),
        sa.Column('escalated_from_role', sa.String(length=128), nullable=False),
        sa.Column('escalated_to_role', sa.String(length=128), nullable=False),
        sa.Column('escalation_date', sa.Date(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('action_taken', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grievance_escalations_escalation_id'), 'grievance_escalations', ['escalation_id'], unique=True)
    op.create_index(op.f('ix_grievance_escalations_grievance_id'), 'grievance_escalations', ['grievance_id'], unique=False)

    # 5. Grievance Recurring Clusters table
    op.create_table(
        'grievance_recurring_clusters',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('cluster_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('category_code', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('location_focus', sa.String(length=255), nullable=False),
        sa.Column('complaint_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('pending_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('resolved_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('pattern_description', sa.Text(), nullable=False),
        sa.Column('first_reported_date', sa.Date(), nullable=False),
        sa.Column('latest_reported_date', sa.Date(), nullable=False),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='ACTIVE'),
        sa.Column('suggested_administrative_action', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grievance_recurring_clusters_cluster_id'), 'grievance_recurring_clusters', ['cluster_id'], unique=True)

    # 6. Grievance Alerts table
    op.create_table(
        'grievance_alerts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('alert_type', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('district_code', sa.String(length=32), nullable=True),
        sa.Column('department_code', sa.String(length=32), nullable=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('grievance_count', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('date_raised', sa.Date(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('recommended_action', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_grievance_alerts_alert_id'), 'grievance_alerts', ['alert_id'], unique=True)


def downgrade() -> None:
    op.drop_table('grievance_alerts')
    op.drop_table('grievance_recurring_clusters')
    op.drop_table('grievance_escalations')
    op.drop_table('grievance_timeline_events')
    op.drop_table('grievance_categories')
    op.drop_table('public_grievances')
