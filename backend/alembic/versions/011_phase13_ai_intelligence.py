"""phase13_ai_intelligence

Revision ID: 011_phase13_ai_intelligence
Revises: 010_phase12_other_states_intelligence
Create Date: 2026-11-25 11:25:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '011_phase13_ai_intelligence'
down_revision: Union[str, None] = '010_phase12_other_states_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. ai_conversations
    op.create_table(
        'ai_conversations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('conversation_id', sa.String(length=64), nullable=False),
        sa.Column('user_id', sa.String(length=64), nullable=False, server_default='admin-cm-office'),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('language_preference', sa.String(length=20), nullable=False, server_default='HINDI_ENGLISH'),
        sa.Column('is_pinned', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('is_archived', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('conversation_id')
    )
    op.create_index('ix_ai_conversations_conversation_id', 'ai_conversations', ['conversation_id'], unique=True)
    op.create_index('ix_ai_conversations_user_id', 'ai_conversations', ['user_id'], unique=False)
    op.create_index('idx_ai_conv_user_updated', 'ai_conversations', ['user_id', 'updated_at'], unique=False)

    # 2. ai_messages
    op.create_table(
        'ai_messages',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('message_id', sa.String(length=64), nullable=False),
        sa.Column('conversation_id', sa.String(length=64), nullable=False),
        sa.Column('role', sa.String(length=20), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('tokens_used', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('model_used', sa.String(length=64), nullable=False, server_default='governance-core-v1'),
        sa.Column('provider_used', sa.String(length=64), nullable=False, server_default='local-governance-engine'),
        sa.Column('sources_json', sa.Text(), nullable=True),
        sa.Column('tools_executed_json', sa.Text(), nullable=True),
        sa.Column('is_error', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['conversation_id'], ['ai_conversations.conversation_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('message_id')
    )
    op.create_index('ix_ai_messages_message_id', 'ai_messages', ['message_id'], unique=True)
    op.create_index('ix_ai_messages_conversation_id', 'ai_messages', ['conversation_id'], unique=False)
    op.create_index('idx_ai_msg_conv_created', 'ai_messages', ['conversation_id', 'created_at'], unique=False)

    # 3. ai_provider_configurations
    op.create_table(
        'ai_provider_configurations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('provider_id', sa.String(length=64), nullable=False),
        sa.Column('provider_name', sa.String(length=100), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('is_primary', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('endpoint_url', sa.String(length=255), nullable=True),
        sa.Column('model_name', sa.String(length=100), nullable=False),
        sa.Column('max_tokens', sa.Integer(), nullable=False, server_default='4096'),
        sa.Column('temperature', sa.Float(), nullable=False, server_default='0.2'),
        sa.Column('timeout_seconds', sa.Integer(), nullable=False, server_default='30'),
        sa.Column('context_window_size', sa.Integer(), nullable=False, server_default='16384'),
        sa.Column('rate_limit_rpm', sa.Integer(), nullable=False, server_default='60'),
        sa.Column('has_api_key_configured', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('provider_id')
    )
    op.create_index('ix_ai_provider_configurations_provider_id', 'ai_provider_configurations', ['provider_id'], unique=True)

    # 4. ai_usage_records
    op.create_table(
        'ai_usage_records',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('request_id', sa.String(length=64), nullable=False),
        sa.Column('user_id', sa.String(length=64), nullable=False, server_default='admin'),
        sa.Column('feature', sa.String(length=64), nullable=False),
        sa.Column('provider', sa.String(length=64), nullable=False),
        sa.Column('model', sa.String(length=64), nullable=False),
        sa.Column('prompt_tokens', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('completion_tokens', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('total_tokens', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('duration_ms', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='SUCCESS'),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('request_id')
    )
    op.create_index('ix_ai_usage_records_request_id', 'ai_usage_records', ['request_id'], unique=True)
    op.create_index('ix_ai_usage_records_user_id', 'ai_usage_records', ['user_id'], unique=False)
    op.create_index('idx_ai_usage_feature_created', 'ai_usage_records', ['feature', 'created_at'], unique=False)

    # 5. ai_insights
    op.create_table(
        'ai_insights',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('insight_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='MEDIUM'),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('supporting_records_json', sa.Text(), nullable=True),
        sa.Column('supporting_metrics_json', sa.Text(), nullable=True),
        sa.Column('source_references', sa.Text(), nullable=False),
        sa.Column('suggested_next_steps', sa.Text(), nullable=False),
        sa.Column('confidence_score', sa.Float(), nullable=False, server_default='0.88'),
        sa.Column('review_status', sa.String(length=20), nullable=False, server_default='NEW'),
        sa.Column('reviewer_notes', sa.Text(), nullable=True),
        sa.Column('reviewed_by', sa.String(length=100), nullable=True),
        sa.Column('reviewed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('insight_id')
    )
    op.create_index('ix_ai_insights_insight_id', 'ai_insights', ['insight_id'], unique=True)
    op.create_index('idx_ai_insight_cat_sev', 'ai_insights', ['category', 'severity'], unique=False)

    # 6. ai_recommendations
    op.create_table(
        'ai_recommendations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('recommendation_id', sa.String(length=64), nullable=False),
        sa.Column('category', sa.String(length=64), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('proposed_action', sa.Text(), nullable=False),
        sa.Column('relevant_department_code', sa.String(length=64), nullable=True),
        sa.Column('relevant_district_code', sa.String(length=64), nullable=True),
        sa.Column('priority', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('supporting_evidence', sa.Text(), nullable=False),
        sa.Column('review_status', sa.String(length=20), nullable=False, server_default='NEW'),
        sa.Column('reviewer_notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('recommendation_id')
    )
    op.create_index('ix_ai_recommendations_recommendation_id', 'ai_recommendations', ['recommendation_id'], unique=True)

    # 7. ai_meeting_briefings
    op.create_table(
        'ai_meeting_briefings',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('briefing_id', sa.String(length=64), nullable=False),
        sa.Column('meeting_type', sa.String(length=100), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('reporting_period', sa.String(length=100), nullable=False),
        sa.Column('departments_json', sa.Text(), nullable=True),
        sa.Column('districts_json', sa.Text(), nullable=True),
        sa.Column('executive_summary', sa.Text(), nullable=False),
        sa.Column('key_achievements_json', sa.Text(), nullable=True),
        sa.Column('critical_concerns_json', sa.Text(), nullable=True),
        sa.Column('questions_for_officials_json', sa.Text(), nullable=True),
        sa.Column('follow_up_actions_json', sa.Text(), nullable=True),
        sa.Column('supporting_records_json', sa.Text(), nullable=True),
        sa.Column('generated_by', sa.String(length=100), nullable=False, server_default='AI Decision Support Engine'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('briefing_id')
    )
    op.create_index('ix_ai_meeting_briefings_briefing_id', 'ai_meeting_briefings', ['briefing_id'], unique=True)

    # 8. ai_document_analyses
    op.create_table(
        'ai_document_analyses',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('document_id', sa.String(length=64), nullable=False),
        sa.Column('filename', sa.String(length=255), nullable=False),
        sa.Column('file_type', sa.String(length=20), nullable=False),
        sa.Column('file_size_bytes', sa.Integer(), nullable=False),
        sa.Column('document_category', sa.String(length=100), nullable=False),
        sa.Column('department_code', sa.String(length=64), nullable=True),
        sa.Column('processing_status', sa.String(length=20), nullable=False, server_default='PENDING'),
        sa.Column('extracted_text', sa.Text(), nullable=True),
        sa.Column('executive_summary', sa.Text(), nullable=True),
        sa.Column('key_findings_json', sa.Text(), nullable=True),
        sa.Column('important_dates_json', sa.Text(), nullable=True),
        sa.Column('action_items_json', sa.Text(), nullable=True),
        sa.Column('entities_json', sa.Text(), nullable=True),
        sa.Column('risks_json', sa.Text(), nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('uploaded_by', sa.String(length=100), nullable=False, server_default='Administrative Officer'),
        sa.Column('uploaded_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('processed_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('document_id')
    )
    op.create_index('ix_ai_document_analyses_document_id', 'ai_document_analyses', ['document_id'], unique=True)

    # 9. ai_document_extractions
    op.create_table(
        'ai_document_extractions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('extraction_id', sa.String(length=64), nullable=False),
        sa.Column('document_id', sa.String(length=64), nullable=False),
        sa.Column('entity_type', sa.String(length=64), nullable=False),
        sa.Column('entity_value', sa.String(length=255), nullable=False),
        sa.Column('page_or_section', sa.String(length=64), nullable=True),
        sa.Column('context_snippet', sa.Text(), nullable=False),
        sa.Column('confidence', sa.Float(), nullable=False, server_default='0.90'),
        sa.Column('verification_status', sa.String(length=20), nullable=False, server_default='UNVERIFIED'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['document_id'], ['ai_document_analyses.document_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('extraction_id')
    )
    op.create_index('ix_ai_document_extractions_extraction_id', 'ai_document_extractions', ['extraction_id'], unique=True)
    op.create_index('ix_ai_document_extractions_document_id', 'ai_document_extractions', ['document_id'], unique=False)

    # 10. ai_request_audits
    op.create_table(
        'ai_request_audits',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('audit_id', sa.String(length=64), nullable=False),
        sa.Column('user_id', sa.String(length=64), nullable=False, server_default='admin'),
        sa.Column('action', sa.String(length=64), nullable=False),
        sa.Column('endpoint', sa.String(length=255), nullable=False),
        sa.Column('ip_address', sa.String(length=64), nullable=True),
        sa.Column('safety_check_passed', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('prompt_injection_flagged', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('pii_sanitized', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('details_json', sa.Text(), nullable=True),
        sa.Column('timestamp', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('audit_id')
    )
    op.create_index('ix_ai_request_audits_audit_id', 'ai_request_audits', ['audit_id'], unique=True)
    op.create_index('ix_ai_request_audits_user_id', 'ai_request_audits', ['user_id'], unique=False)
    op.create_index('idx_ai_audit_user_time', 'ai_request_audits', ['user_id', 'timestamp'], unique=False)


def downgrade() -> None:
    op.drop_table('ai_request_audits')
    op.drop_table('ai_document_extractions')
    op.drop_table('ai_document_analyses')
    op.drop_table('ai_meeting_briefings')
    op.drop_table('ai_recommendations')
    op.drop_table('ai_insights')
    op.drop_table('ai_usage_records')
    op.drop_table('ai_provider_configurations')
    op.drop_table('ai_messages')
    op.drop_table('ai_conversations')
