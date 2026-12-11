# AI Research Paper Summarization and Question Answering System

A full-stack web app that helps you understand research papers quickly. Upload a PDF and get an
AI-generated summary, the paper's key contributions, technical keywords, answers to your questions
(grounded only in the paper), and a side-by-side comparison of two prompt-engineering strategies.

Built with **React + Vite**, **FastAPI** and the **Google Gemini API**.

**Developed by Mehak Srivastava**, B.Tech in Artificial Intelligence & Machine Learning,
Ajay Kumar Garg Engineering College

---

## Features

- Upload research papers in PDF format (drag & drop or browse)
- Automatic PDF text extraction and cleaning (PyMuPDF + regex preprocessing)
- AI-generated summary (120–150 words)
- Extraction of 5 key contributions
- 5–7 technical keywords
- Question answering based only on the uploaded paper
- Prompt-engineering comparison: **Zero-shot** vs **Chain-of-Thought**
- Multiple API keys with automatic rotation when a quota is reached
- Automatic fallback across several Gemini models

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, Vite 8, JavaScript, CSS |
| Backend  | Python 3.10+, FastAPI, Uvicorn, python-multipart |
| PDF      | PyMuPDF (`pymupdf`) |
| AI       | Google Gemini via the `google-genai` SDK |
| Config   | python-dotenv (`.env` files) |

---

## Project Structure

```
AI-Research-Assistant/
├── backend/
│   ├── main.py                 # FastAPI app: routes, validation, CORS
│   ├── requirements.txt
│   ├── .env.example            # copy to .env and add your key
│   ├── services/
│   │   └── gemini_service.py   # prompts, key rotation, model fallback
│   └── utils/
│       └── pdf_utils.py        # PDF text extraction and cleaning
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example            # optional: custom backend URL
│   └── src/
│       ├── App.jsx             # page layout and shared state
│       ├── services/api.js     # calls to the backend
│       └── components/         # Upload, Summary, Contributions, Keywords, Q&A, Comparison
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.10 or newer
- Node.js 20 or newer
- A Google Gemini API key: <https://aistudio.google.com/app/apikey>

### 1. Backend

```bash
cd backend
python -m venv venv

# macOS / Linux
source venv/bin/activate
# Windows
venv\Scripts\activate

pip install -r requirements.txt

# Create your private config file and add your key
cp .env.example .env        # Windows: copy .env.example .env
# then edit .env and set GEMINI_API_KEY_1=your_key

uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000` (interactive docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

---

## Configuration

All settings live in `backend/.env` (see `backend/.env.example`):

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY_1` … `_10` | Yes (at least one) | Gemini API keys. Extra keys are used when one hits its quota. |
| `GEMINI_MODEL` | No | Force a specific model instead of the fallback list. |
| `ALLOWED_ORIGINS` | No | Comma-separated frontend URLs allowed to call the API. |
| `MAX_UPLOAD_MB` | No | Maximum PDF size (default 20 MB). |

The frontend can point to a different backend by setting `VITE_API_URL` in `frontend/.env`.

---

## API Endpoints

| Method | Endpoint | Input (form data) | Returns |
|--------|----------|-------------------|---------|
| GET  | `/health` | none | `status`, `api_key_configured` |
| POST | `/upload` | `file` (PDF) | `filename`, `content` (cleaned text), `char_count` |
| POST | `/analyze` | `text` | `summary`, `key_contributions[]`, `keywords[]` |
| POST | `/ask` | `text`, `question` | `answer` |
| POST | `/compare-prompts` | `text` | `zero_shot`, `chain_of_thought`, `comparison` |

---

## Prompt Engineering Techniques

**Zero-shot prompting** asks the model directly for a one-paragraph summary.

**Chain-of-Thought prompting** asks the model to reason step by step:
1. Identify the research problem
2. Explain the methodology
3. Describe the key findings
4. Write a final summary

Comparing the two shows how prompt design changes the depth and structure of the output.

---

## Security Notes

- API keys are read **only** from `backend/.env`, which is excluded by `.gitignore`. Never commit it.
- Uploads are limited in size (20 MB) and page count (300 pages), and must be real PDFs.
- Unexpected server errors are logged on the server; users only see a generic message.
- This app has no login and is meant to run locally. Add authentication and rate limiting before
  hosting it publicly.

---

## Limitations

- Only the first 15,000 characters (roughly 6–8 pages) are sent for analysis and Q&A.
- Scanned PDFs without a text layer cannot be read (no OCR).
- Nothing is stored: refreshing the page clears the paper.

## Future Enhancements

- Store papers and history in a database
- Multiple PDF uploads and cross-paper questions
- Chunking / retrieval so long papers are fully covered
- Download summaries as PDF
- User authentication and dark/light themes

---

## Author

**Mehak Srivastava**, B.Tech in Artificial Intelligence & Machine Learning, Ajay Kumar Garg Engineering College
