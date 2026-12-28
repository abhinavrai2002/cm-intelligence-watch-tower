"""
Translation Request and Response Schemas for CM Watchtower Language Converter.
Supports English <-> Hindi bidirectional translation with metadata.
"""

from typing import List, Optional
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class TranslationRequest(BaseModel):
    text: str = Field(
        ...,
        description="Text to be translated",
        min_length=1,
        max_length=10000,
        examples=["Government of Bihar announces flood relief package for farmers."],
    )
    source_language: str = Field(
        default="en",
        description="Source language code ('en', 'hi', or 'auto')",
        examples=["en"],
    )
    target_language: str = Field(
        default="hi",
        description="Target language code ('en' or 'hi')",
        examples=["hi"],
    )


class TranslationResponse(BaseModel):
    original_text: str = Field(..., description="Original input text")
    translated_text: str = Field(..., description="Bilingual translated text")
    source_language: str = Field(..., description="Resolved source language ('en' or 'hi')")
    target_language: str = Field(..., description="Resolved target language ('en' or 'hi')")
    character_count: int = Field(..., description="Character count of input text")
    word_count: int = Field(..., description="Word count of input text")
    engine_used: str = Field(..., description="Translation engine or provider used")
    latency_ms: float = Field(..., description="Translation execution latency in milliseconds")
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class TranslationSample(BaseModel):
    id: str
    category: str
    english: str
    hindi: str
    department: Optional[str] = None


class LanguageInfo(BaseModel):
    code: str
    name_en: str
    name_hi: str
    flag: str
    script: str
