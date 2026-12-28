from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class DistrictModel(Base):
    __tablename__ = "districts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    division: Mapped[str] = mapped_column(String(100), index=True)
    headquarters: Mapped[str] = mapped_column(String(100))
    area_sq_km: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    population_approx: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    composite_kpi_score: Mapped[float] = mapped_column(Float, default=0.0)
    composite_rank: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
