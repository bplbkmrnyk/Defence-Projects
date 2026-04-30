"""
routers/omr.py
POST /api/omr/evaluate  — Upload OMR sheet image + answer key → return score
GET  /api/omr/results   — List all stored results
POST /api/omr/save      — Save a result to SQLite
"""

import json
import io
import numpy as np
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from database import get_conn

router = APIRouter()


# ─── OMR Processing with OpenCV ───────────────────────────────────────────────

def detect_bubbles(image_bytes: bytes, num_questions: int) -> dict[int, str]:
    """
    Detect filled bubbles in an OMR sheet image using OpenCV.
    Returns {question_number: answer_letter} for all detected answers.
    Handles lighting variation via adaptive thresholding.
    """
    try:
        import cv2

        # Decode image
        np_arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_GRAYSCALE)

        if img is None:
            raise ValueError("Could not decode image")

        h, w = img.shape

        # ── Pre-processing ────────────────────────────────────────────────────
        # Adaptive threshold handles lighting variation / shadows
        blurred = cv2.GaussianBlur(img, (5, 5), 0)
        thresh = cv2.adaptiveThreshold(
            blurred, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY_INV,
            blockSize=11, C=4
        )

        # ── Find contours of bubbles ──────────────────────────────────────────
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        # Filter for roughly circular/square shapes (bubbles)
        bubble_contours = []
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area < 300 or area > 5000:
                continue
            x, y, bw, bh = cv2.boundingRect(cnt)
            aspect = bw / bh if bh > 0 else 0
            if 0.5 < aspect < 2.0:  # roughly square/circle
                bubble_contours.append((x, y, bw, bh, cnt))

        if not bubble_contours:
            # Fallback: can't detect bubbles — return empty
            return {}

        # ── Sort bubbles: top-to-bottom, then left-to-right (4 cols) ─────────
        bubble_contours.sort(key=lambda b: (b[1] // 20, b[0]))

        answers: dict[int, str] = {}
        LETTERS = ["A", "B", "C", "D"]

        # Group bubbles into rows (each row = 1 question, 4 bubbles)
        rows: list[list] = []
        current_row = []
        prev_y = None

        for item in bubble_contours:
            x, y, bw, bh, cnt = item
            cy = y + bh // 2  # center y

            if prev_y is None or abs(cy - prev_y) < 25:
                current_row.append(item)
            else:
                if len(current_row) >= 1:
                    rows.append(current_row)
                current_row = [item]
            prev_y = cy

        if current_row:
            rows.append(current_row)

        # For each row, find the most-filled bubble
        for q_idx, row in enumerate(rows[:num_questions], start=1):
            # Sort row left-to-right
            row_sorted = sorted(row, key=lambda b: b[0])
            # Take up to 4 bubbles
            row_sorted = row_sorted[:4]

            max_fill = -1
            chosen = -1
            for opt_idx, (bx, by, bw, bh, cnt) in enumerate(row_sorted):
                # Measure how filled the bubble is
                mask = np.zeros_like(thresh)
                cv2.drawContours(mask, [cnt], -1, 255, -1)
                fill = cv2.countNonZero(cv2.bitwise_and(thresh, thresh, mask=mask))
                if fill > max_fill:
                    max_fill = fill
                    chosen = opt_idx

            # Only record if fill ratio is significant (>15% filled)
            area = cv2.contourArea(row_sorted[chosen][4]) if row_sorted else 1
            if max_fill > area * 0.15 and chosen >= 0 and chosen < 4:
                answers[q_idx] = LETTERS[chosen]

        return answers

    except ImportError:
        raise HTTPException(500, "OpenCV not installed. Run: pip install opencv-python-headless")
    except Exception as e:
        print(f"[OMR] Detection error: {e}")
        return {}


def calculate_score(
    student_answers: dict[int, str],
    answer_key: dict[int, str],
    negative_marking: bool = False,
) -> tuple[int, int, float]:
    """Returns (correct_count, total_attempted, score_with_negatives)."""
    correct = 0
    wrong = 0
    total_attempted = 0

    for q_num, key_ans in answer_key.items():
        q_num = int(q_num)
        student_ans = student_answers.get(q_num)
        if student_ans:
            total_attempted += 1
            if student_ans == key_ans:
                correct += 1
            else:
                wrong += 1

    if negative_marking:
        score = correct - (wrong * 0.25)
    else:
        score = float(correct)

    return correct, total_attempted, score


def compute_grade(percentage: float) -> str:
    if percentage >= 90: return "A+"
    if percentage >= 80: return "A"
    if percentage >= 70: return "B"
    if percentage >= 60: return "C"
    if percentage >= 45: return "D"
    return "F"


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/evaluate")
async def evaluate_omr(
    file: UploadFile = File(...),
    answer_key_json: str = Form(...),   # JSON string: {"1":"A","2":"C",...}
    paper_id: int = Form(0),
    set_letter: str = Form("A"),
    roll_no: str = Form(""),
    student_name: str = Form(""),
    negative_marking: bool = Form(False),
):
    try:
        answer_key: dict[int, str] = {int(k): v for k, v in json.loads(answer_key_json).items()}
    except Exception:
        raise HTTPException(400, "answer_key_json must be valid JSON like {\"1\":\"A\",\"2\":\"C\"}")

    file_bytes = await file.read()
    num_questions = len(answer_key)

    # Detect bubbles
    student_answers = detect_bubbles(file_bytes, num_questions)

    # Score
    correct, attempted, score = calculate_score(student_answers, answer_key, negative_marking)
    total = len(answer_key)
    percentage = round((score / total) * 100, 1) if total > 0 else 0.0
    grade = compute_grade(percentage)

    # Save to DB
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO omr_results
               (paper_id, set_letter, roll_no, student_name, answers_json, score, total, grade)
               VALUES (?,?,?,?,?,?,?,?)""",
            (
                paper_id or None, set_letter, roll_no, student_name,
                json.dumps(student_answers), int(score), total, grade,
            ),
        )

    return {
        "roll_no": roll_no,
        "student_name": student_name,
        "set_letter": set_letter,
        "student_answers": student_answers,
        "answer_key": answer_key,
        "correct": correct,
        "attempted": attempted,
        "total": total,
        "score": round(score, 2),
        "percentage": percentage,
        "grade": grade,
        "status": "Pass" if percentage >= 40 else "Fail",
    }


@router.get("/results")
def list_results(paper_id: int = 0):
    with get_conn() as conn:
        if paper_id:
            rows = conn.execute(
                "SELECT * FROM omr_results WHERE paper_id=? ORDER BY evaluated_at DESC",
                (paper_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM omr_results ORDER BY evaluated_at DESC LIMIT 100"
            ).fetchall()
    return {"results": [dict(r) for r in rows]}


class SaveResultRequest(BaseModel):
    paper_id: int = 0
    set_letter: str = "A"
    roll_no: str = ""
    student_name: str = ""
    answers: dict[str, str] = {}
    score: float = 0
    total: int = 0
    grade: str = "F"


@router.post("/save")
def save_result(req: SaveResultRequest):
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO omr_results
               (paper_id, set_letter, roll_no, student_name, answers_json, score, total, grade)
               VALUES (?,?,?,?,?,?,?,?)""",
            (
                req.paper_id or None, req.set_letter, req.roll_no,
                req.student_name, json.dumps(req.answers),
                req.score, req.total, req.grade,
            ),
        )
    return {"message": "Result saved"}
