"""Phase 5 District & Divisional Intelligence Tables

Revision ID: 003_phase5_district_intelligence
Revises: 002_phase4_announcements
Create Date: 2026-11-24 23:30:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '003_phase5_district_intelligence'
down_revision: Union[str, None] = '002_phase4_announcements'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Divisions table
    op.create_table(
        'divisions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('division_code', sa.String(length=32), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('headquarters', sa.String(length=100), nullable=False),
        sa.Column('district_count', sa.Integer(), nullable=False),
        sa.Column('average_kpi_score', sa.Float(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_divisions_division_code'), 'divisions', ['division_code'], unique=True)
    op.create_index(op.f('ix_divisions_name'), 'divisions', ['name'], unique=False)

    # 2. District Indicators table
    op.create_table(
        'district_indicators',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('indicator_id', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('value', sa.Float(), nullable=False),
        sa.Column('unit', sa.String(length=32), nullable=False),
        sa.Column('benchmark', sa.Float(), nullable=True),
        sa.Column('trend', sa.String(length=16), nullable=False),
        sa.Column('previous_value', sa.Float(), nullable=True),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('data_source', sa.String(length=255), nullable=False),
        sa.Column('responsible_department', sa.String(length=100), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_district_indicators_indicator_id'), 'district_indicators', ['indicator_id'], unique=False)
    op.create_index(op.f('ix_district_indicators_district_code'), 'district_indicators', ['district_code'], unique=False)
    op.create_index(op.f('ix_district_indicators_category'), 'district_indicators', ['category'], unique=False)

    # 3. District Projects table
    op.create_table(
        'district_projects',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=100), nullable=False),
        sa.Column('department', sa.String(length=100), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('project_category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('start_date', sa.String(length=32), nullable=False),
        sa.Column('target_completion_date', sa.String(length=32), nullable=False),
        sa.Column('revised_completion_date', sa.String(length=32), nullable=True),
        sa.Column('sanctioned_budget_cr', sa.Float(), nullable=False),
        sa.Column('expenditure_cr', sa.Float(), nullable=False),
        sa.Column('progress_pct', sa.Float(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('risk_level', sa.String(length=16), nullable=False),
        sa.Column('nodal_officer', sa.String(length=100), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_district_projects_project_id'), 'district_projects', ['project_id'], unique=True)
    op.create_index(op.f('ix_district_projects_district_code'), 'district_projects', ['district_code'], unique=False)
    op.create_index(op.f('ix_district_projects_division'), 'district_projects', ['division'], unique=False)
    op.create_index(op.f('ix_district_projects_department_code'), 'district_projects', ['department_code'], unique=False)

    # 4. District Alerts table
    op.create_table(
        'district_alerts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=100), nullable=False),
        sa.Column('alert_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=16), nullable=False),
        sa.Column('detected_date', sa.String(length=32), nullable=False),
        sa.Column('source', sa.String(length=100), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False),
        sa.Column('related_id', sa.String(length=64), nullable=True),
        sa.Column('recommended_action', sa.Text(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_district_alerts_alert_id'), 'district_alerts', ['alert_id'], unique=True)
    op.create_index(op.f('ix_district_alerts_district_code'), 'district_alerts', ['district_code'], unique=False)

    # 5. District Insights table
    op.create_table(
        'district_insights',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('insight_id', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('intelligence_type', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=16), nullable=False),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('triggered_rule', sa.String(length=100), nullable=False),
        sa.Column('data_source', sa.String(length=100), nullable=False),
        sa.Column('detection_date', sa.String(length=32), nullable=False),
        sa.Column('recommended_action', sa.Text(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_district_insights_insight_id'), 'district_insights', ['insight_id'], unique=True)
    op.create_index(op.f('ix_district_insights_district_code'), 'district_insights', ['district_code'], unique=False)


def downgrade() -> None:
    op.drop_table('district_insights')
    op.drop_table('district_alerts')
    op.drop_table('district_projects')
    op.drop_table('district_indicators')
    op.drop_table('divisions')
