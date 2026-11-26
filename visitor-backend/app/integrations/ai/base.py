from abc import ABC, abstractmethod
from typing import Dict, Any


class BaseAIIntegration(ABC):
    """
    Abstract interface for future external AI providers (OpenAI, Gemini, Anthropic, etc.).
    Modular and strictly optional to maintain zero runtime dependency for core operations.
    """

    @abstractmethod
    def is_configured(self) -> bool:
        pass

    @abstractmethod
    def process(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        pass
