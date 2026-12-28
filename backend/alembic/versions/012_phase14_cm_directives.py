"""phase14_cm_directives

Revision ID: 012_phase14_cm_directives
Revises: 011_phase13_ai_intelligence
Create Date: 2026-11-25 12:48:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '012_phase14_cm_directives'
down_revision: Union[str, None] = '011_phase13_ai_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. cm_directives
    op.create_table(
        'cm_directives',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('directive_category', sa.String(length=100), nullable=False),
        sa.Column('issuing_authority', sa.String(length=100), nullable=False, server_default="Hon'ble Chief Minister, Bihar"),
        sa.Column('issue_date', sa.String(length=20), nullable=False),
        sa.Column('source_type', sa.String(length=50), nullable=False, server_default='OFFICIAL_ORDER'),
        sa.Column('source_reference', sa.String(length=255), nullable=True),
        sa.Column('priority', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='REGISTERED'),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('verification_status', sa.String(length=30), nullable=False, server_default='PENDING_SUBMISSION'),
        sa.Column('primary_department_code', sa.String(length=64), nullable=False),
        sa.Column('primary_department_name', sa.String(length=255), nullable=False),
        sa.Column('primary_officer_name', sa.String(length=100), nullable=True),
        sa.Column('primary_officer_designation', sa.String(length=100), nullable=True),
        sa.Column('district_code', sa.String(length=64), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('deadline', sa.String(length=20), nullable=False),
        sa.Column('completion_date', sa.String(length=20), nullable=True),
        sa.Column('is_overdue', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('is_escalated', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('escalation_level', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('risk_level', sa.String(length=20), nullable=False, server_default='LOW'),
        sa.Column('related_project_id', sa.String(length=64), nullable=True),
        sa.Column('related_scheme_id', sa.String(length=64), nullable=True),
        sa.Column('related_announcement_id', sa.String(length=64), nullable=True),
        sa.Column('related_meeting_id', sa.String(length=64), nullable=True),
        sa.Column('related_grievance_id', sa.String(length=64), nullable=True),
        sa.Column('created_by', sa.String(length=100), nullable=False, server_default='CM Secretariat Nodal Cell'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('directive_id')
    )
    op.create_index('ix_cm_directives_directive_id', 'cm_directives', ['directive_id'], unique=True)
    op.create_index('ix_cm_directives_primary_department_code', 'cm_directives', ['primary_department_code'], unique=False)
    op.create_index('ix_cm_directives_district_code', 'cm_directives', ['district_code'], unique=False)
    op.create_index('idx_cm_dir_status_prio', 'cm_directives', ['status', 'priority'], unique=False)
    op.create_index('idx_cm_dir_dept_dist', 'cm_directives', ['primary_department_code', 'district_code'], unique=False)

    # 2. directive_assignments
    op.create_table(
        'directive_assignments',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('assignment_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('department_code', sa.String(length=64), nullable=False),
        sa.Column('department_name', sa.String(length=255), nullable=False),
        sa.Column('responsibility_type', sa.String(length=30), nullable=False, server_default='PRIMARY'),
        sa.Column('officer_name', sa.String(length=100), nullable=True),
        sa.Column('officer_designation', sa.String(length=100), nullable=True),
        sa.Column('assignment_date', sa.String(length=20), nullable=False),
        sa.Column('acknowledged', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('acknowledged_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('department_progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('department_status', sa.String(length=30), nullable=False, server_default='ASSIGNED'),
        sa.Column('department_notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('assignment_id')
    )
    op.create_index('ix_directive_assignments_assignment_id', 'directive_assignments', ['assignment_id'], unique=True)
    op.create_index('ix_directive_assignments_directive_id', 'directive_assignments', ['directive_id'], unique=False)

    # 3. directive_tasks
    op.create_table(
        'directive_tasks',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('task_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('task_title', sa.String(length=255), nullable=False),
        sa.Column('task_description', sa.Text(), nullable=False),
        sa.Column('department_code', sa.String(length=64), nullable=False),
        sa.Column('department_name', sa.String(length=255), nullable=False),
        sa.Column('assigned_user', sa.String(length=100), nullable=True),
        sa.Column('assigned_designation', sa.String(length=100), nullable=True),
        sa.Column('district_code', sa.String(length=64), nullable=True),
        sa.Column('district_name', sa.String(length=100), nullable=True),
        sa.Column('start_date', sa.String(length=20), nullable=False),
        sa.Column('deadline', sa.String(length=20), nullable=False),
        sa.Column('priority', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='NOT_STARTED'),
        sa.Column('progress_pct', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('dependencies_json', sa.Text(), nullable=True),
        sa.Column('evidence_notes', sa.Text(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('task_id')
    )
    op.create_index('ix_directive_tasks_task_id', 'directive_tasks', ['task_id'], unique=True)
    op.create_index('ix_directive_tasks_directive_id', 'directive_tasks', ['directive_id'], unique=False)

    # 4. directive_task_dependencies
    op.create_table(
        'directive_task_dependencies',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('dependency_id', sa.String(length=64), nullable=False),
        sa.Column('task_id', sa.String(length=64), nullable=False),
        sa.Column('prerequisite_task_id', sa.String(length=64), nullable=False),
        sa.Column('dependency_type', sa.String(length=30), nullable=False, server_default='FINISH_TO_START'),
        sa.Column('notes', sa.String(length=255), nullable=True),
        sa.ForeignKeyConstraint(['task_id'], ['directive_tasks.task_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('dependency_id')
    )
    op.create_index('ix_directive_task_dependencies_dependency_id', 'directive_task_dependencies', ['dependency_id'], unique=True)
    op.create_index('ix_directive_task_dependencies_task_id', 'directive_task_dependencies', ['task_id'], unique=False)

    # 5. directive_progress_updates
    op.create_table(
        'directive_progress_updates',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('update_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('task_id', sa.String(length=64), nullable=True),
        sa.Column('reporting_date', sa.String(length=20), nullable=False),
        sa.Column('progress_pct', sa.Float(), nullable=False),
        sa.Column('status_at_update', sa.String(length=30), nullable=False),
        sa.Column('work_completed', sa.Text(), nullable=False),
        sa.Column('work_pending', sa.Text(), nullable=False),
        sa.Column('bottlenecks', sa.Text(), nullable=True),
        sa.Column('support_required', sa.Text(), nullable=True),
        sa.Column('next_steps', sa.Text(), nullable=True),
        sa.Column('estimated_completion_date', sa.String(length=20), nullable=True),
        sa.Column('author_name', sa.String(length=100), nullable=False),
        sa.Column('author_designation', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('update_id')
    )
    op.create_index('ix_directive_progress_updates_update_id', 'directive_progress_updates', ['update_id'], unique=True)
    op.create_index('ix_directive_progress_updates_directive_id', 'directive_progress_updates', ['directive_id'], unique=False)

    # 6. directive_evidence
    op.create_table(
        'directive_evidence',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('evidence_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('task_id', sa.String(length=64), nullable=True),
        sa.Column('evidence_type', sa.String(length=50), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('file_url', sa.String(length=500), nullable=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('submitted_by', sa.String(length=100), nullable=False),
        sa.Column('submission_date', sa.String(length=20), nullable=False),
        sa.Column('verification_status', sa.String(length=30), nullable=False, server_default='SUBMITTED'),
        sa.Column('reviewer_name', sa.String(length=100), nullable=True),
        sa.Column('verification_notes', sa.Text(), nullable=True),
        sa.Column('verified_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('evidence_id')
    )
    op.create_index('ix_directive_evidence_evidence_id', 'directive_evidence', ['evidence_id'], unique=True)
    op.create_index('ix_directive_evidence_directive_id', 'directive_evidence', ['directive_id'], unique=False)

    # 7. directive_verifications
    op.create_table(
        'directive_verifications',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('verification_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('reviewer_name', sa.String(length=100), nullable=False),
        sa.Column('reviewer_designation', sa.String(length=100), nullable=False),
        sa.Column('verification_decision', sa.String(length=30), nullable=False),
        sa.Column('evidence_reviewed_json', sa.Text(), nullable=True),
        sa.Column('compliance_score', sa.Float(), nullable=False, server_default='100.0'),
        sa.Column('verification_notes', sa.Text(), nullable=False),
        sa.Column('verification_timestamp', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('verification_id')
    )
    op.create_index('ix_directive_verifications_verification_id', 'directive_verifications', ['verification_id'], unique=True)
    op.create_index('ix_directive_verifications_directive_id', 'directive_verifications', ['directive_id'], unique=False)

    # 8. directive_status_history
    op.create_table(
        'directive_status_history',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('previous_status', sa.String(length=30), nullable=False),
        sa.Column('new_status', sa.String(length=30), nullable=False),
        sa.Column('actor_name', sa.String(length=100), nullable=False),
        sa.Column('actor_role', sa.String(length=100), nullable=True),
        sa.Column('transition_notes', sa.Text(), nullable=True),
        sa.Column('changed_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_directive_status_history_directive_id', 'directive_status_history', ['directive_id'], unique=False)

    # 9. directive_escalations
    op.create_table(
        'directive_escalations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('escalation_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=False),
        sa.Column('task_id', sa.String(length=64), nullable=True),
        sa.Column('escalation_trigger', sa.String(length=100), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='HIGH'),
        sa.Column('escalation_level', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('assigned_review_authority', sa.String(length=100), nullable=False),
        sa.Column('trigger_date', sa.String(length=20), nullable=False),
        sa.Column('escalation_status', sa.String(length=30), nullable=False, server_default='ACTIVE'),
        sa.Column('resolution_notes', sa.Text(), nullable=True),
        sa.Column('resolved_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['directive_id'], ['cm_directives.directive_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('escalation_id')
    )
    op.create_index('ix_directive_escalations_escalation_id', 'directive_escalations', ['escalation_id'], unique=True)
    op.create_index('ix_directive_escalations_directive_id', 'directive_escalations', ['directive_id'], unique=False)

    # 10. directive_review_meetings
    op.create_table(
        'directive_review_meetings',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('meeting_id', sa.String(length=64), nullable=False),
        sa.Column('meeting_title', sa.String(length=255), nullable=False),
        sa.Column('meeting_date', sa.String(length=20), nullable=False),
        sa.Column('meeting_type', sa.String(length=100), nullable=False),
        sa.Column('chaired_by', sa.String(length=100), nullable=False, server_default="Hon'ble Chief Minister, Bihar"),
        sa.Column('selected_directive_ids_json', sa.Text(), nullable=False),
        sa.Column('departments_involved_json', sa.Text(), nullable=False),
        sa.Column('districts_involved_json', sa.Text(), nullable=True),
        sa.Column('meeting_agenda', sa.Text(), nullable=False),
        sa.Column('review_summary', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='COMPLETED'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('meeting_id')
    )
    op.create_index('ix_directive_review_meetings_meeting_id', 'directive_review_meetings', ['meeting_id'], unique=True)

    # 11. directive_meeting_actions
    op.create_table(
        'directive_meeting_actions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('action_id', sa.String(length=64), nullable=False),
        sa.Column('meeting_id', sa.String(length=64), nullable=False),
        sa.Column('directive_id', sa.String(length=64), nullable=True),
        sa.Column('decision', sa.Text(), nullable=False),
        sa.Column('action_item', sa.Text(), nullable=False),
        sa.Column('responsible_department_code', sa.String(length=64), nullable=False),
        sa.Column('responsible_department_name', sa.String(length=255), nullable=False),
        sa.Column('responsible_user', sa.String(length=100), nullable=True),
        sa.Column('deadline', sa.String(length=20), nullable=False),
        sa.Column('follow_up_status', sa.String(length=30), nullable=False, server_default='PENDING'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.ForeignKeyConstraint(['meeting_id'], ['directive_review_meetings.meeting_id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('action_id')
    )
    op.create_index('ix_directive_meeting_actions_action_id', 'directive_meeting_actions', ['action_id'], unique=True)
    op.create_index('ix_directive_meeting_actions_meeting_id', 'directive_meeting_actions', ['meeting_id'], unique=False)

    # 12. directive_workflow_configurations
    op.create_table(
        'directive_workflow_configurations',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('config_key', sa.String(length=64), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('value_json', sa.Text(), nullable=False),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('config_key')
    )
    op.create_index('ix_directive_workflow_configurations_config_key', 'directive_workflow_configurations', ['config_key'], unique=True)


def downgrade() -> None:
    op.drop_table('directive_workflow_configurations')
    op.drop_table('directive_meeting_actions')
    op.drop_table('directive_review_meetings')
    op.drop_table('directive_escalations')
    op.drop_table('directive_status_history')
    op.drop_table('directive_verifications')
    op.drop_table('directive_evidence')
    op.drop_table('directive_progress_updates')
    op.drop_table('directive_task_dependencies')
    op.drop_table('directive_tasks')
    op.drop_table('directive_assignments')
    op.drop_table('cm_directives')
