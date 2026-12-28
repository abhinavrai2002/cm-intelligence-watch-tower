from datetime import datetime, date
from typing import Optional
from sqlalchemy import String, Integer, Float, DateTime, Date, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class ProjectModel(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    project_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255), index=True)
    department_code: Mapped[str] = mapped_column(String(32), index=True)
    district_code: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    sanctioned_cost_cr: Mapped[float] = mapped_column(Float, default=0.0)
    expenditure_cr: Mapped[float] = mapped_column(Float, default=0.0)
    physical_progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    financial_progress_pct: Mapped[float] = mapped_column(Float, default=0.0)
    target_completion_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="ON_TRACK")  # ON_TRACK, DELAYED, CRITICAL, COMPLETED
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
