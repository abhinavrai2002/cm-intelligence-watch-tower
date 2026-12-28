"""Phase 6 Departmental Intelligence Tables

Revision ID: 004_phase6_department_intelligence
Revises: 003_phase5_district_intelligence
Create Date: 2026-11-25 01:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '004_phase6_department_intelligence'
down_revision: Union[str, None] = '003_phase5_district_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Department Details table
    op.create_table(
        'department_details',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=32), nullable=False),
        sa.Column('name', sa.String(length=150), nullable=False),
        sa.Column('short_name', sa.String(length=32), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('lead_designation', sa.String(length=150), nullable=True),
        sa.Column('minister_in_charge', sa.String(length=150), nullable=True),
        sa.Column('additional_chief_secretary', sa.String(length=150), nullable=True),
        sa.Column('secretary_in_charge', sa.String(length=150), nullable=True),
        sa.Column('headquarters', sa.String(length=150), nullable=False),
        sa.Column('budget_allocated_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('budget_utilized_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('utilization_percentage', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('performance_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('performance_grade', sa.String(length=8), nullable=False, server_default='B'),
        sa.Column('performance_status', sa.String(length=32), nullable=False, server_default='ON_TRACK'),
        sa.Column('active_schemes_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('active_projects_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('completed_projects_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('delayed_projects_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('active_cm_commitments_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('overdue_cm_commitments_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('critical_alerts_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('pending_grievances_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('data_source', sa.String(length=100), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='VERIFIED'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_details_code'), 'department_details', ['code'], unique=True)
    op.create_index(op.f('ix_department_details_name'), 'department_details', ['name'], unique=False)
    op.create_index(op.f('ix_department_details_category'), 'department_details', ['category'], unique=False)

    # 2. Department Schemes table
    op.create_table(
        'department_schemes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=False),
        sa.Column('scheme_name', sa.String(length=255), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('supporting_departments', sa.String(length=255), nullable=True),
        sa.Column('scheme_category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('objective', sa.Text(), nullable=True),
        sa.Column('scheme_status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('launch_date', sa.Date(), nullable=True),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('target_metric', sa.String(length=100), nullable=False),
        sa.Column('target_value', sa.Float(), nullable=False, server_default='100.0'),
        sa.Column('achievement_value', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('achievement_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('financial_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('expenditure_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('utilization_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('beneficiaries_target', sa.Integer(), nullable=True),
        sa.Column('beneficiaries_actual', sa.Integer(), nullable=True),
        sa.Column('districts_covered_count', sa.Integer(), nullable=False, server_default='38'),
        sa.Column('data_source', sa.String(length=100), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='VERIFIED'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_schemes_scheme_id'), 'department_schemes', ['scheme_id'], unique=True)
    op.create_index(op.f('ix_department_schemes_dept_code'), 'department_schemes', ['department_code'], unique=False)

    # 3. Department Indicators table
    op.create_table(
        'department_indicators',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('indicator_id', sa.String(length=64), nullable=False),
        sa.Column('indicator_name', sa.String(length=255), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('unit', sa.String(length=32), nullable=False, server_default='%'),
        sa.Column('measurement_methodology', sa.Text(), nullable=True),
        sa.Column('directionality', sa.String(length=32), nullable=False, server_default='HIGHER_IS_BETTER'),
        sa.Column('target_value', sa.Float(), nullable=False, server_default='100.0'),
        sa.Column('actual_value', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('previous_value', sa.Float(), nullable=True),
        sa.Column('benchmark_value', sa.Float(), nullable=True),
        sa.Column('achievement_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('gap_to_target', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('trend', sa.String(length=32), nullable=False, server_default='STABLE'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ON_TRACK'),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('reporting_frequency', sa.String(length=32), nullable=False, server_default='QUARTERLY'),
        sa.Column('data_source', sa.String(length=100), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='VERIFIED'),
        sa.Column('responsible_unit', sa.String(length=100), nullable=True),
        sa.Column('related_scheme_id', sa.String(length=64), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_indicators_indicator_id'), 'department_indicators', ['indicator_id'], unique=True)
    op.create_index(op.f('ix_department_indicators_dept_code'), 'department_indicators', ['department_code'], unique=False)

    # 4. Department Dependencies table
    op.create_table(
        'department_dependencies',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('dependency_id', sa.String(length=64), nullable=False),
        sa.Column('primary_department_code', sa.String(length=32), nullable=False),
        sa.Column('supporting_department_code', sa.String(length=32), nullable=False),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('related_scheme_id', sa.String(length=64), nullable=True),
        sa.Column('related_commitment_id', sa.String(length=64), nullable=True),
        sa.Column('dependency_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='MEDIUM'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='PENDING'),
        sa.Column('initiated_date', sa.Date(), nullable=False),
        sa.Column('expected_resolution_date', sa.Date(), nullable=True),
        sa.Column('resolved_date', sa.Date(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_dependencies_dep_id'), 'department_dependencies', ['dependency_id'], unique=True)

    # 5. Department Bottlenecks table
    op.create_table(
        'department_bottlenecks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('bottleneck_id', sa.String(length=64), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('related_commitment_id', sa.String(length=64), nullable=True),
        sa.Column('related_scheme_id', sa.String(length=64), nullable=True),
        sa.Column('bottleneck_type', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('detection_date', sa.Date(), nullable=False),
        sa.Column('triggering_rule', sa.String(length=100), nullable=False),
        sa.Column('observed_issue', sa.Text(), nullable=False),
        sa.Column('inferred_bottleneck', sa.Text(), nullable=False),
        sa.Column('proposed_action', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_bottlenecks_bneck_id'), 'department_bottlenecks', ['bottleneck_id'], unique=True)

    # 6. Department Alerts table
    op.create_table(
        'department_alerts_p6',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('related_scheme_id', sa.String(length=64), nullable=True),
        sa.Column('related_commitment_id', sa.String(length=64), nullable=True),
        sa.Column('alert_type', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='MEDIUM'),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('source', sa.String(length=100), nullable=False),
        sa.Column('detection_date', sa.Date(), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='RULE_BASED'),
        sa.Column('recommended_action', sa.Text(), nullable=False),
        sa.Column('resolution_status', sa.String(length=32), nullable=False, server_default='OPEN'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_alerts_p6_alert_id'), 'department_alerts_p6', ['alert_id'], unique=True)

    # 7. Department Insights table
    op.create_table(
        'department_insights',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('insight_id', sa.String(length=64), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='MEDIUM'),
        sa.Column('insight_type', sa.String(length=64), nullable=False),
        sa.Column('classification', sa.String(length=32), nullable=False, server_default='RULE-BASED'),
        sa.Column('suggested_action', sa.Text(), nullable=False),
        sa.Column('detection_date', sa.Date(), nullable=False),
        sa.Column('related_id', sa.String(length=64), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_department_insights_insight_id'), 'department_insights', ['insight_id'], unique=True)


def downgrade() -> None:
    op.drop_table('department_insights')
    op.drop_table('department_alerts_p6')
    op.drop_table('department_bottlenecks')
    op.drop_table('department_dependencies')
    op.drop_table('department_indicators')
    op.drop_table('department_schemes')
    op.drop_table('department_details')
