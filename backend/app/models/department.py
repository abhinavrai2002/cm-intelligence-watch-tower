from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class DepartmentModel(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(150), index=True)
    minister_in_charge: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    additional_chief_secretary: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    budget_allocated_cr: Mapped[float] = mapped_column(Float, default=0.0)
    budget_utilized_cr: Mapped[float] = mapped_column(Float, default=0.0)
    utilization_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    active_schemes_count: Mapped[int] = mapped_column(Integer, default=0)
    performance_score: Mapped[float] = mapped_column(Float, default=0.0)
    performance_grade: Mapped[str] = mapped_column(String(8), default="B")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
