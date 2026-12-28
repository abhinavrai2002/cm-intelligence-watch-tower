"""Import all SQLAlchemy models for Alembic autogeneration and Base discovery."""

from app.db.session import Base
from app.models.district import DistrictModel
from app.models.department import DepartmentModel
from app.models.project import ProjectModel
from app.models.announcement import AnnouncementModel
from app.models.grievance import GrievanceModel
from app.models.alert import AlertModel
from app.models.directive import DirectiveModel

__all__ = [
    "Base",
    "DistrictModel",
    "DepartmentModel",
    "ProjectModel",
    "AnnouncementModel",
    "GrievanceModel",
    "AlertModel",
    "DirectiveModel",
]
