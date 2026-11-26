from typing import Dict, Any
from app.integrations.ai.base import BaseAIIntegration


class EnquiryAISummarizer(BaseAIIntegration):
    """
    Modular stub for future AI enquiry classification and lead scoring.
    """

    def __init__(self, api_key: str = None):
        self.api_key = api_key

    def is_configured(self) -> bool:
        return bool(self.api_key)

    def process(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        if not self.is_configured():
            return {
                "ai_enabled": False,
                "summary": None,
                "lead_score": None,
            }
        return {
            "ai_enabled": True,
            "summary": f"Summary for enquiry from {payload.get('company_name', 'Visitor')}",
            "lead_score": "High",
        }
