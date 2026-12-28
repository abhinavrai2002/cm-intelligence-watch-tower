"""Phase 12 Other States Innovation Intelligence Tables

Revision ID: 010_phase12_other_states_intelligence
Revises: 009_phase11_financial_intelligence
Create Date: 2026-11-25 07:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '010_phase12_other_states_intelligence'
down_revision: Union[str, None] = '009_phase11_financial_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Indian States Table
    op.create_table(
        'indian_states',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('state_code', sa.String(length=8), nullable=False),
        sa.Column('state_name', sa.String(length=100), nullable=False),
        sa.Column('state_type', sa.String(length=32), nullable=False, server_default='STATE'),
        sa.Column('region', sa.String(length=32), nullable=False),
        sa.Column('capital', sa.String(length=100), nullable=False),
        sa.Column('population_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('governance_index_score', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('innovations_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('active_pilots_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('lead_sectors', sa.String(length=255), nullable=False, server_default=''),
        sa.Column('portal_url', sa.String(length=255), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('state_code'),
        sa.UniqueConstraint('state_name')
    )
    op.create_index(op.f('ix_indian_states_id'), 'indian_states', ['id'], unique=False)
    op.create_index(op.f('ix_indian_states_state_code'), 'indian_states', ['state_code'], unique=True)
    op.create_index(op.f('ix_indian_states_state_name'), 'indian_states', ['state_name'], unique=True)
    op.create_index(op.f('ix_indian_states_state_type'), 'indian_states', ['state_type'], unique=False)
    op.create_index(op.f('ix_indian_states_region'), 'indian_states', ['region'], unique=False)

    # 2. Innovation Sectors Table
    op.create_table(
        'innovation_sectors',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('sector_code', sa.String(length=32), nullable=False),
        sa.Column('sector_name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('bihar_priority_level', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('innovations_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('icon_name', sa.String(length=64), nullable=False, server_default='Layers'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('sector_code'),
        sa.UniqueConstraint('sector_name')
    )
    op.create_index(op.f('ix_innovation_sectors_id'), 'innovation_sectors', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_sectors_sector_code'), 'innovation_sectors', ['sector_code'], unique=True)
    op.create_index(op.f('ix_innovation_sectors_sector_name'), 'innovation_sectors', ['sector_name'], unique=True)
    op.create_index(op.f('ix_innovation_sectors_bihar_priority_level'), 'innovation_sectors', ['bihar_priority_level'], unique=False)

    # 3. Other State Innovations Table
    op.create_table(
        'other_state_innovations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('origin_state_code', sa.String(length=8), nullable=False),
        sa.Column('origin_state_name', sa.String(length=100), nullable=False),
        sa.Column('origin_department', sa.String(length=150), nullable=False),
        sa.Column('sector_code', sa.String(length=32), nullable=False),
        sa.Column('sector_name', sa.String(length=100), nullable=False),
        sa.Column('subsector', sa.String(length=100), nullable=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('problem_addressed', sa.Text(), nullable=False),
        sa.Column('implementation_model', sa.Text(), nullable=False),
        sa.Column('target_beneficiaries', sa.Text(), nullable=False),
        sa.Column('key_outcomes', sa.Text(), nullable=False),
        sa.Column('evidence_of_results', sa.Text(), nullable=False),
        sa.Column('cost_information', sa.Text(), nullable=True),
        sa.Column('implementation_period', sa.String(length=64), nullable=False, server_default='2022-Present'),
        sa.Column('source_references', sa.Text(), nullable=False),
        sa.Column('source_date', sa.String(length=32), nullable=False),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Source Verified'),
        sa.Column('bihar_relevance_score', sa.Float(), nullable=False, server_default='75.0'),
        sa.Column('bihar_relevance_level', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('adaptability_status', sa.String(length=64), nullable=False, server_default='ADAPTABLE'),
        sa.Column('evaluation_status', sa.String(length=64), nullable=False, server_default='Under Evaluation'),
        sa.Column('assigned_department_code', sa.String(length=32), nullable=True),
        sa.Column('assigned_department_name', sa.String(length=150), nullable=True),
        sa.Column('tags', sa.String(length=255), nullable=True),
        sa.Column('lessons_learned', sa.Text(), nullable=True),
        sa.Column('scalability_assessment', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('innovation_id')
    )
    op.create_index(op.f('ix_other_state_innovations_id'), 'other_state_innovations', ['id'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_innovation_id'), 'other_state_innovations', ['innovation_id'], unique=True)
    op.create_index(op.f('ix_other_state_innovations_title'), 'other_state_innovations', ['title'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_origin_state_code'), 'other_state_innovations', ['origin_state_code'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_origin_state_name'), 'other_state_innovations', ['origin_state_name'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_origin_department'), 'other_state_innovations', ['origin_department'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_sector_code'), 'other_state_innovations', ['sector_code'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_sector_name'), 'other_state_innovations', ['sector_name'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_verification_status'), 'other_state_innovations', ['verification_status'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_bihar_relevance_score'), 'other_state_innovations', ['bihar_relevance_score'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_bihar_relevance_level'), 'other_state_innovations', ['bihar_relevance_level'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_adaptability_status'), 'other_state_innovations', ['adaptability_status'], unique=False)
    op.create_index(op.f('ix_other_state_innovations_evaluation_status'), 'other_state_innovations', ['evaluation_status'], unique=False)

    # 4. Innovation Assessments Table
    op.create_table(
        'innovation_assessments',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('assessment_id', sa.String(length=64), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('evaluator_name', sa.String(length=100), nullable=False),
        sa.Column('evaluator_role', sa.String(length=100), nullable=False, server_default='Senior Policy Analyst'),
        sa.Column('relevance_to_priorities', sa.Float(), nullable=False, server_default='8.0'),
        sa.Column('problem_similarity', sa.Float(), nullable=False, server_default='8.0'),
        sa.Column('demographic_fit', sa.Float(), nullable=False, server_default='7.5'),
        sa.Column('administrative_feasibility', sa.Float(), nullable=False, server_default='7.0'),
        sa.Column('financial_feasibility', sa.Float(), nullable=False, server_default='7.5'),
        sa.Column('tech_readiness', sa.Float(), nullable=False, server_default='8.0'),
        sa.Column('legal_feasibility', sa.Float(), nullable=False, server_default='8.5'),
        sa.Column('composite_relevance_score', sa.Float(), nullable=False, server_default='78.0'),
        sa.Column('supporting_rationale', sa.Text(), nullable=False),
        sa.Column('local_adaptation_requirements', sa.Text(), nullable=False),
        sa.Column('implementation_risks', sa.Text(), nullable=False),
        sa.Column('recommendation', sa.String(length=64), nullable=False, server_default='PILOT_RECOMMENDED'),
        sa.Column('assessment_date', sa.String(length=32), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('assessment_id')
    )
    op.create_index(op.f('ix_innovation_assessments_id'), 'innovation_assessments', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_assessments_assessment_id'), 'innovation_assessments', ['assessment_id'], unique=True)
    op.create_index(op.f('ix_innovation_assessments_innovation_id'), 'innovation_assessments', ['innovation_id'], unique=False)
    op.create_index(op.f('ix_innovation_assessments_composite_relevance_score'), 'innovation_assessments', ['composite_relevance_score'], unique=False)

    # 5. Innovation Adaptation Plans Table
    op.create_table(
        'innovation_adaptation_plans',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('plan_id', sa.String(length=64), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('bihar_department_code', sa.String(length=32), nullable=False),
        sa.Column('bihar_department_name', sa.String(length=150), nullable=False),
        sa.Column('pilot_district_code', sa.String(length=32), nullable=False),
        sa.Column('pilot_district_name', sa.String(length=100), nullable=False),
        sa.Column('implementing_agency', sa.String(length=150), nullable=False),
        sa.Column('adaptation_objectives', sa.Text(), nullable=False),
        sa.Column('required_policy_changes', sa.Text(), nullable=False),
        sa.Column('resource_requirements', sa.Text(), nullable=False),
        sa.Column('estimated_budget_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('timeline_months', sa.Integer(), nullable=False, server_default='6'),
        sa.Column('target_beneficiaries_count', sa.Integer(), nullable=False, server_default='50000'),
        sa.Column('success_indicators', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='APPROVED'),
        sa.Column('assigned_officer', sa.String(length=100), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('plan_id')
    )
    op.create_index(op.f('ix_innovation_adaptation_plans_id'), 'innovation_adaptation_plans', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_adaptation_plans_plan_id'), 'innovation_adaptation_plans', ['plan_id'], unique=True)
    op.create_index(op.f('ix_innovation_adaptation_plans_innovation_id'), 'innovation_adaptation_plans', ['innovation_id'], unique=False)
    op.create_index(op.f('ix_innovation_adaptation_plans_bihar_department_code'), 'innovation_adaptation_plans', ['bihar_department_code'], unique=False)
    op.create_index(op.f('ix_innovation_adaptation_plans_pilot_district_code'), 'innovation_adaptation_plans', ['pilot_district_code'], unique=False)

    # 6. Innovation Pilots Table
    op.create_table(
        'innovation_pilots',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('pilot_id', sa.String(length=64), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('plan_id', sa.String(length=64), nullable=True),
        sa.Column('pilot_title', sa.String(length=255), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('start_date', sa.String(length=32), nullable=False),
        sa.Column('end_date', sa.String(length=32), nullable=False),
        sa.Column('milestones_total', sa.Integer(), nullable=False, server_default='5'),
        sa.Column('milestones_completed', sa.Integer(), nullable=False, server_default='3'),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='60.0'),
        sa.Column('allocated_budget_cr', sa.Float(), nullable=False, server_default='5.0'),
        sa.Column('expenditure_cr', sa.Float(), nullable=False, server_default='3.2'),
        sa.Column('beneficiaries_reached', sa.Integer(), nullable=False, server_default='24000'),
        sa.Column('pilot_status', sa.String(length=64), nullable=False, server_default='ACTIVE'),
        sa.Column('key_findings', sa.Text(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('pilot_id')
    )
    op.create_index(op.f('ix_innovation_pilots_id'), 'innovation_pilots', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_pilots_pilot_id'), 'innovation_pilots', ['pilot_id'], unique=True)
    op.create_index(op.f('ix_innovation_pilots_innovation_id'), 'innovation_pilots', ['innovation_id'], unique=False)
    op.create_index(op.f('ix_innovation_pilots_district_code'), 'innovation_pilots', ['district_code'], unique=False)
    op.create_index(op.f('ix_innovation_pilots_department_code'), 'innovation_pilots', ['department_code'], unique=False)

    # 7. Innovation Sources Table
    op.create_table(
        'innovation_sources',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('source_id', sa.String(length=64), nullable=False),
        sa.Column('source_title', sa.String(length=255), nullable=False),
        sa.Column('publisher', sa.String(length=150), nullable=False),
        sa.Column('state_code', sa.String(length=8), nullable=False),
        sa.Column('source_type', sa.String(length=64), nullable=False),
        sa.Column('source_url', sa.String(length=255), nullable=False),
        sa.Column('publication_date', sa.String(length=32), nullable=False),
        sa.Column('retrieval_date', sa.String(length=32), nullable=False),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Verified'),
        sa.Column('related_innovation_id', sa.String(length=64), nullable=True),
        sa.Column('source_notes', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('source_id')
    )
    op.create_index(op.f('ix_innovation_sources_id'), 'innovation_sources', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_sources_source_id'), 'innovation_sources', ['source_id'], unique=True)
    op.create_index(op.f('ix_innovation_sources_state_code'), 'innovation_sources', ['state_code'], unique=False)

    # 8. Innovation Evidence Table
    op.create_table(
        'innovation_evidence',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('evidence_id', sa.String(length=64), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('evidence_type', sa.String(length=64), nullable=False),
        sa.Column('source_reference', sa.String(length=255), nullable=False),
        sa.Column('outcome_evidence', sa.Text(), nullable=False),
        sa.Column('evaluation_methodology', sa.Text(), nullable=False),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Evidence Reviewed'),
        sa.Column('reviewer_name', sa.String(length=100), nullable=False),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('verification_date', sa.String(length=32), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('evidence_id')
    )
    op.create_index(op.f('ix_innovation_evidence_id'), 'innovation_evidence', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_evidence_evidence_id'), 'innovation_evidence', ['evidence_id'], unique=True)
    op.create_index(op.f('ix_innovation_evidence_innovation_id'), 'innovation_evidence', ['innovation_id'], unique=False)

    # 9. Innovation Status History Table
    op.create_table(
        'innovation_status_history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('innovation_id', sa.String(length=64), nullable=False),
        sa.Column('previous_status', sa.String(length=64), nullable=False),
        sa.Column('new_status', sa.String(length=64), nullable=False),
        sa.Column('changed_by', sa.String(length=100), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('changed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_innovation_status_history_id'), 'innovation_status_history', ['id'], unique=False)
    op.create_index(op.f('ix_innovation_status_history_innovation_id'), 'innovation_status_history', ['innovation_id'], unique=False)


def downgrade() -> None:
    op.drop_table('innovation_status_history')
    op.drop_table('innovation_evidence')
    op.drop_table('innovation_sources')
    op.drop_table('innovation_pilots')
    op.drop_table('innovation_adaptation_plans')
    op.drop_table('innovation_assessments')
    op.drop_table('other_state_innovations')
    op.drop_table('innovation_sectors')
    op.drop_table('indian_states')
