"""
routers/upload.py — updated
POST /api/upload/pdf  → extract text + detect topics from uploaded PDF
"""

import io
import re
import json
import httpx
from fastapi import APIRouter, UploadFile, File, HTTPException

router = APIRouter()

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "mistral"


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using PyMuPDF; OCR fallback for scanned pages."""
    text_parts = []
    try:
        import fitz
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text("text").strip()
            if len(text) > 50:
                text_parts.append(text)
            else:
                try:
                    import pytesseract
                    from PIL import Image
                    mat = fitz.Matrix(200 / 72, 200 / 72)
                    pix = page.get_pixmap(matrix=mat, colorspace=fitz.csGRAY)
                    img = Image.open(io.BytesIO(pix.tobytes("png")))
                    ocr_text = pytesseract.image_to_string(img, config="--psm 6")
                    if ocr_text.strip():
                        text_parts.append(ocr_text.strip())
                except Exception as ocr_err:
                    print(f"[OCR] Page {page_num}: {ocr_err}")
        doc.close()
    except Exception as e:
        raise HTTPException(500, f"PDF extraction failed: {e}")

    full_text = "\n\n".join(text_parts)
    # Remove very short junk lines
    full_text = "\n".join(line for line in full_text.splitlines() if len(line.strip()) > 3)
    return full_text[:12000]


def extract_topics_with_keywords(text: str) -> list[str]:
    """
    Fast keyword-based topic extractor as fallback.
    Looks for heading-like patterns and chapter titles.
    """
    topics = set()

    # Match heading patterns: lines that are short, Title Case or ALL CAPS
    lines = text.splitlines()
    for line in lines:
        line = line.strip()
        if not line or len(line) > 80 or len(line) < 4:
            continue
        # Skip lines with too many numbers/symbols
        if sum(c.isdigit() for c in line) > len(line) * 0.4:
            continue
        # Match Title Case or ALL CAPS short lines (likely headings)
        words = line.split()
        if 1 <= len(words) <= 7:
            if line == line.upper() or line.istitle() or line[0].isupper():
                # Remove common noise words
                noise = {'the', 'a', 'an', 'of', 'in', 'and', 'or', 'to', 'for',
                         'with', 'on', 'by', 'at', 'from', 'this', 'that', 'is',
                         'are', 'was', 'were', 'be', 'been', 'being', 'have',
                         'has', 'had', 'do', 'does', 'did', 'will', 'would',
                         'could', 'should', 'may', 'might', 'shall', 'can'}
                if not all(w.lower() in noise for w in words):
                    topics.add(line.title())

    # Also find "Chapter X: Title" patterns
    chapter_matches = re.findall(
        r'(?:chapter|unit|section|module|topic)\s+[\dIVXivx]+[:\.\s]+([A-Za-z][^\n]{3,50})',
        text, re.IGNORECASE
    )
    for m in chapter_matches:
        topics.add(m.strip().title())

    result = sorted(topics)[:15]
    return result if result else ["General Topics"]


async def extract_topics_with_ai(text: str) -> list[str]:
    """Use Ollama to intelligently extract main topics from PDF text."""
    prompt = f"""You are an educational content analyzer. Extract the main topics/subjects/chapters from this text.

Text (first 3000 chars):
---
{text[:3000]}
---

Return ONLY a JSON array of topic names (strings). Be specific, use the actual topic names from the text.
Maximum 12 topics. Example: ["Photosynthesis", "Cell Division", "Newton's Laws", "Thermodynamics"]

Return ONLY the JSON array, nothing else:"""

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                OLLAMA_URL,
                json={"model": MODEL, "prompt": prompt, "stream": False,
                      "options": {"temperature": 0.1}},
            )
            resp.raise_for_status()
            raw = resp.json().get("response", "")
            match = re.search(r'\[.*?\]', raw, re.DOTALL)
            if match:
                topics = json.loads(match.group())
                if isinstance(topics, list) and all(isinstance(t, str) for t in topics):
                    return [t.strip() for t in topics if t.strip()][:12]
    except Exception as e:
        print(f"[TOPICS] AI extraction failed: {e}")

    return []


@router.post("/pdf")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are accepted")

    file_bytes = await file.read()
    if len(file_bytes) > 20 * 1024 * 1024:
        raise HTTPException(413, "File too large (max 20 MB)")

    extracted_text = extract_text_from_pdf(file_bytes)

    if not extracted_text.strip():
        raise HTTPException(422, "Could not extract any text from this PDF")

    # Try AI topic extraction, fall back to keyword-based
    topics = await extract_topics_with_ai(extracted_text)
    if not topics:
        topics = extract_topics_with_keywords(extracted_text)

    return {
        "filename": file.filename,
        "char_count": len(extracted_text),
        "preview": extracted_text[:400],
        "full_text": extracted_text,
        "topics": topics,   # ← list of detected topics from the PDF
    }
