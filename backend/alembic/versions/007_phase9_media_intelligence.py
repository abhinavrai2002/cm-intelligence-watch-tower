"""Phase 9 Media & Public Issue Intelligence Tables

Revision ID: 007_phase9_media_intelligence
Revises: 006_phase8_grievance_intelligence
Create Date: 2026-11-25 02:20:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '007_phase9_media_intelligence'
down_revision: Union[str, None] = '006_phase8_grievance_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Media Articles table
    op.create_table(
        'media_articles',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('article_id', sa.String(length=64), nullable=False),
        sa.Column('headline', sa.String(length=500), nullable=False),
        sa.Column('summary', sa.Text(), nullable=False),
        sa.Column('content', sa.Text(), nullable=True),
        sa.Column('source_id', sa.String(length=64), nullable=True),
        sa.Column('source_name', sa.String(length=128), nullable=False),
        sa.Column('source_type', sa.String(length=64), nullable=False),
        sa.Column('source_url', sa.String(length=500), nullable=True),
        sa.Column('publication_date', sa.Date(), nullable=False),
        sa.Column('publication_time', sa.String(length=32), nullable=True),
        sa.Column('ingestion_date', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('language', sa.String(length=32), nullable=False, server_default='Hindi'),
        sa.Column('news_category', sa.String(length=100), nullable=False),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=64), nullable=False),
        sa.Column('department_code', sa.String(length=32), nullable=True),
        sa.Column('department_name', sa.String(length=128), nullable=True),
        sa.Column('related_public_issue_id', sa.String(length=64), nullable=True),
        sa.Column('related_announcement_id', sa.String(length=64), nullable=True),
        sa.Column('related_grievance_id', sa.String(length=64), nullable=True),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('sentiment', sa.String(length=32), nullable=False, server_default='Neutral'),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='MODERATE'),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Unreviewed'),
        sa.Column('tags', sa.Text(), nullable=True),
        sa.Column('processing_status', sa.String(length=64), nullable=False, server_default='COMPLETED'),
        sa.Column('ingestion_method', sa.String(length=64), nullable=False, server_default='MANUAL'),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_media_articles_id'), 'media_articles', ['id'], unique=False)
    op.create_index(op.f('ix_media_articles_article_id'), 'media_articles', ['article_id'], unique=True)
    op.create_index(op.f('ix_media_articles_headline'), 'media_articles', ['headline'], unique=False)
    op.create_index(op.f('ix_media_articles_source_name'), 'media_articles', ['source_name'], unique=False)
    op.create_index(op.f('ix_media_articles_source_type'), 'media_articles', ['source_type'], unique=False)
    op.create_index(op.f('ix_media_articles_publication_date'), 'media_articles', ['publication_date'], unique=False)
    op.create_index(op.f('ix_media_articles_district_code'), 'media_articles', ['district_code'], unique=False)
    op.create_index(op.f('ix_media_articles_department_code'), 'media_articles', ['department_code'], unique=False)
    op.create_index(op.f('ix_media_articles_related_public_issue_id'), 'media_articles', ['related_public_issue_id'], unique=False)

    # 2. Media Sources table
    op.create_table(
        'media_sources',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('source_id', sa.String(length=64), nullable=False),
        sa.Column('source_name', sa.String(length=128), nullable=False),
        sa.Column('source_url', sa.String(length=255), nullable=True),
        sa.Column('source_type', sa.String(length=64), nullable=False),
        sa.Column('language', sa.String(length=32), nullable=False, server_default='Hindi'),
        sa.Column('coverage_region', sa.String(length=128), nullable=False, server_default='Bihar Statewide'),
        sa.Column('district_coverage', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('collection_method', sa.String(length=64), nullable=False, server_default='RSS'),
        sa.Column('last_successful_collection', sa.DateTime(timezone=True), nullable=True),
        sa.Column('last_collection_attempt', sa.DateTime(timezone=True), nullable=True),
        sa.Column('collection_status', sa.String(length=64), nullable=False, server_default='HEALTHY'),
        sa.Column('articles_collected_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_media_sources_id'), 'media_sources', ['id'], unique=False)
    op.create_index(op.f('ix_media_sources_source_id'), 'media_sources', ['source_id'], unique=True)
    op.create_index(op.f('ix_media_sources_source_name'), 'media_sources', ['source_name'], unique=False)

    # 3. Public Issues table
    op.create_table(
        'public_issues',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('issue_id', sa.String(length=64), nullable=False),
        sa.Column('issue_title', sa.String(length=255), nullable=False),
        sa.Column('issue_description', sa.Text(), nullable=False),
        sa.Column('issue_category', sa.String(length=100), nullable=False),
        sa.Column('issue_subcategory', sa.String(length=100), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('division', sa.String(length=64), nullable=False),
        sa.Column('related_location', sa.String(length=255), nullable=True),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=128), nullable=False),
        sa.Column('issue_origin', sa.String(length=64), nullable=False, server_default='MEDIA_REPORT'),
        sa.Column('first_identified_date', sa.Date(), nullable=False),
        sa.Column('last_updated_date', sa.Date(), nullable=False),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='Newly Identified'),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='MODERATE'),
        sa.Column('priority_score', sa.Float(), nullable=False, server_default='50.0'),
        sa.Column('issue_trend', sa.String(length=32), nullable=False, server_default='STABLE'),
        sa.Column('is_emerging', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('emerging_reason', sa.Text(), nullable=True),
        sa.Column('articles_count', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('unique_sources_count', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('districts_affected_count', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('related_grievance_ids', sa.Text(), nullable=True),
        sa.Column('related_announcement_ids', sa.Text(), nullable=True),
        sa.Column('related_project_ids', sa.Text(), nullable=True),
        sa.Column('response_status', sa.String(length=64), nullable=False, server_default='RESPONSE_REQUIRED'),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Under Review'),
        sa.Column('evidence_sources', sa.Text(), nullable=True),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('cluster_id', sa.String(length=64), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_public_issues_id'), 'public_issues', ['id'], unique=False)
    op.create_index(op.f('ix_public_issues_issue_id'), 'public_issues', ['issue_id'], unique=True)
    op.create_index(op.f('ix_public_issues_issue_title'), 'public_issues', ['issue_title'], unique=False)
    op.create_index(op.f('ix_public_issues_district_code'), 'public_issues', ['district_code'], unique=False)
    op.create_index(op.f('ix_public_issues_department_code'), 'public_issues', ['department_code'], unique=False)
    op.create_index(op.f('ix_public_issues_status'), 'public_issues', ['status'], unique=False)
    op.create_index(op.f('ix_public_issues_is_emerging'), 'public_issues', ['is_emerging'], unique=False)

    # 4. Public Issue Clusters table
    op.create_table(
        'public_issue_clusters',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('cluster_id', sa.String(length=64), nullable=False),
        sa.Column('cluster_title', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('district_name', sa.String(length=100), nullable=False),
        sa.Column('article_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('sources_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('first_detected_date', sa.Date(), nullable=False),
        sa.Column('latest_article_date', sa.Date(), nullable=False),
        sa.Column('status', sa.String(length=64), nullable=False, server_default='MONITORING'),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='MODERATE'),
        sa.Column('similarity_keywords', sa.Text(), nullable=True),
        sa.Column('government_response_status', sa.String(length=64), nullable=False, server_default='PENDING'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_public_issue_clusters_id'), 'public_issue_clusters', ['id'], unique=False)
    op.create_index(op.f('ix_public_issue_clusters_cluster_id'), 'public_issue_clusters', ['cluster_id'], unique=True)

    # 5. Government Media Responses table
    op.create_table(
        'government_media_responses',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('response_id', sa.String(length=64), nullable=False),
        sa.Column('related_issue_id', sa.String(length=64), nullable=False),
        sa.Column('related_article_id', sa.String(length=64), nullable=True),
        sa.Column('department_code', sa.String(length=32), nullable=False),
        sa.Column('department_name', sa.String(length=128), nullable=False),
        sa.Column('response_description', sa.Text(), nullable=False),
        sa.Column('response_type', sa.String(length=64), nullable=False, server_default='Official Statement'),
        sa.Column('response_date', sa.Date(), nullable=False),
        sa.Column('response_source', sa.String(length=128), nullable=False),
        sa.Column('response_url', sa.String(length=255), nullable=True),
        sa.Column('response_status', sa.String(length=64), nullable=False, server_default='Response Identified'),
        sa.Column('action_type', sa.String(length=64), nullable=False, server_default='COMMUNICATION'),
        sa.Column('evidence', sa.Text(), nullable=True),
        sa.Column('verification_status', sa.String(length=64), nullable=False, server_default='Under Review'),
        sa.Column('reviewer', sa.String(length=128), nullable=True),
        sa.Column('remarks', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_government_media_responses_id'), 'government_media_responses', ['id'], unique=False)
    op.create_index(op.f('ix_government_media_responses_response_id'), 'government_media_responses', ['response_id'], unique=True)
    op.create_index(op.f('ix_government_media_responses_related_issue_id'), 'government_media_responses', ['related_issue_id'], unique=False)

    # 6. Media Claim Verifications table
    op.create_table(
        'media_claim_verifications',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('verification_id', sa.String(length=64), nullable=False),
        sa.Column('article_id', sa.String(length=64), nullable=True),
        sa.Column('issue_id', sa.String(length=64), nullable=True),
        sa.Column('claim_text', sa.Text(), nullable=False),
        sa.Column('claim_source', sa.String(length=128), nullable=False),
        sa.Column('review_status', sa.String(length=64), nullable=False, server_default='Under Review'),
        sa.Column('evidence_text', sa.Text(), nullable=True),
        sa.Column('evidence_source', sa.String(length=255), nullable=True),
        sa.Column('reviewer_name', sa.String(length=128), nullable=True),
        sa.Column('review_date', sa.Date(), nullable=False),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('contradictory_points', sa.Text(), nullable=True),
        sa.Column('is_demo', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_media_claim_verifications_id'), 'media_claim_verifications', ['id'], unique=False)
    op.create_index(op.f('ix_media_claim_verifications_verification_id'), 'media_claim_verifications', ['verification_id'], unique=True)

    # 7. Media Public Alerts table
    op.create_table(
        'media_public_alerts',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('alert_id', sa.String(length=64), nullable=False),
        sa.Column('alert_type', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('related_issue_id', sa.String(length=64), nullable=True),
        sa.Column('district_code', sa.String(length=32), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('department_code', sa.String(length=32), nullable=True),
        sa.Column('department_name', sa.String(length=128), nullable=True),
        sa.Column('severity', sa.String(length=32), nullable=False, server_default='HIGH'),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('alert_timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False, server_default='ACTIVE'),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('assigned_role', sa.String(length=64), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_media_public_alerts_id'), 'media_public_alerts', ['id'], unique=False)
    op.create_index(op.f('ix_media_public_alerts_alert_id'), 'media_public_alerts', ['alert_id'], unique=True)

    # 8. Media Issue Categories table
    op.create_table(
        'media_issue_categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('category_code', sa.String(length=64), nullable=False),
        sa.Column('category_name', sa.String(length=128), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('default_severity', sa.String(length=32), nullable=False, server_default='MODERATE'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_media_issue_categories_id'), 'media_issue_categories', ['id'], unique=False)
    op.create_index(op.f('ix_media_issue_categories_category_code'), 'media_issue_categories', ['category_code'], unique=True)

    # 9. Public Issue Timeline Events table
    op.create_table(
        'public_issue_timeline_events',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('issue_id', sa.String(length=64), nullable=False),
        sa.Column('event_type', sa.String(length=64), nullable=False),
        sa.Column('from_status', sa.String(length=64), nullable=True),
        sa.Column('to_status', sa.String(length=64), nullable=True),
        sa.Column('action_by', sa.String(length=128), nullable=False),
        sa.Column('remarks', sa.Text(), nullable=False),
        sa.Column('event_date', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_public_issue_timeline_events_id'), 'public_issue_timeline_events', ['id'], unique=False)
    op.create_index(op.f('ix_public_issue_timeline_events_issue_id'), 'public_issue_timeline_events', ['issue_id'], unique=False)


def downgrade() -> None:
    op.drop_table('public_issue_timeline_events')
    op.drop_table('media_issue_categories')
    op.drop_table('media_public_alerts')
    op.drop_table('media_claim_verifications')
    op.drop_table('government_media_responses')
    op.drop_table('public_issue_clusters')
    op.drop_table('public_issues')
    op.drop_table('media_sources')
    op.drop_table('media_articles')
