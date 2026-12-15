
from fastapi import APIRouter, HTTPException

from app.schemas import (
    TextPredictionRequest,
    PoliticalPredictionRequest,
)

from app.services.model_service import model_service


router = APIRouter(
    prefix="/api/v1",
    tags=["Prediction"]
)


# =========================================
# SHARED HELPERS
# =========================================

def get_metadata(request, mode):

    if mode == "metadata_political":
        metadata = getattr(request, "metadata", None)

        if metadata is None:
            raise HTTPException(
                status_code=400,
                detail="Metadata wajib diisi."
            )

        if isinstance(metadata, dict):
            return metadata

        return metadata

    return None


def handle_prediction(func, request, mode, **kwargs):
    try:
        metadata = get_metadata(request, mode)

        result = func(
            text=request.text,
            mode=mode,
            metadata=metadata,
            **kwargs
        )

        return result

    except HTTPException:
        raise

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


def run_full_prediction(request, mode, model_family=None):
    try:
        metadata = get_metadata(request, mode)

        result = model_service.predict(
            text=request.text,
            mode=mode,
            metadata=metadata,
            **(
                {"model_family": model_family}
                if model_family else {}
            )
        )

        return {
            "text": request.text,
            "mode": mode,
            "stage1": result["stage1"],
            "stage2": result["stage2"]
        }

    except HTTPException:
        raise

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


def run_stage1_prediction(request, mode):
    try:
        metadata = get_metadata(request, mode)

        result = model_service.predict_stage1(
            text=request.text,
            mode=mode,
            metadata=metadata
        )

        return {
            "text": request.text,
            "mode": mode,
            "stage1": result
        }

    except HTTPException:
        raise

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


def run_stage2_prediction(request, mode):
    try:
        metadata = get_metadata(request, mode)

        result = model_service.predict_stage2(
            text=request.text,
            mode=mode,
            metadata=metadata
        )

        return {
            "text": request.text,
            "mode": mode,
            "stage2": result
        }

    except HTTPException:
        raise

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# =========================================
# INDOBERTWEET ENDPOINTS
# =========================================


@router.post("/predict/metadata-political", tags=["IndoBERTweet"])
def predict_metadata_political(request: PoliticalPredictionRequest):
    """Model terbaik: IndoBERTweet + preferensi politik, untuk satu kelompok."""
    return run_full_prediction(request, mode="metadata_political")


@router.post("/predict/metadata-political/groups", tags=["IndoBERTweet"])
def predict_metadata_political_groups(request: TextPredictionRequest):
    """
    Model terbaik untuk keempat kelompok preferensi politik sekaligus
    (1, 2, 3, Tidak Memilih), plus prediksi gabungan (rata-rata probabilitas
    seluruh kelompok). Stage 2 per kelompok hanya diisi untuk kelompok yang toxic.
    """
    try:
        result = model_service.predict_political_groups(request.text)
        return {
            "text": request.text,
            "mode": "metadata_political",
            "overall": result["overall"],
            "groups": result["groups"],
        }

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
