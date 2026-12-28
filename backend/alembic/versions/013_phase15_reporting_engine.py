"""phase15_reporting_engine

Revision ID: 013_phase15_reporting_engine
Revises: 012_phase14_cm_directives
Create Date: 2026-11-25 13:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '013_phase15_reporting_engine'
down_revision: Union[str, None] = '012_phase14_cm_directives'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. reports
    op.create_table(
        'reports',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('report_type', sa.String(length=64), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('reporting_period', sa.String(length=64), nullable=False),
        sa.Column('start_date', sa.String(length=20), nullable=False),
        sa.Column('end_date', sa.String(length=20), nullable=False),
        sa.Column('financial_year', sa.String(length=20), nullable=True),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='GENERATED'),
        sa.Column('approval_status', sa.String(length=32), nullable=False, server_default='NOT_SUBMITTED'),
        sa.Column('export_status', sa.String(length=32), nullable=False, server_default='AVAILABLE'),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('classification', sa.String(length=32), nullable=False, server_default='RESTRICTED'),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('generated_by', sa.String(length=128), nullable=False, server_default='CM Secretariat Monitoring Desk'),
        sa.Column('generated_by_role', sa.String(length=128), nullable=True, server_default='Executive Monitoring Officer'),
        sa.Column('data_source_modules', sa.JSON(), nullable=False),
        sa.Column('filters_applied', sa.JSON(), nullable=True),
        sa.Column('summary_content', sa.Text(), nullable=True),
        sa.Column('ai_summary_content', sa.Text(), nullable=True),
        sa.Column('ai_summary_generated', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('data_payload', sa.JSON(), nullable=True),
        sa.Column('data_coverage_pct', sa.Float(), nullable=False, server_default='100.0'),
        sa.Column('missing_data_notes', sa.Text(), nullable=True),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='VERIFIED_INTERNAL'),
        sa.Column('is_demo_data', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('tags', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('archived_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('report_id')
    )
    op.create_index('ix_reports_report_id', 'reports', ['report_id'])
    op.create_index('ix_reports_report_type', 'reports', ['report_type'])
    op.create_index('ix_reports_category', 'reports', ['category'])
    op.create_index('ix_reports_status', 'reports', ['status'])
    op.create_index('ix_reports_approval_status', 'reports', ['approval_status'])
    op.create_index('idx_reports_category_status', 'reports', ['category', 'status'])
    op.create_index('idx_reports_period_dates', 'reports', ['reporting_period', 'start_date', 'end_date'])

    # 2. report_templates
    op.create_table(
        'report_templates',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('template_id', sa.String(length=64), nullable=False),
        sa.Column('template_name', sa.String(length=255), nullable=False),
        sa.Column('template_type', sa.String(length=64), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('frequency', sa.String(length=32), nullable=False, server_default='MONTHLY'),
        sa.Column('default_period_days', sa.Integer(), nullable=False, server_default='7'),
        sa.Column('required_modules', sa.JSON(), nullable=False),
        sa.Column('default_sections', sa.JSON(), nullable=False),
        sa.Column('layout_config', sa.JSON(), nullable=True),
        sa.Column('is_system_template', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('template_id')
    )
    op.create_index('ix_report_templates_template_id', 'report_templates', ['template_id'])
    op.create_index('ix_report_templates_template_type', 'report_templates', ['template_type'])
    op.create_index('ix_report_templates_category', 'report_templates', ['category'])

    # 3. report_configurations
    op.create_table(
        'report_configurations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('config_id', sa.String(length=64), nullable=False),
        sa.Column('config_name', sa.String(length=255), nullable=False),
        sa.Column('template_id', sa.String(length=64), nullable=True),
        sa.Column('category', sa.String(length=64), nullable=False, server_default='CUSTOM'),
        sa.Column('modules', sa.JSON(), nullable=False),
        sa.Column('selected_kpis', sa.JSON(), nullable=True),
        sa.Column('selected_tables', sa.JSON(), nullable=True),
        sa.Column('selected_charts', sa.JSON(), nullable=True),
        sa.Column('filters', sa.JSON(), nullable=True),
        sa.Column('include_ai_summary', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('include_executive_summary', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_by', sa.String(length=128), nullable=False, server_default='System Admin'),
        sa.Column('is_shared', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('config_id')
    )
    op.create_index('ix_report_configurations_config_id', 'report_configurations', ['config_id'])

    # 4. report_schedules
    op.create_table(
        'report_schedules',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('schedule_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('template_id', sa.String(length=64), nullable=False),
        sa.Column('frequency', sa.String(length=32), nullable=False),
        sa.Column('cron_expression', sa.String(length=64), nullable=True),
        sa.Column('schedule_status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('next_run', sa.DateTime(timezone=True), nullable=True),
        sa.Column('previous_run', sa.DateTime(timezone=True), nullable=True),
        sa.Column('run_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('delivery_channels', sa.JSON(), nullable=False),
        sa.Column('recipients', sa.JSON(), nullable=True),
        sa.Column('created_by', sa.String(length=128), nullable=False, server_default='Director, Executive Monitoring'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('schedule_id')
    )
    op.create_index('ix_report_schedules_schedule_id', 'report_schedules', ['schedule_id'])
    op.create_index('ix_report_schedules_frequency', 'report_schedules', ['frequency'])
    op.create_index('ix_report_schedules_schedule_status', 'report_schedules', ['schedule_status'])

    # 5. report_reviews
    op.create_table(
        'report_reviews',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('review_id', sa.String(length=64), nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('reviewer_name', sa.String(length=128), nullable=False),
        sa.Column('reviewer_role', sa.String(length=128), nullable=False),
        sa.Column('review_status', sa.String(length=32), nullable=False, server_default='PENDING'),
        sa.Column('review_comments', sa.Text(), nullable=False),
        sa.Column('recommended_revisions', sa.Text(), nullable=True),
        sa.Column('reviewed_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['report_id'], ['reports.report_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('review_id')
    )
    op.create_index('ix_report_reviews_review_id', 'report_reviews', ['review_id'])
    op.create_index('ix_report_reviews_report_id', 'report_reviews', ['report_id'])

    # 6. report_versions
    op.create_table(
        'report_versions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('version_id', sa.String(length=64), nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('version_number', sa.Integer(), nullable=False),
        sa.Column('change_summary', sa.Text(), nullable=False),
        sa.Column('snapshot_data', sa.JSON(), nullable=True),
        sa.Column('created_by', sa.String(length=128), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['report_id'], ['reports.report_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('version_id')
    )
    op.create_index('ix_report_versions_version_id', 'report_versions', ['version_id'])
    op.create_index('ix_report_versions_report_id', 'report_versions', ['report_id'])

    # 7. report_export_logs
    op.create_table(
        'report_export_logs',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('log_id', sa.String(length=64), nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('export_format', sa.String(length=32), nullable=False),
        sa.Column('exported_by', sa.String(length=128), nullable=False),
        sa.Column('file_size_bytes', sa.Integer(), nullable=True, server_default='0'),
        sa.Column('file_name', sa.String(length=255), nullable=False),
        sa.Column('download_count', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('exported_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['report_id'], ['reports.report_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('log_id')
    )
    op.create_index('ix_report_export_logs_log_id', 'report_export_logs', ['log_id'])
    op.create_index('ix_report_export_logs_report_id', 'report_export_logs', ['report_id'])

    # 8. report_sections
    op.create_table(
        'report_sections',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('section_id', sa.String(length=64), nullable=False),
        sa.Column('report_id', sa.String(length=64), nullable=False),
        sa.Column('section_key', sa.String(length=64), nullable=False),
        sa.Column('section_title', sa.String(length=255), nullable=False),
        sa.Column('section_order', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('section_type', sa.String(length=64), nullable=False, server_default='TABLE'),
        sa.Column('content', sa.JSON(), nullable=True),
        sa.Column('is_visible', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['report_id'], ['reports.report_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('section_id')
    )
    op.create_index('ix_report_sections_section_id', 'report_sections', ['section_id'])
    op.create_index('ix_report_sections_report_id', 'report_sections', ['report_id'])


def downgrade() -> None:
    op.drop_table('report_sections')
    op.drop_table('report_export_logs')
    op.drop_table('report_versions')
    op.drop_table('report_reviews')
    op.drop_table('report_schedules')
    op.drop_table('report_configurations')
    op.drop_table('report_templates')
    op.drop_table('reports')
