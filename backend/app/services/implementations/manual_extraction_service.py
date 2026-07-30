from app.schemas.extraction import ExtractionResponse
from app.services.interfaces.action_extraction_service import IActionExtractionService


class ManualExtractionService(IActionExtractionService):
    def extract(self, meeting_content: str) -> ExtractionResponse:
        return ExtractionResponse(
            mode="manual",
            available=True,
            message="Mode manuel disponible : ajoutez les actions dans le formulaire.",
            actions=[],
        )
