"""Phase 3 National Ranking Intelligence Tables

Revision ID: 001_phase3_national_rankings
Revises: 
Create Date: 2026-11-24 22:30:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '001_phase3_national_rankings'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. National Indices Table
    op.create_table(
        'national_indices',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('index_id', sa.String(length=64), nullable=False),
        sa.Column('name', sa.String(length=200), nullable=False),
        sa.Column('short_name', sa.String(length=64), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('publisher', sa.String(length=150), nullable=False),
        sa.Column('assessment_year', sa.String(length=32), nullable=False),
        sa.Column('publication_date', sa.String(length=32), nullable=True),
        sa.Column('bihar_rank', sa.Integer(), nullable=False),
        sa.Column('total_states', sa.Integer(), nullable=False),
        sa.Column('bihar_score', sa.Float(), nullable=False),
        sa.Column('score_scale', sa.String(length=32), nullable=False),
        sa.Column('ranking_direction', sa.String(length=32), nullable=False),
        sa.Column('previous_rank', sa.Integer(), nullable=True),
        sa.Column('previous_score', sa.Float(), nullable=True),
        sa.Column('rank_change', sa.Integer(), nullable=False),
        sa.Column('score_change', sa.Float(), nullable=False),
        sa.Column('trend', sa.String(length=32), nullable=False),
        sa.Column('assessment_status', sa.String(length=32), nullable=False),
        sa.Column('verification_status', sa.String(length=32), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.Column('data_source', sa.String(length=200), nullable=False),
        sa.Column('source_url', sa.String(length=300), nullable=True),
        sa.Column('lead_department', sa.String(length=150), nullable=False),
        sa.Column('lead_department_code', sa.String(length=32), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('performance_summary', sa.Text(), nullable=True),
        sa.Column('methodology_notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_national_indices_id'), 'national_indices', ['id'], unique=False)
    op.create_index(op.f('ix_national_indices_index_id'), 'national_indices', ['index_id'], unique=True)
    op.create_index(op.f('ix_national_indices_category'), 'national_indices', ['category'], unique=False)
    op.create_index(op.f('ix_national_indices_publisher'), 'national_indices', ['publisher'], unique=False)

    # 2. National Index History Table
    op.create_table(
        'national_index_history',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('index_id', sa.String(length=64), nullable=False),
        sa.Column('year', sa.String(length=32), nullable=False),
        sa.Column('rank', sa.Integer(), nullable=False),
        sa.Column('total_states', sa.Integer(), nullable=False),
        sa.Column('score', sa.Float(), nullable=False),
        sa.Column('national_average', sa.Float(), nullable=True),
        sa.Column('top_state', sa.String(length=100), nullable=True),
        sa.Column('top_score', sa.Float(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_national_index_history_index_id'), 'national_index_history', ['index_id'], unique=False)

    # 3. National Index Indicators Table
    op.create_table(
        'national_index_indicators',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('indicator_code', sa.String(length=64), nullable=False),
        sa.Column('index_id', sa.String(length=64), nullable=False),
        sa.Column('indicator_name', sa.String(length=200), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('weight_pct', sa.Float(), nullable=False),
        sa.Column('bihar_score', sa.Float(), nullable=False),
        sa.Column('benchmark_score', sa.Float(), nullable=False),
        sa.Column('unit', sa.String(length=32), nullable=False),
        sa.Column('indicator_rank', sa.Integer(), nullable=True),
        sa.Column('previous_score', sa.Float(), nullable=True),
        sa.Column('trend', sa.String(length=32), nullable=False),
        sa.Column('performance_status', sa.String(length=32), nullable=False),
        sa.Column('responsible_department', sa.String(length=150), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('potential_intervention', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_national_index_indicators_indicator_code'), 'national_index_indicators', ['indicator_code'], unique=True)
    op.create_index(op.f('ix_national_index_indicators_index_id'), 'national_index_indicators', ['index_id'], unique=False)

    # 4. National Index State Results Table
    op.create_table(
        'national_index_state_results',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('index_id', sa.String(length=64), nullable=False),
        sa.Column('state_code', sa.String(length=16), nullable=False),
        sa.Column('state_name', sa.String(length=100), nullable=False),
        sa.Column('assessment_year', sa.String(length=32), nullable=False),
        sa.Column('rank', sa.Integer(), nullable=False),
        sa.Column('score', sa.Float(), nullable=False),
        sa.Column('category_group', sa.String(length=32), nullable=False),
        sa.Column('is_peer_comparison', sa.Boolean(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_national_index_state_results_index_id'), 'national_index_state_results', ['index_id'], unique=False)

    # 5. Assessment Calendar Table
    op.create_table(
        'national_index_calendar',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('index_id', sa.String(length=64), nullable=False),
        sa.Column('index_name', sa.String(length=200), nullable=False),
        sa.Column('publisher', sa.String(length=150), nullable=False),
        sa.Column('expected_period', sa.String(length=100), nullable=False),
        sa.Column('expected_date', sa.String(length=32), nullable=True),
        sa.Column('responsible_department', sa.String(length=150), nullable=False),
        sa.Column('preparation_status', sa.String(length=64), nullable=False),
        sa.Column('data_collection_status', sa.String(length=64), nullable=False),
        sa.Column('last_assessment_year', sa.String(length=32), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_estimated_date', sa.Boolean(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # 6. Insights Table
    op.create_table(
        'national_index_insights',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('insight_code', sa.String(length=64), nullable=False),
        sa.Column('insight_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False),
        sa.Column('related_index_id', sa.String(length=64), nullable=True),
        sa.Column('related_index_name', sa.String(length=200), nullable=True),
        sa.Column('related_department', sa.String(length=150), nullable=True),
        sa.Column('action_label', sa.String(length=100), nullable=True),
        sa.Column('action_route', sa.String(length=200), nullable=True),
        sa.Column('is_rules_based', sa.Boolean(), nullable=False),
        sa.Column('is_demo', sa.Boolean(), nullable=False),
        sa.Column('generated_date', sa.String(length=32), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_national_index_insights_insight_code'), 'national_index_insights', ['insight_code'], unique=True)


def downgrade() -> None:
    op.drop_table('national_index_insights')
    op.drop_table('national_index_calendar')
    op.drop_table('national_index_state_results')
    op.drop_table('national_index_indicators')
    op.drop_table('national_index_history')
    op.drop_table('national_indices')
