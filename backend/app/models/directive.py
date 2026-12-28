from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class DirectiveModel(Base):
    __tablename__ = "directives"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    directive_no: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    issued_date: Mapped[date] = mapped_column(Date)
    compliance_deadline: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    assigned_department_code: Mapped[str] = mapped_column(String(32), index=True)
    priority: Mapped[str] = mapped_column(String(20), default="HIGH")  # CRITICAL, HIGH, MEDIUM
    compliance_status: Mapped[str] = mapped_column(String(32), default="UNDER_COMPLIANCE")  # COMPLIED, UNDER_COMPLIANCE, OVERDUE
    action_taken_report: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
