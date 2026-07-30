from abc import ABC, abstractmethod

from app.schemas.extraction import ExtractionResponse


class IActionExtractionService(ABC):
    @abstractmethod
    def extract(self, meeting_content: str) -> ExtractionResponse: ...
