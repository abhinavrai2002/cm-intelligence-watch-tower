"""Phase 10 Emergency & Disaster Intelligence Tables

Revision ID: 008_phase10_emergency_intelligence
Revises: 007_phase9_media_intelligence
Create Date: 2026-11-25 02:47:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '008_phase10_emergency_intelligence'
down_revision: Union[str, None] = '007_phase9_media_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Emergency Incidents table
    op.create_table(
        'emergency_incidents',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('incident_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('incident_type', sa.String(length=64), nullable=False),
        sa.Column('incident_category', sa.String(length=64), nullable=False, server_default='NATURAL_DISASTER'),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='MODERATE'),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='Reported'),
        sa.Column('date_reported', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('date_occurred', sa.DateTime(timezone=True), nullable=True),
        sa.Column('last_updated_date', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=64), nullable=False),
        sa.Column('block_name', sa.String(length=100), nullable=True),
        sa.Column('panchayat_name', sa.String(length=100), nullable=True),
        sa.Column('village_name', sa.String(length=100), nullable=True),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('source', sa.String(length=128), nullable=False, server_default='State Emergency Operations Centre (SEOC)'),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Under Verification'),
        sa.Column('reporting_authority', sa.String(length=128), nullable=False, server_default='District Magistrate / DSEO'),
        sa.Column('responsible_department_code', sa.String(length=32), nullable=False, server_default='DIS'),
        sa.Column('responsible_department_name', sa.String(length=128), nullable=False, server_default='Disaster Management Department'),
        sa.Column('incident_commander', sa.String(length=128), nullable=True),
        sa.Column('population_affected', sa.Integer(), nullable=True),
        sa.Column('people_displaced', sa.Integer(), nullable=True),
        sa.Column('casualties_count', sa.Integer(), nullable=True),
        sa.Column('infrastructure_affected', sa.Text(), nullable=True),
        sa.Column('related_announcement_id', sa.String(length=64), nullable=True),
        sa.Column('related_grievance_id', sa.String(length=64), nullable=True),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('related_media_issue_id', sa.String(length=64), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_incidents_id'), 'emergency_incidents', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_incidents_incident_id'), 'emergency_incidents', ['incident_id'], unique=True)
    op.create_index(op.f('ix_emergency_incidents_title'), 'emergency_incidents', ['title'], unique=False)
    op.create_index(op.f('ix_emergency_incidents_district_code'), 'emergency_incidents', ['district_code'], unique=False)
    op.create_index(op.f('ix_emergency_incidents_incident_type'), 'emergency_incidents', ['incident_type'], unique=False)
    op.create_index(op.f('ix_emergency_incidents_status'), 'emergency_incidents', ['status'], unique=False)
    op.create_index(op.f('ix_emergency_incidents_severity'), 'emergency_incidents', ['severity'], unique=False)

    # 2. Status History table
    op.create_table(
        'emergency_incident_status_history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('incident_id', sa.String(length=64), nullable=False),
        sa.Column('from_status', sa.String(length=64), nullable=True),
        sa.Column('to_status', sa.String(length=64), nullable=False),
        sa.Column('user_name', sa.String(length=128), nullable=False),
        sa.Column('timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('reason', sa.String(length=255), nullable=False),
        sa.Column('remarks', sa.Text(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_incident_status_history_id'), 'emergency_incident_status_history', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_incident_status_history_incident_id'), 'emergency_incident_status_history', ['incident_id'], unique=False)

    # 3. Emergency Operations table
    op.create_table(
        'emergency_operations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('operation_id', sa.String(length=64), nullable=False),
        sa.Column('operation_name', sa.String(length=255), nullable=False),
        sa.Column('related_incident_id', sa.String(length=64), nullable=False),
        sa.Column('operation_type', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('responsible_department', sa.String(length=128), nullable=False),
        sa.Column('responsible_authority', sa.String(length=128), nullable=False),
        sa.Column('start_time', sa.DateTime(timezone=True), nullable=False),
        sa.Column('expected_completion', sa.DateTime(timezone=True), nullable=True),
        sa.Column('actual_completion', sa.DateTime(timezone=True), nullable=True),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='Active'),
        sa.Column('priority', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('teams_deployed', sa.String(length=255), nullable=True),
        sa.Column('personnel_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('target_metric', sa.String(length=255), nullable=True),
        sa.Column('completed_actions', sa.Text(), nullable=True),
        sa.Column('pending_actions', sa.Text(), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_operations_id'), 'emergency_operations', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_operations_operation_id'), 'emergency_operations', ['operation_id'], unique=True)
    op.create_index(op.f('ix_emergency_operations_related_incident_id'), 'emergency_operations', ['related_incident_id'], unique=False)

    # 4. Emergency Relief Camps table
    op.create_table(
        'emergency_relief_camps',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('camp_id', sa.String(length=64), nullable=False),
        sa.Column('camp_name', sa.String(length=255), nullable=False),
        sa.Column('related_incident_id', sa.String(length=64), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('block_name', sa.String(length=100), nullable=True),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('camp_type', sa.String(length=64), nullable=False, server_default='Government School / Community Hall'),
        sa.Column('operating_status', sa.String(length=64), nullable=False, server_default='Active'),
        sa.Column('managing_department', sa.String(length=128), nullable=False, server_default='Disaster Management Department / Social Welfare'),
        sa.Column('camp_incharge', sa.String(length=128), nullable=False),
        sa.Column('contact_number', sa.String(length=32), nullable=True),
        sa.Column('capacity', sa.Integer(), nullable=False, server_default='500'),
        sa.Column('current_occupancy', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('opening_date', sa.Date(), nullable=False),
        sa.Column('closing_date', sa.Date(), nullable=True),
        sa.Column('medical_facility_available', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('food_supply_status', sa.String(length=64), nullable=False, server_default='Sufficient'),
        sa.Column('drinking_water_status', sa.String(length=64), nullable=False, server_default='Available'),
        sa.Column('sanitation_units_count', sa.Integer(), nullable=False, server_default='10'),
        sa.Column('special_care_units', sa.String(length=255), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_relief_camps_id'), 'emergency_relief_camps', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_relief_camps_camp_id'), 'emergency_relief_camps', ['camp_id'], unique=True)
    op.create_index(op.f('ix_emergency_relief_camps_district_code'), 'emergency_relief_camps', ['district_code'], unique=False)

    # 5. Emergency Resources table
    op.create_table(
        'emergency_resources',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('resource_id', sa.String(length=64), nullable=False),
        sa.Column('resource_name', sa.String(length=128), nullable=False),
        sa.Column('resource_type', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('responsible_department', sa.String(length=128), nullable=False),
        sa.Column('quantity_available', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('quantity_deployed', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('quantity_reserved', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('quantity_in_maintenance', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('unit_of_measure', sa.String(length=32), nullable=False, server_default='Units'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='Available'),
        sa.Column('last_inspected', sa.DateTime(timezone=True), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_resources_id'), 'emergency_resources', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_resources_resource_id'), 'emergency_resources', ['resource_id'], unique=True)
    op.create_index(op.f('ix_emergency_resources_district_code'), 'emergency_resources', ['district_code'], unique=False)

    # 6. Emergency Resource Requirements table
    op.create_table(
        'emergency_resource_requirements',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('requirement_id', sa.String(length=64), nullable=False),
        sa.Column('incident_id', sa.String(length=64), nullable=False),
        sa.Column('resource_type', sa.String(length=64), nullable=False),
        sa.Column('required_quantity', sa.Integer(), nullable=False),
        sa.Column('available_quantity', sa.Integer(), nullable=False),
        sa.Column('deployed_quantity', sa.Integer(), nullable=False),
        sa.Column('pending_gap', sa.Integer(), nullable=False),
        sa.Column('priority', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='PENDING_ALLOCATION'),
        sa.Column('requesting_district', sa.String(length=100), nullable=False),
        sa.Column('responsible_department', sa.String(length=128), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_resource_requirements_id'), 'emergency_resource_requirements', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_resource_requirements_requirement_id'), 'emergency_resource_requirements', ['requirement_id'], unique=True)
    op.create_index(op.f('ix_emergency_resource_requirements_incident_id'), 'emergency_resource_requirements', ['incident_id'], unique=False)

    # 7. Emergency Alerts table
    op.create_table(
        'emergency_disaster_alerts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('alert_type', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('related_incident_id', sa.String(length=64), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('location', sa.String(length=255), nullable=True),
        sa.Column('source', sa.String(length=128), nullable=False, server_default='Central Water Commission / IMD / SEOC'),
        sa.Column('timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('valid_until', sa.DateTime(timezone=True), nullable=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='Active'),
        sa.Column('action_required', sa.Text(), nullable=False),
        sa.Column('responsible_role', sa.String(length=128), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_disaster_alerts_id'), 'emergency_disaster_alerts', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_disaster_alerts_alert_id'), 'emergency_disaster_alerts', ['alert_id'], unique=True)
    op.create_index(op.f('ix_emergency_disaster_alerts_district_code'), 'emergency_disaster_alerts', ['district_code'], unique=False)

    # 8. Situation Reports table
    op.create_table(
        'emergency_situation_reports',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('report_title', sa.String(length=255), nullable=False),
        sa.Column('report_type', sa.String(length=64), nullable=False, server_default='State Situation Report'),
        sa.Column('related_incident_id', sa.String(length=64), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('reporting_authority', sa.String(length=128), nullable=False, server_default='State Emergency Operations Centre (SEOC)'),
        sa.Column('report_timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('situation_summary', sa.Text(), nullable=False),
        sa.Column('impact_summary', sa.Text(), nullable=False),
        sa.Column('rescue_operations_summary', sa.Text(), nullable=False),
        sa.Column('relief_distribution_summary', sa.Text(), nullable=False),
        sa.Column('camps_summary', sa.Text(), nullable=False),
        sa.Column('critical_resource_gaps', sa.Text(), nullable=True),
        sa.Column('pending_actions', sa.Text(), nullable=False),
        sa.Column('recommendations', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='Published Internally'),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_situation_reports_id'), 'emergency_situation_reports', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_situation_reports_report_id'), 'emergency_situation_reports', ['report_id'], unique=True)

    # 9. Emergency Incident Types table
    op.create_table(
        'emergency_incident_types',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('type_code', sa.String(length=64), nullable=False),
        sa.Column('type_name', sa.String(length=128), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('default_severity', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_emergency_incident_types_id'), 'emergency_incident_types', ['id'], unique=False)
    op.create_index(op.f('ix_emergency_incident_types_type_code'), 'emergency_incident_types', ['type_code'], unique=True)


def downgrade() -> None:
    op.drop_table('emergency_incident_types')
    op.drop_table('emergency_situation_reports')
    op.drop_table('emergency_disaster_alerts')
    op.drop_table('emergency_resource_requirements')
    op.drop_table('emergency_resources')
    op.drop_table('emergency_relief_camps')
    op.drop_table('emergency_operations')
    op.drop_table('emergency_incident_status_history')
    op.drop_table('emergency_incidents')
