"""phase16_security_admin

Revision ID: 014_phase16_security_admin
Revises: 013_phase15_reporting_engine
Create Date: 2026-11-25 13:45:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '014_phase16_security_admin'
down_revision: Union[str, None] = '013_phase15_reporting_engine'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. users
    op.create_table(
        'users',
        sa.Column('user_id', sa.String(length=64), primary_key=True),
        sa.Column('username', sa.String(length=100), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('full_name', sa.String(length=200), nullable=False),
        sa.Column('phone', sa.String(length=30), nullable=True),
        sa.Column('designation', sa.String(length=150), nullable=False, server_default='Executive Officer'),
        sa.Column('department_id', sa.String(length=64), nullable=True),
        sa.Column('department_name', sa.String(length=200), nullable=True),
        sa.Column('assigned_division_id', sa.String(length=64), nullable=True),
        sa.Column('assigned_district_id', sa.String(length=64), nullable=True),
        sa.Column('assigned_district_name', sa.String(length=100), nullable=True),
        sa.Column('access_scope', sa.String(length=50), nullable=False, server_default='STATEWIDE'),
        sa.Column('account_status', sa.String(length=30), nullable=False, server_default='ACTIVE'),
        sa.Column('failed_login_attempts', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('password_hash', sa.String(length=255), nullable=False, server_default='pbkdf2_sha256$placeholder'),
        sa.Column('is_superadmin', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('must_change_password', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('last_login_at', sa.DateTime(), nullable=True),
        sa.Column('last_login_ip', sa.String(length=45), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_users_username', 'users', ['username'], unique=True)
    op.create_index('ix_users_email', 'users', ['email'], unique=True)
    op.create_index('ix_users_status_scope', 'users', ['account_status', 'access_scope'])
    op.create_index('ix_users_dept_dist', 'users', ['department_id', 'assigned_district_id'])

    # 2. roles
    op.create_table(
        'roles',
        sa.Column('role_id', sa.String(length=64), primary_key=True),
        sa.Column('role_name', sa.String(length=100), nullable=False),
        sa.Column('role_code', sa.String(length=50), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('hierarchy_level', sa.Integer(), nullable=False, server_default='10'),
        sa.Column('is_system_role', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_roles_role_name', 'roles', ['role_name'], unique=True)
    op.create_index('ix_roles_role_code', 'roles', ['role_code'], unique=True)

    # 3. permissions
    op.create_table(
        'permissions',
        sa.Column('permission_id', sa.String(length=64), primary_key=True),
        sa.Column('module', sa.String(length=50), nullable=False),
        sa.Column('action', sa.String(length=30), nullable=False),
        sa.Column('permission_code', sa.String(length=100), nullable=False),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.UniqueConstraint('module', 'action', name='uq_permission_module_action'),
    )
    op.create_index('ix_permissions_code', 'permissions', ['permission_code'], unique=True)
    op.create_index('ix_permissions_module', 'permissions', ['module'])

    # 4. user_roles
    op.create_table(
        'user_roles',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.user_id', ondelete='CASCADE'), nullable=False),
        sa.Column('role_id', sa.String(length=64), sa.ForeignKey('roles.role_id', ondelete='CASCADE'), nullable=False),
        sa.Column('assigned_by', sa.String(length=100), nullable=True),
        sa.Column('assigned_at', sa.DateTime(), nullable=False),
        sa.UniqueConstraint('user_id', 'role_id', name='uq_user_role'),
    )
    op.create_index('ix_user_roles_user', 'user_roles', ['user_id'])
    op.create_index('ix_user_roles_role', 'user_roles', ['role_id'])

    # 5. role_permissions
    op.create_table(
        'role_permissions',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('role_id', sa.String(length=64), sa.ForeignKey('roles.role_id', ondelete='CASCADE'), nullable=False),
        sa.Column('permission_id', sa.String(length=64), sa.ForeignKey('permissions.permission_id', ondelete='CASCADE'), nullable=False),
        sa.Column('granted_at', sa.DateTime(), nullable=False),
        sa.UniqueConstraint('role_id', 'permission_id', name='uq_role_permission'),
    )
    op.create_index('ix_role_permissions_role', 'role_permissions', ['role_id'])
    op.create_index('ix_role_permissions_perm', 'role_permissions', ['permission_id'])

    # 6. access_scopes
    op.create_table(
        'access_scopes',
        sa.Column('scope_id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.user_id', ondelete='CASCADE'), nullable=False),
        sa.Column('scope_type', sa.String(length=50), nullable=False),
        sa.Column('division_id', sa.String(length=64), nullable=True),
        sa.Column('district_id', sa.String(length=64), nullable=True),
        sa.Column('department_id', sa.String(length=64), nullable=True),
        sa.Column('permitted_modules', sa.JSON(), nullable=True),
        sa.Column('restricted_records', sa.JSON(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('valid_until', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_access_scopes_user', 'access_scopes', ['user_id'])

    # 7. access_requests
    op.create_table(
        'access_requests',
        sa.Column('request_id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.user_id', ondelete='CASCADE'), nullable=False),
        sa.Column('request_type', sa.String(length=50), nullable=False),
        sa.Column('requested_role_id', sa.String(length=64), nullable=True),
        sa.Column('requested_role_name', sa.String(length=100), nullable=True),
        sa.Column('requested_scope', sa.JSON(), nullable=True),
        sa.Column('reason', sa.Text(), nullable=False),
        sa.Column('status', sa.String(length=30), nullable=False, server_default='PENDING'),
        sa.Column('reviewed_by', sa.String(length=100), nullable=True),
        sa.Column('reviewed_at', sa.DateTime(), nullable=True),
        sa.Column('review_notes', sa.Text(), nullable=True),
        sa.Column('expires_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_access_requests_user', 'access_requests', ['user_id'])
    op.create_index('ix_access_requests_status', 'access_requests', ['status'])

    # 8. audit_logs
    op.create_table(
        'audit_logs',
        sa.Column('log_id', sa.String(length=64), primary_key=True),
        sa.Column('actor_id', sa.String(length=64), nullable=False),
        sa.Column('actor_name', sa.String(length=150), nullable=False),
        sa.Column('actor_role', sa.String(length=100), nullable=False),
        sa.Column('action', sa.String(length=80), nullable=False),
        sa.Column('module', sa.String(length=50), nullable=False),
        sa.Column('target_id', sa.String(length=100), nullable=True),
        sa.Column('target_type', sa.String(length=80), nullable=True),
        sa.Column('ip_address', sa.String(length=45), nullable=True),
        sa.Column('user_agent', sa.String(length=255), nullable=True),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='INFO'),
        sa.Column('action_result', sa.String(length=20), nullable=False, server_default='SUCCESS'),
        sa.Column('metadata_payload', sa.JSON(), nullable=True),
        sa.Column('timestamp', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_audit_actor_time', 'audit_logs', ['actor_id', 'timestamp'])
    op.create_index('ix_audit_module_action', 'audit_logs', ['module', 'action'])
    op.create_index('ix_audit_severity_time', 'audit_logs', ['severity', 'timestamp'])

    # 9. user_sessions
    op.create_table(
        'user_sessions',
        sa.Column('session_id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.user_id', ondelete='CASCADE'), nullable=False),
        sa.Column('token_hash', sa.String(length=128), nullable=False),
        sa.Column('ip_address', sa.String(length=45), nullable=True),
        sa.Column('user_agent', sa.String(length=255), nullable=True),
        sa.Column('device_info', sa.String(length=150), nullable=True),
        sa.Column('session_status', sa.String(length=20), nullable=False, server_default='ACTIVE'),
        sa.Column('login_at', sa.DateTime(), nullable=False),
        sa.Column('last_active_at', sa.DateTime(), nullable=False),
        sa.Column('expires_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_user_sessions_user', 'user_sessions', ['user_id'])
    op.create_index('ix_user_sessions_token', 'user_sessions', ['token_hash'], unique=True)

    # 10. security_alerts
    op.create_table(
        'security_alerts',
        sa.Column('alert_id', sa.String(length=64), primary_key=True),
        sa.Column('alert_type', sa.String(length=80), nullable=False),
        sa.Column('severity', sa.String(length=20), nullable=False, server_default='MEDIUM'),
        sa.Column('alert_status', sa.String(length=30), nullable=False, server_default='OPEN'),
        sa.Column('user_id', sa.String(length=64), nullable=True),
        sa.Column('username', sa.String(length=100), nullable=True),
        sa.Column('module', sa.String(length=50), nullable=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('incident_data', sa.JSON(), nullable=True),
        sa.Column('investigation_notes', sa.Text(), nullable=True),
        sa.Column('resolved_by', sa.String(length=100), nullable=True),
        sa.Column('resolved_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_security_alerts_status', 'security_alerts', ['alert_status'])
    op.create_index('ix_security_alerts_severity', 'security_alerts', ['severity'])

    # 11. security_events
    op.create_table(
        'security_events',
        sa.Column('event_id', sa.String(length=64), primary_key=True),
        sa.Column('event_type', sa.String(length=80), nullable=False),
        sa.Column('user_id', sa.String(length=64), nullable=True),
        sa.Column('ip_address', sa.String(length=45), nullable=True),
        sa.Column('event_payload', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_security_events_type', 'security_events', ['event_type'])

    # 12. data_classifications
    op.create_table(
        'data_classifications',
        sa.Column('classification_id', sa.String(length=64), primary_key=True),
        sa.Column('module', sa.String(length=50), nullable=False),
        sa.Column('entity_type', sa.String(length=80), nullable=False),
        sa.Column('field_or_record_identifier', sa.String(length=100), nullable=False),
        sa.Column('classification_level', sa.String(length=30), nullable=False, server_default='INTERNAL'),
        sa.Column('masking_rule', sa.String(length=30), nullable=False, server_default='NONE'),
        sa.Column('export_restricted', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('updated_by', sa.String(length=100), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.UniqueConstraint('module', 'entity_type', 'field_or_record_identifier', name='uq_classification_target'),
    )

    # 13. system_settings
    op.create_table(
        'system_settings',
        sa.Column('setting_id', sa.String(length=64), primary_key=True),
        sa.Column('category', sa.String(length=50), nullable=False),
        sa.Column('setting_key', sa.String(length=100), nullable=False),
        sa.Column('setting_value', sa.JSON(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('is_sensitive', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('updated_by', sa.String(length=100), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_system_settings_key', 'system_settings', ['setting_key'], unique=True)
    op.create_index('ix_system_settings_cat', 'system_settings', ['category'])


def downgrade() -> None:
    op.drop_table('system_settings')
    op.drop_table('data_classifications')
    op.drop_table('security_events')
    op.drop_table('security_alerts')
    op.drop_table('user_sessions')
    op.drop_table('audit_logs')
    op.drop_table('access_requests')
    op.drop_table('access_scopes')
    op.drop_table('role_permissions')
    op.drop_table('user_roles')
    op.drop_table('permissions')
    op.drop_table('roles')
    op.drop_table('users')
