"""Phase 7 Economic & Investment Intelligence Tables

Revision ID: 005_phase7_economic_intelligence
Revises: 004_phase6_department_intelligence
Create Date: 2026-11-25 01:20:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '005_phase7_economic_intelligence'
down_revision: Union[str, None] = '004_phase6_department_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Investment Proposals table
    op.create_table(
        'investment_proposals',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('investment_id', sa.String(length=64), nullable=False),
        sa.Column('project_name', sa.String(length=255), nullable=False),
        sa.Column('investor_name', sa.String(length=255), nullable=False),
        sa.Column('investor_category', sa.String(length=64), nullable=False, server_default='DOMESTIC_LARGE'),
        sa.Column('sector', sa.String(length=100), nullable=False),
        sa.Column('subsector', sa.String(length=100), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=64), nullable=False),
        sa.Column('project_location', sa.String(length=255), nullable=False),
        sa.Column('investment_proposed_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('investment_approved_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('investment_realized_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('expected_employment', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('actual_employment', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('proposal_date', sa.Date(), nullable=False),
        sa.Column('approval_date', sa.Date(), nullable=True),
        sa.Column('expected_completion_date', sa.Date(), nullable=True),
        sa.Column('actual_completion_date', sa.Date(), nullable=True),
        sa.Column('pipeline_stage', sa.String(length=64), nullable=False, server_default='PROPOSAL_RECEIVED'),
        sa.Column('project_status', sa.String(length=32), nullable=False, server_default='ON_TRACK'),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('responsible_department_code', sa.String(length=32), nullable=False, server_default='DEPT-IND'),
        sa.Column('responsible_officer', sa.String(length=150), nullable=True),
        sa.Column('sipb_clearance_number', sa.String(length=100), nullable=True),
        sa.Column('data_source', sa.String(length=150), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='VERIFIED'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_investment_proposals_inv_id'), 'investment_proposals', ['investment_id'], unique=True)
    op.create_index(op.f('ix_investment_proposals_project_name'), 'investment_proposals', ['project_name'], unique=False)
    op.create_index(op.f('ix_investment_proposals_sector'), 'investment_proposals', ['sector'], unique=False)
    op.create_index(op.f('ix_investment_proposals_district_code'), 'investment_proposals', ['district_code'], unique=False)
    op.create_index(op.f('ix_investment_proposals_pipeline_stage'), 'investment_proposals', ['pipeline_stage'], unique=False)

    # 2. Investment Milestones table
    op.create_table(
        'investment_milestones',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('milestone_id', sa.String(length=64), nullable=False),
        sa.Column('investment_id', sa.String(length=64), nullable=False),
        sa.Column('milestone_name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('planned_completion_date', sa.Date(), nullable=False),
        sa.Column('actual_completion_date', sa.Date(), nullable=True),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='PENDING'),
        sa.Column('responsible_agency', sa.String(length=150), nullable=True),
        sa.Column('evidence_doc_name', sa.String(length=255), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_investment_milestones_ms_id'), 'investment_milestones', ['milestone_id'], unique=True)
    op.create_index(op.f('ix_investment_milestones_inv_id'), 'investment_milestones', ['investment_id'], unique=False)

    # 3. Industrial Infrastructure table
    op.create_table(
        'industrial_infrastructure',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('infra_id', sa.String(length=64), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('infra_type', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('managing_authority', sa.String(length=150), nullable=False),
        sa.Column('total_land_acres', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('allotted_land_acres', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('vacant_land_acres', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('power_capacity_mva', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('water_supply_mld', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='OPERATIONAL'),
        sa.Column('occupancy_rate_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('active_units_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('data_source', sa.String(length=150), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='VERIFIED'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_industrial_infrastructure_infra_id'), 'industrial_infrastructure', ['infra_id'], unique=True)
    op.create_index(op.f('ix_industrial_infrastructure_district_code'), 'industrial_infrastructure', ['district_code'], unique=False)

    # 4. Investment Bottlenecks table
    op.create_table(
        'investment_bottlenecks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('bottleneck_id', sa.String(length=64), nullable=False),
        sa.Column('investment_id', sa.String(length=64), nullable=False),
        sa.Column('project_name', sa.String(length=255), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('identified_date', sa.Date(), nullable=False),
        sa.Column('expected_resolution_date', sa.Date(), nullable=True),
        sa.Column('resolved_date', sa.Date(), nullable=True),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='OPEN'),
        sa.Column('resolution_notes', sa.Text(), nullable=True),
        sa.Column('triggering_rule', sa.String(length=100), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_investment_bottlenecks_bnk_id'), 'investment_bottlenecks', ['bottleneck_id'], unique=True)
    op.create_index(op.f('ix_investment_bottlenecks_inv_id'), 'investment_bottlenecks', ['investment_id'], unique=False)

    # 5. Investment Opportunities table
    op.create_table(
        'investment_opportunities',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('opportunity_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=True),
        sa.Column('sector', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('supporting_indicators', sa.Text(), nullable=False),
        sa.Column('data_source', sa.String(length=150), nullable=False),
        sa.Column('date_identified', sa.Date(), nullable=False),
        sa.Column('review_status', sa.String(length=32), nullable=False, server_default='IDENTIFIED'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_investment_opportunities_opp_id'), 'investment_opportunities', ['opportunity_id'], unique=True)


def downgrade() -> None:
    op.drop_table('investment_opportunities')
    op.drop_table('investment_bottlenecks')
    op.drop_table('industrial_infrastructure')
    op.drop_table('investment_milestones')
    op.drop_table('investment_proposals')
