from typing import List, Optional
from app.repositories.demo_data import DEMO_INTELLIGENCE_MODULES, DEMO_EXECUTIVE_TOOLS
from app.schemas.module import IntelligenceModule, ModuleListResponse


class ModuleService:
    @staticmethod
    async def get_modules(category: Optional[str] = None) -> ModuleListResponse:
        """Fetch all intelligence modules and executive tools."""
        all_modules_data = DEMO_INTELLIGENCE_MODULES + DEMO_EXECUTIVE_TOOLS

        if category:
            all_modules_data = [
                m for m in all_modules_data if m.get("category", "").lower() == category.lower()
            ]

        modules = [IntelligenceModule(**m) for m in all_modules_data]
        active_count = sum(1 for m in modules if m.status in ["AVAILABLE", "IN_DEVELOPMENT"])

        return ModuleListResponse(
            total_modules=len(modules),
            active_in_phase=active_count,
            modules=modules,
        )

    @staticmethod
    async def get_module_by_id(module_id: str) -> Optional[IntelligenceModule]:
        """Fetch module detail by id or code."""
        mod_id_clean = module_id.lower().strip()
        all_modules = DEMO_INTELLIGENCE_MODULES + DEMO_EXECUTIVE_TOOLS
        for m in all_modules:
            if m["id"].lower() == mod_id_clean or m["code"].lower() == mod_id_clean:
                return IntelligenceModule(**m)
        return None
