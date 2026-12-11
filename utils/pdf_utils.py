import re

import pymupdf  # PyMuPDF

MAX_PAGES = 300  # protects the server from extremely large documents


class PDFExtractionError(Exception):
    """Raised when a PDF cannot be read. The message is safe to show to users."""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract text from PDF bytes (in memory, nothing is written to disk)."""
    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise PDFExtractionError("The file could not be opened as a PDF.") from e

    with doc:
        if doc.needs_pass:
            raise PDFExtractionError("This PDF is password-protected. Please upload an unlocked copy.")
        if doc.page_count > MAX_PAGES:
            raise PDFExtractionError(f"This PDF has {doc.page_count} pages. The limit is {MAX_PAGES}.")
        return "".join(page.get_text() for page in doc)


def clean_text(text: str) -> str:
    """
    Basic preprocessing of extracted text.
    Original casing is preserved so the LLM receives properly cased text.
    """
    if not text:
        return ""

    text = re.sub(r"https?://\S+|www\.\S+", "", text)          # URLs
    text = re.sub(r"\[\d+(?:\s*,\s*\d+)*\]", "", text)         # citations like [1] or [1, 2]
    text = re.sub(r"(\w+)-\n(\w+)", r"\1\2", text)             # words hyphenated across lines
    text = re.sub(r"\t+", " ", text)                           # tabs
    text = re.sub(r"[•·◦▪]", "", text)                         # bullet symbols
    text = text.replace("\x0c", " ")                           # form feeds
    text = re.sub(r"\n\s*\n", "\n", text)                      # blank lines
    text = re.sub(r"\s+", " ", text)                           # all whitespace -> single space

    return text.strip()
