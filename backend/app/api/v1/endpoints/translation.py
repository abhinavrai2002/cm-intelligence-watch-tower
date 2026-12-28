"""
Language Converter (English <-> Hindi) API Endpoints for Bihar Governance Watchtower.
"""

from typing import List
from fastapi import APIRouter, status, HTTPException
from app.schemas.common import ApiResponse
from app.schemas.translation import (
    TranslationRequest,
    TranslationResponse,
    TranslationSample,
    LanguageInfo,
)
from app.services.translation_service import TranslationService

router = APIRouter()


@router.post(
    "/translate",
    response_model=ApiResponse[TranslationResponse],
    status_code=status.HTTP_200_OK,
    summary="Translate Text (English <-> Hindi)",
    description="Bidirectional translation between English and Hindi with chunking, neural API translation, and governance glossary preservation.",
)
async def translate_text(request: TranslationRequest) -> ApiResponse[TranslationResponse]:
    if not request.text or not request.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Input text to translate cannot be empty.",
        )

    try:
        response = await TranslationService.translate(request)
        return ApiResponse(
            data=response,
            message="Translation completed successfully.",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Translation failed: {str(exc)}",
        )


@router.get(
    "/translate/samples",
    response_model=ApiResponse[List[TranslationSample]],
    status_code=status.HTTP_200_OK,
    summary="Get Bilingual Translation Samples",
    description="Returns pre-configured bilingual governance sample texts for quick testing and demonstration.",
)
async def get_translation_samples() -> ApiResponse[List[TranslationSample]]:
    samples = TranslationService.get_samples()
    return ApiResponse(
        data=samples,
        message="Translation samples retrieved successfully.",
    )


@router.get(
    "/translate/languages",
    response_model=ApiResponse[List[LanguageInfo]],
    status_code=status.HTTP_200_OK,
    summary="Get Supported Translation Languages",
    description="Returns list of supported language pairs with metadata.",
)
async def get_supported_languages() -> ApiResponse[List[LanguageInfo]]:
    languages = TranslationService.get_languages()
    return ApiResponse(
        data=languages,
        message="Supported languages retrieved successfully.",
    )
