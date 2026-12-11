import os
import logging
from contextlib import asynccontextmanager

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware

from services.gemini_service import GeminiService, AIServiceError
from utils.pdf_utils import extract_text_from_pdf, clean_text, PDFExtractionError

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(name)s: %(message)s")
logger = logging.getLogger("research-assistant")

# ---------------------------------------------------------------------------
# Configuration (all overridable from backend/.env)
# ---------------------------------------------------------------------------
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "20"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024
MAX_TEXT_CHARS = 500_000        # largest paper text accepted by AI endpoints
MAX_QUESTION_CHARS = 1_000      # longest question accepted

DEFAULT_ORIGINS = ",".join(
    f"http://{host}:{port}" for host in ("localhost", "127.0.0.1") for port in (5173, 5174, 5175)
)
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", DEFAULT_ORIGINS).split(",") if o.strip()]

# ---------------------------------------------------------------------------
# Startup: create the Gemini service once so configuration errors show early
# ---------------------------------------------------------------------------
_gemini_service: GeminiService | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _gemini_service
    try:
        _gemini_service = GeminiService()
        logger.info("GeminiService initialized.")
    except ValueError as e:
        # No keys configured: the app still starts, AI endpoints return 503
        logger.warning("GeminiService not initialized: %s", e)
    yield


app = FastAPI(
    title="AI Research Paper Summarization and Question Answering System",
    version="2.1",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def get_service() -> GeminiService:
    if _gemini_service is None:
        raise HTTPException(
            status_code=503,
            detail="No Gemini API key is configured. Copy backend/.env.example to backend/.env, "
                   "add your key, and restart the server.",
        )
    return _gemini_service


def validate_text(text: str) -> str:
    text = text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="No paper text was provided.")
    if len(text) > MAX_TEXT_CHARS:
        raise HTTPException(status_code=413, detail="The paper text is too long.")
    return text


def run_ai(fn, *args):
    """Run an AI call and convert errors into safe HTTP responses."""
    try:
        return fn(*args)
    except HTTPException:
        raise
    except AIServiceError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception:
        logger.exception("Unexpected error in %s", getattr(fn, "__name__", "AI call"))
        raise HTTPException(status_code=500, detail="Something went wrong on the server. Please try again.")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/")
async def root():
    return {"status": "success", "message": "AI Research Paper Summarization API is running", "version": "2.1"}


@app.get("/health")
async def health():
    return {"status": "ok", "api_key_configured": _gemini_service is not None}


@app.post("/upload")
async def upload_paper(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    pdf_content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(pdf_content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail=f"File is too large. Maximum size is {MAX_UPLOAD_MB} MB.")
    if not pdf_content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="This file does not look like a valid PDF.")

    try:
        processed_text = clean_text(extract_text_from_pdf(pdf_content))
    except PDFExtractionError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logger.exception("PDF processing failed")
        raise HTTPException(status_code=500, detail="Could not process this PDF.")

    if not processed_text:
        raise HTTPException(
            status_code=422,
            detail="No text could be extracted. The PDF may be a scanned image without a text layer.",
        )

    return {
        "filename": os.path.basename(file.filename),
        "content": processed_text,
        "char_count": len(processed_text),
    }


@app.post("/analyze")
def analyze_paper(text: str = Form(...)):
    return run_ai(get_service().generate_comprehensive_analysis, validate_text(text))


@app.post("/ask")
def ask_question(text: str = Form(...), question: str = Form(...)):
    question = question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Please enter a question.")
    if len(question) > MAX_QUESTION_CHARS:
        raise HTTPException(status_code=413, detail=f"Questions are limited to {MAX_QUESTION_CHARS} characters.")
    answer = run_ai(get_service().answer_question, validate_text(text), question)
    return {"answer": answer}


@app.post("/compare-prompts")
def compare_prompt_strategies(text: str = Form(...)):
    return run_ai(get_service().compare_strategies, validate_text(text))


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
