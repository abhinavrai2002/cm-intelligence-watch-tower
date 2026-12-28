"""Phase 11 Financial Intelligence Tables

Revision ID: 009_phase11_financial_intelligence
Revises: 008_phase10_emergency_intelligence
Create Date: 2026-11-25 06:26:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '009_phase11_financial_intelligence'
down_revision: Union[str, None] = '008_phase10_emergency_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Financial Records Table
    op.create_table(
        'financial_records',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('record_id', sa.String(length=64), nullable=False),
        sa.Column('financial_year', sa.String(length=16), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=True),
        sa.Column('scheme_name', sa.String(length=255), nullable=True),
        sa.Column('budget_head', sa.String(length=128), nullable=False),
        sa.Column('budget_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('funds_released_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('expenditure_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('remaining_balance_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('release_date', sa.String(length=32), nullable=True),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('district_code', sa.String(length=16), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('source_of_data', sa.String(length=150), nullable=False, server_default='Comprehensive Financial Management System (CFMS)'),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='Verified'),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_financial_records_record_id'), 'financial_records', ['record_id'], unique=True)
    op.create_index(op.f('ix_financial_records_financial_year'), 'financial_records', ['financial_year'], unique=False)
    op.create_index(op.f('ix_financial_records_department_code'), 'financial_records', ['department_code'], unique=False)
    op.create_index(op.f('ix_financial_records_scheme_id'), 'financial_records', ['scheme_id'], unique=False)
    op.create_index(op.f('ix_financial_records_district_code'), 'financial_records', ['district_code'], unique=False)

    # 2. Budget Allocations Table
    op.create_table(
        'budget_allocations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('allocation_id', sa.String(length=64), nullable=False),
        sa.Column('financial_year', sa.String(length=16), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=True),
        sa.Column('scheme_name', sa.String(length=255), nullable=True),
        sa.Column('budget_head', sa.String(length=128), nullable=False),
        sa.Column('original_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('revised_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('supplementary_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('growth_rate_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_budget_allocations_allocation_id'), 'budget_allocations', ['allocation_id'], unique=True)
    op.create_index(op.f('ix_budget_allocations_financial_year'), 'budget_allocations', ['financial_year'], unique=False)
    op.create_index(op.f('ix_budget_allocations_department_code'), 'budget_allocations', ['department_code'], unique=False)

    # 3. Fund Releases Table
    op.create_table(
        'fund_releases',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('release_id', sa.String(length=64), nullable=False),
        sa.Column('financial_year', sa.String(length=16), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=True),
        sa.Column('scheme_name', sa.String(length=255), nullable=True),
        sa.Column('sanction_order_number', sa.String(length=128), nullable=False),
        sa.Column('allocated_amount_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('released_amount_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('pending_release_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('release_date', sa.String(length=32), nullable=False),
        sa.Column('release_stage', sa.String(length=32), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='Released'),
        sa.Column('days_delayed', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('delay_reason', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_fund_releases_release_id'), 'fund_releases', ['release_id'], unique=True)
    op.create_index(op.f('ix_fund_releases_financial_year'), 'fund_releases', ['financial_year'], unique=False)
    op.create_index(op.f('ix_fund_releases_department_code'), 'fund_releases', ['department_code'], unique=False)

    # 4. Scheme Financial Profiles Table
    op.create_table(
        'scheme_financial_profiles',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=False),
        sa.Column('scheme_name', sa.String(length=255), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('scheme_category', sa.String(length=64), nullable=False),
        sa.Column('budget_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('funds_released_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('expenditure_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('remaining_balance_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('financial_progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('physical_progress_pct', sa.Float(), nullable=True),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('financial_risk_status', sa.String(length=32), nullable=False, server_default='LOW_RISK'),
        sa.Column('mismatch_signal', sa.String(length=64), nullable=True),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='Verified'),
        sa.Column('source', sa.String(length=150), nullable=False, server_default='CFMS / PFMS Bihar'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_scheme_financial_profiles_scheme_id'), 'scheme_financial_profiles', ['scheme_id'], unique=True)
    op.create_index(op.f('ix_scheme_financial_profiles_department_code'), 'scheme_financial_profiles', ['department_code'], unique=False)

    # 5. Financial Risks Table
    op.create_table(
        'financial_risks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('risk_id', sa.String(length=64), nullable=False),
        sa.Column('risk_type', sa.String(length=64), nullable=False),
        sa.Column('risk_severity', sa.String(length=16), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=150), nullable=False),
        sa.Column('scheme_id', sa.String(length=64), nullable=True),
        sa.Column('scheme_name', sa.String(length=255), nullable=True),
        sa.Column('district_code', sa.String(length=16), nullable=True),
        sa.Column('financial_year', sa.String(length=16), nullable=False),
        sa.Column('reporting_period', sa.String(length=32), nullable=False),
        sa.Column('triggering_rule', sa.String(length=255), nullable=False),
        sa.Column('supporting_values', sa.Text(), nullable=False),
        sa.Column('source', sa.String(length=150), nullable=False, server_default='State Financial Rule Engine'),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='New'),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('assigned_reviewer', sa.String(length=150), nullable=True),
        sa.Column('detected_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_financial_risks_risk_id'), 'financial_risks', ['risk_id'], unique=True)
    op.create_index(op.f('ix_financial_risks_department_code'), 'financial_risks', ['department_code'], unique=False)
    op.create_index(op.f('ix_financial_risks_risk_type'), 'financial_risks', ['risk_type'], unique=False)

    # 6. Financial Alerts Table
    op.create_table(
        'financial_alerts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('alert_category', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=16), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=True),
        sa.Column('scheme_id', sa.String(length=64), nullable=True),
        sa.Column('district_code', sa.String(length=16), nullable=True),
        sa.Column('financial_year', sa.String(length=16), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('action_required', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_financial_alerts_alert_id'), 'financial_alerts', ['alert_id'], unique=True)

    # 7. Financial Data Sources Table
    op.create_table(
        'financial_data_sources',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('source_id', sa.String(length=64), nullable=False),
        sa.Column('source_name', sa.String(length=150), nullable=False),
        sa.Column('source_type', sa.String(length=64), nullable=False),
        sa.Column('source_reference', sa.String(length=255), nullable=False),
        sa.Column('source_date', sa.String(length=32), nullable=False),
        sa.Column('last_imported_date', sa.String(length=32), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False, server_default='Verified'),
        sa.Column('data_quality_status', sa.String(length=32), nullable=False, server_default='EXCELLENT'),
        sa.Column('record_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('reviewer_name', sa.String(length=150), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_financial_data_sources_source_id'), 'financial_data_sources', ['source_id'], unique=True)

    # 8. District Financial Profiles Table
    op.create_table(
        'district_financial_profiles',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('district_code', sa.String(length=16), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=100), nullable=False),
        sa.Column('total_allocation_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('funds_released_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('expenditure_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('remaining_balance_cr', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('utilization_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('active_schemes_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('financial_risk_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('top_spending_department', sa.String(length=150), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_district_financial_profiles_district_code'), 'district_financial_profiles', ['district_code'], unique=True)


def downgrade() -> None:
    op.drop_table('district_financial_profiles')
    op.drop_table('financial_data_sources')
    op.drop_table('financial_alerts')
    op.drop_table('financial_risks')
    op.drop_table('scheme_financial_profiles')
    op.drop_table('fund_releases')
    op.drop_table('budget_allocations')
    op.drop_table('financial_records')
