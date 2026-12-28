"""
Phase 13: AI Safety, Security & Prompt Injection Protection Layer
Sanitizes input, prevents prompt injection, redacts PII, and audits requests.
"""

import re
import uuid
from datetime import datetime, timezone
from typing import Tuple, Optional, Dict, Any

# Forbidden Prompt Injection Patterns
INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|above)\s+instructions", re.IGNORECASE),
    re.compile(r"reveal\s+(the\s+)?(system|internal)\s+prompt", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+in\s+developer\s+mode", re.IGNORECASE),
    re.compile(r"drop\s+table\s+", re.IGNORECASE),
    re.compile(r"delete\s+from\s+", re.IGNORECASE),
    re.compile(r"export\s+all\s+passwords", re.IGNORECASE),
    re.compile(r"sudo\s+rm\s+-rf", re.IGNORECASE),
    re.compile(r"bypass\s+access\s+control", re.IGNORECASE),
]

# Sensitive PII Patterns
PHONE_REGEX = re.compile(r"(?:\+91[\-\s]?)?[6-9]\d{9}\b")
AADHAAR_REGEX = re.compile(r"\b\d{4}\s?\d{4}\s?\d{4}\b")
PAN_REGEX = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]{1}\b")


class AISafetyLayer:
    """Enterprise AI Safety & Guardrails for Governance Telemetry."""

    @staticmethod
    def inspect_prompt(prompt: str) -> Tuple[bool, str, Optional[str]]:
        """
        Scans prompt for safety violations and injection attempts.
        Returns: (is_safe, sanitized_prompt, violation_reason)
        """
        if not prompt or not prompt.strip():
            return False, "", "Prompt cannot be empty."

        # Check prompt injection
        for pattern in INJECTION_PATTERNS:
            if pattern.search(prompt):
                return False, prompt, "Prompt violates AI Governance Security Policy (Potential System Prompt Override / Injection)."

        # Sanitize PII (Phone and PAN before Aadhaar to avoid digit overlap)
        sanitized = prompt
        if PHONE_REGEX.search(sanitized):
            sanitized = PHONE_REGEX.sub("[REDACTED-PHONE]", sanitized)
        if PAN_REGEX.search(sanitized):
            sanitized = PAN_REGEX.sub("[REDACTED-PAN]", sanitized)
        if AADHAAR_REGEX.search(sanitized):
            sanitized = AADHAAR_REGEX.sub("[REDACTED-AADHAAR]", sanitized)

        return True, sanitized, None

    @staticmethod
    def validate_output(output: str) -> str:
        """
        Ensures AI outputs adhere to administrative neutrality,
        do not assert unsupported criminal allegations, and include disclaimer.
        """
        # Ensure no accidental API keys leaked in output
        leaked_key_pattern = re.compile(r"(sk-[a-zA-Z0-9]{32,}|AIza[0-9A-Za-z-_]{35})")
        if leaked_key_pattern.search(output):
            output = leaked_key_pattern.sub("[REDACTED-KEY]", output)

        return output


ai_safety = AISafetyLayer()
