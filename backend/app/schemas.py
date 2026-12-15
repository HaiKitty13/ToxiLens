from typing import Optional, Literal
from pydantic import BaseModel, Field, ConfigDict

class AnnotatorMetadataPolitical(BaseModel):
    president_vote_leaning: Literal["1", "2", "3", "Tidak Memilih"]


class Stage1Response(BaseModel):
    text: str
    mode: str
    prediction: str
    confidence: float
    probabilities: dict


class Stage2Response(BaseModel):
    text: str
    mode: str
    predictions: list
    probabilities: dict


class FullPredictionResponse(BaseModel):
    text: str
    mode: str
    stage1: dict
    stage2: Optional[dict] = None


class TextPredictionRequest(BaseModel):
    text: str

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "text": "Dasar bodoh, kamu tidak pantas berada di sini!"
            }
        }
    )


class PoliticalPredictionRequest(BaseModel):
    text: str
    metadata: AnnotatorMetadataPolitical

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "text": "Dasar bodoh, kamu tidak pantas berada di sini!",
                "metadata": {
                    "president_vote_leaning": "2"
                }
            }
        }
    )

