"""Phase 16: Security & Administration SQLAlchemy Models.

CM Intelligence Watchtower — Shreesarv Governance Intelligence Platform.
Implements models for:
- UserModel, RoleModel, PermissionModel, UserRoleModel, RolePermissionModel
- AccessScopeModel, AccessRequestModel
- AuditLogModel, UserSessionModel
- SecurityAlertModel, SecurityEventModel
- DataClassificationModel, SystemSettingModel
"""

from datetime import datetime, timezone
import uuid
from typing import Optional, List, Dict, Any

from sqlalchemy import (
    Column,
    String,
    Integer,
    Boolean,
    Float,
    DateTime,
    Text,
    ForeignKey,
    Index,
    JSON,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.db.base import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UserModel(Base):
    """User accounts directory with administrative and governance scopes."""

    __tablename__ = "users"

    user_id = Column(String(64), primary_key=True, default=generate_uuid)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(200), nullable=False)
    phone = Column(String(30), nullable=True)
    designation = Column(String(150), nullable=False, default="Executive Officer")
    
    # Department & Territorial Scope
    department_id = Column(String(64), nullable=True, index=True)
    department_name = Column(String(200), nullable=True)
    assigned_division_id = Column(String(64), nullable=True, index=True)
    assigned_district_id = Column(String(64), nullable=True, index=True)
    assigned_district_name = Column(String(100), nullable=True)
    access_scope = Column(String(50), nullable=False, default="STATEWIDE", index=True)  # STATEWIDE, DIVISION, DISTRICT, DEPARTMENT, RESTRICTED
    
    # Security State
    account_status = Column(String(30), nullable=False, default="ACTIVE", index=True)  # ACTIVE, INACTIVE, LOCKED, SUSPENDED
    failed_login_attempts = Column(Integer, default=0, nullable=False)
    password_hash = Column(String(255), nullable=False, default="pbkdf2_sha256$placeholder")
    is_superadmin = Column(Boolean, default=False, nullable=False)
    must_change_password = Column(Boolean, default=False, nullable=False)
    
    last_login_at = Column(DateTime, nullable=True)
    last_login_ip = Column(String(45), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    roles = relationship("UserRoleModel", back_populates="user", cascade="all, delete-orphan")
    sessions = relationship("UserSessionModel", back_populates="user", cascade="all, delete-orphan")
    access_requests = relationship("AccessRequestModel", back_populates="user", foreign_keys="AccessRequestModel.user_id", cascade="all, delete-orphan")

    __table_args__ = (
        Index("ix_users_status_scope", "account_status", "access_scope"),
        Index("ix_users_dept_dist", "department_id", "assigned_district_id"),
    )


class RoleModel(Base):
    """Dynamic Role definitions with hierarchy and permission mappings."""

    __tablename__ = "roles"

    role_id = Column(String(64), primary_key=True, default=generate_uuid)
    role_name = Column(String(100), unique=True, nullable=False, index=True)
    role_code = Column(String(50), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    hierarchy_level = Column(Integer, default=10, nullable=False)  # 1 = Super Admin, 10 = Read Only
    is_system_role = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    user_roles = relationship("UserRoleModel", back_populates="role", cascade="all, delete-orphan")
    permissions = relationship("RolePermissionModel", back_populates="role", cascade="all, delete-orphan")


class PermissionModel(Base):
    """Granular permissions across all 16 platform modules and 9 action types."""

    __tablename__ = "permissions"

    permission_id = Column(String(64), primary_key=True, default=generate_uuid)
    module = Column(String(50), nullable=False, index=True)  # DASHBOARD, NATIONAL_RANKING, ANNOUNCEMENTS, DISTRICTS, DEPARTMENTS, etc.
    action = Column(String(30), nullable=False, index=True)  # VIEW, CREATE, EDIT, DELETE, APPROVE, VERIFY, EXPORT, ASSIGN, MANAGE
    permission_code = Column(String(100), unique=True, nullable=False, index=True)  # e.g. "reports:export", "cm_directives:approve"
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    role_permissions = relationship("RolePermissionModel", back_populates="permission", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("module", "action", name="uq_permission_module_action"),
    )


class UserRoleModel(Base):
    """Many-to-Many association mapping Users to Roles."""

    __tablename__ = "user_roles"

    id = Column(String(64), primary_key=True, default=generate_uuid)
    user_id = Column(String(64), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    role_id = Column(String(64), ForeignKey("roles.role_id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_by = Column(String(100), nullable=True)
    assigned_at = Column(DateTime, default=utc_now, nullable=False)

    user = relationship("UserModel", back_populates="roles")
    role = relationship("RoleModel", back_populates="user_roles")

    __table_args__ = (
        UniqueConstraint("user_id", "role_id", name="uq_user_role"),
    )


class RolePermissionModel(Base):
    """Many-to-Many association mapping Roles to Permissions."""

    __tablename__ = "role_permissions"

    id = Column(String(64), primary_key=True, default=generate_uuid)
    role_id = Column(String(64), ForeignKey("roles.role_id", ondelete="CASCADE"), nullable=False, index=True)
    permission_id = Column(String(64), ForeignKey("permissions.permission_id", ondelete="CASCADE"), nullable=False, index=True)
    granted_at = Column(DateTime, default=utc_now, nullable=False)

    role = relationship("RoleModel", back_populates="permissions")
    permission = relationship("PermissionModel", back_populates="role_permissions")

    __table_args__ = (
        UniqueConstraint("role_id", "permission_id", name="uq_role_permission"),
    )


class AccessScopeModel(Base):
    """Granular user scope constraints for territorial, departmental, and module restriction."""

    __tablename__ = "access_scopes"

    scope_id = Column(String(64), primary_key=True, default=generate_uuid)
    user_id = Column(String(64), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    scope_type = Column(String(50), nullable=False)  # STATEWIDE, DIVISION, DISTRICT, DEPARTMENT, MODULE_RESTRICTED
    division_id = Column(String(64), nullable=True)
    district_id = Column(String(64), nullable=True)
    department_id = Column(String(64), nullable=True)
    permitted_modules = Column(JSON, nullable=True)  # List of allowed module codes
    restricted_records = Column(JSON, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    valid_until = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)


class AccessRequestModel(Base):
    """Access Request & Approval Workflow ledger."""

    __tablename__ = "access_requests"

    request_id = Column(String(64), primary_key=True, default=generate_uuid)
    user_id = Column(String(64), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    request_type = Column(String(50), nullable=False)  # ROLE_ELEVATION, DISTRICT_ACCESS, DEPARTMENT_ACCESS, MODULE_ACCESS, TEMPORARY_PERMISSION
    requested_role_id = Column(String(64), nullable=True)
    requested_role_name = Column(String(100), nullable=True)
    requested_scope = Column(JSON, nullable=True)  # details of requested scope
    reason = Column(Text, nullable=False)
    status = Column(String(30), nullable=False, default="PENDING", index=True)  # PENDING, APPROVED, REJECTED, EXPIRED
    reviewed_by = Column(String(100), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    review_notes = Column(Text, nullable=True)
    expires_at = Column(DateTime, nullable=True)  # For temporary elevated access
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    user = relationship("UserModel", back_populates="access_requests", foreign_keys=[user_id])


class AuditLogModel(Base):
    """Immutable audit logging across all administrative, security, and data operations."""

    __tablename__ = "audit_logs"

    log_id = Column(String(64), primary_key=True, default=generate_uuid)
    actor_id = Column(String(64), nullable=False, index=True)
    actor_name = Column(String(150), nullable=False)
    actor_role = Column(String(100), nullable=False)
    action = Column(String(80), nullable=False, index=True)  # LOGIN, USER_CREATE, ROLE_UPDATE, DATA_EXPORT, etc.
    module = Column(String(50), nullable=False, index=True)  # SECURITY_ADMIN, REPORTS, CM_DIRECTIVES, etc.
    target_id = Column(String(100), nullable=True)
    target_type = Column(String(80), nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(255), nullable=True)
    severity = Column(String(20), nullable=False, default="INFO", index=True)  # INFO, LOW, MEDIUM, HIGH, CRITICAL
    action_result = Column(String(20), nullable=False, default="SUCCESS", index=True)  # SUCCESS, FAILURE, DENIED
    metadata_payload = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=utc_now, nullable=False, index=True)

    __table_args__ = (
        Index("ix_audit_actor_time", "actor_id", "timestamp"),
        Index("ix_audit_module_action", "module", "action"),
        Index("ix_audit_severity_time", "severity", "timestamp"),
    )


class UserSessionModel(Base):
    """User active sessions tracking, device telemetry, and revocation."""

    __tablename__ = "user_sessions"

    session_id = Column(String(64), primary_key=True, default=generate_uuid)
    user_id = Column(String(64), ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(128), nullable=False, unique=True, index=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(255), nullable=True)
    device_info = Column(String(150), nullable=True)
    session_status = Column(String(20), nullable=False, default="ACTIVE", index=True)  # ACTIVE, REVOKED, EXPIRED
    login_at = Column(DateTime, default=utc_now, nullable=False)
    last_active_at = Column(DateTime, default=utc_now, nullable=False)
    expires_at = Column(DateTime, nullable=False)

    user = relationship("UserModel", back_populates="sessions")


class SecurityAlertModel(Base):
    """Automated security alert events, intrusion detection, and incident response ledger."""

    __tablename__ = "security_alerts"

    alert_id = Column(String(64), primary_key=True, default=generate_uuid)
    alert_type = Column(String(80), nullable=False, index=True)  # FAILED_LOGINS_THRESHOLD, UNAUTHORIZED_ACCESS, etc.
    severity = Column(String(20), nullable=False, default="MEDIUM", index=True)  # LOW, MEDIUM, HIGH, CRITICAL
    alert_status = Column(String(30), nullable=False, default="OPEN", index=True)  # OPEN, INVESTIGATING, RESOLVED, DISMISSED
    user_id = Column(String(64), nullable=True, index=True)
    username = Column(String(100), nullable=True)
    module = Column(String(50), nullable=True)
    description = Column(Text, nullable=False)
    incident_data = Column(JSON, nullable=True)
    investigation_notes = Column(Text, nullable=True)
    resolved_by = Column(String(100), nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False, index=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


class SecurityEventModel(Base):
    """Raw low-level security event stream for anomaly detection."""

    __tablename__ = "security_events"

    event_id = Column(String(64), primary_key=True, default=generate_uuid)
    event_type = Column(String(80), nullable=False, index=True)
    user_id = Column(String(64), nullable=True)
    ip_address = Column(String(45), nullable=True)
    event_payload = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False, index=True)


class DataClassificationModel(Base):
    """Data classification, field masking rules, and privacy controls."""

    __tablename__ = "data_classifications"

    classification_id = Column(String(64), primary_key=True, default=generate_uuid)
    module = Column(String(50), nullable=False, index=True)
    entity_type = Column(String(80), nullable=False)
    field_or_record_identifier = Column(String(100), nullable=False)
    classification_level = Column(String(30), nullable=False, default="INTERNAL")  # PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED
    masking_rule = Column(String(30), nullable=False, default="NONE")  # NONE, MASK_PARTIAL, MASK_FULL, HASH
    export_restricted = Column(Boolean, default=False, nullable=False)
    description = Column(String(255), nullable=True)
    updated_by = Column(String(100), nullable=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    __table_args__ = (
        UniqueConstraint("module", "entity_type", "field_or_record_identifier", name="uq_classification_target"),
    )


class SystemSettingModel(Base):
    """System administration configuration parameters and governance policies."""

    __tablename__ = "system_settings"

    setting_id = Column(String(64), primary_key=True, default=generate_uuid)
    category = Column(String(50), nullable=False, index=True)  # GENERAL, GOVERNANCE, SECURITY, AUTHENTICATION, SESSION, etc.
    setting_key = Column(String(100), unique=True, nullable=False, index=True)
    setting_value = Column(JSON, nullable=False)
    description = Column(Text, nullable=True)
    is_sensitive = Column(Boolean, default=False, nullable=False)
    updated_by = Column(String(100), nullable=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)
