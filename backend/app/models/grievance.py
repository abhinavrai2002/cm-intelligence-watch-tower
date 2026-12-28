from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class GrievanceModel(Base):
    __tablename__ = "grievances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    ticket_number: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    source_portal: Mapped[str] = mapped_column(String(64), default="Lok Shikayat Nivaran")
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    district_code: Mapped[str] = mapped_column(String(32), index=True)
    subject: Mapped[str] = mapped_column(String(255))
    details: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    registered_date: Mapped[date] = mapped_column(Date)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="PENDING")  # RESOLVED, PENDING, ESCALATED, REJECTED
    is_escalated: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
