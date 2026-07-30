import json

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.models.action_item import ActionPriority, ActionStatus
from app.schemas.extraction import ExtractedActionPayload, ExtractionResponse
from app.services.interfaces.action_extraction_service import IActionExtractionService

PROMPT = """
Tu es un assistant qui extrait des actions concrètes depuis un compte rendu de réunion.

Pour chaque action identifiée, extrait les champs suivants :
- description : la tâche à accomplir (obligatoire)
- owner : la personne responsable. Si non mentionné, utilise null.
- owner_email : l'email du responsable. Si non mentionné, utilise null.
- due_date : la date d'échéance au format YYYY-MM-DD. Si une date relative est mentionnée (ex: "avant jeudi", "avant vendredi"), calcule la date exacte par rapport à aujourd'hui. Si aucune date n'est mentionnée, utilise null.
- priority : "HIGH", "MEDIUM", ou "LOW" selon l'urgence perçue.
- status : toujours "TODO" pour les nouvelles actions.
- missing_fields : liste les champs manquants parmi ["owner", "due_date"]. Laisse vide [] si tout est renseigné.

Retourne UNIQUEMENT du JSON au format suivant, sans prose ni markdown :
{
  "actions": [
    {
      "description": "...",
      "owner": "... ou null",
      "owner_email": "... ou null",
      "due_date": "YYYY-MM-DD ou null",
      "priority": "HIGH|MEDIUM|LOW",
      "status": "TODO",
      "missing_fields": []
    }
  ]
}
""".strip()


class AIExtractionService(IActionExtractionService):
    def __init__(self) -> None:
        self.settings = get_settings()

    def extract(self, meeting_content: str) -> ExtractionResponse:
        if not self.settings.gemini_api_key:
            return ExtractionResponse(
                mode="ai",
                available=False,
                message="Clé GEMINI_API_KEY absente. Le mode manuel reste disponible.",
                actions=[],
            )

        try:
            client = genai.Client(api_key=self.settings.gemini_api_key)

            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=meeting_content,
                config=types.GenerateContentConfig(
                    system_instruction=PROMPT,
                    response_mime_type="application/json",
                ),
            )

            raw_text = response.text.strip()
            payload = json.loads(raw_text)

            actions = [
                ExtractedActionPayload(
                    description=item.get("description", "Action à préciser"),
                    owner=item.get("owner"),
                    owner_email=item.get("owner_email"),
                    due_date=item.get("due_date"),
                    priority=ActionPriority(item.get("priority", ActionPriority.MEDIUM.value)),
                    status=ActionStatus(item.get("status", ActionStatus.TODO.value)),
                    missing_fields=item.get("missing_fields", []),
                )
                for item in payload.get("actions", [])
            ]

            return ExtractionResponse(
                mode="ai",
                available=True,
                message="Actions proposées par l’IA. Vérifiez avant enregistrement.",
                actions=actions,
            )
        except Exception as exc:  # noqa: BLE001
            return ExtractionResponse(
                mode="ai",
                available=False,
                message=f"Extraction IA indisponible: {exc}",
                actions=[],
            )