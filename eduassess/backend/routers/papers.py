"""
routers/papers.py
POST /api/papers/save     — save a generated paper to SQLite
GET  /api/papers/         — list all papers
GET  /api/papers/{id}     — get paper with all sets/questions
DELETE /api/papers/{id}   — delete paper
"""

import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database import get_conn

router = APIRouter()


# ─── Schemas ─────────────────────────────────────────────────────────────────

class QuestionIn(BaseModel):
    id: int
    text: str
    options: list[str]
    correctIndex: int
    subject: str
    difficulty: str
    bloom: str


class PaperSetIn(BaseModel):
    setLetter: str
    questions: list[QuestionIn]
    answerKey: dict[str, str]   # "1" → "A", etc.


class SavePaperRequest(BaseModel):
    examTitle: str
    duration: str
    totalMarks: str
    numSets: int = 1
    subject: str = "General"
    difficulty: str = "mixed"
    language: str = "English"
    negativeMarking: bool = False
    instructions: str = ""
    sets: list[PaperSetIn]


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/save")
def save_paper(req: SavePaperRequest):
    with get_conn() as conn:
        cur = conn.execute(
            """INSERT INTO papers
               (exam_title, duration, total_marks, num_sets, subject, difficulty,
                language, negative_marking, instructions)
               VALUES (?,?,?,?,?,?,?,?,?)""",
            (
                req.examTitle, int(req.duration), int(req.totalMarks),
                req.numSets, req.subject, req.difficulty,
                req.language, int(req.negativeMarking), req.instructions,
            ),
        )
        paper_id = cur.lastrowid

        for pset in req.sets:
            for pos, q in enumerate(pset.questions, start=1):
                conn.execute(
                    """INSERT INTO questions
                       (paper_id, set_letter, position, question_text,
                        option_a, option_b, option_c, option_d,
                        correct_index, subject, difficulty, bloom)
                       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
                    (
                        paper_id, pset.setLetter, pos, q.text,
                        q.options[0], q.options[1], q.options[2], q.options[3],
                        q.correctIndex, q.subject, q.difficulty, q.bloom,
                    ),
                )

    return {"paper_id": paper_id, "message": "Paper saved successfully"}


@router.get("/")
def list_papers():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, exam_title, subject, num_sets, created_at FROM papers ORDER BY created_at DESC"
        ).fetchall()
    return {"papers": [dict(r) for r in rows]}


@router.get("/{paper_id}")
def get_paper(paper_id: int):
    with get_conn() as conn:
        paper = conn.execute("SELECT * FROM papers WHERE id=?", (paper_id,)).fetchone()
        if not paper:
            raise HTTPException(404, "Paper not found")
        questions = conn.execute(
            "SELECT * FROM questions WHERE paper_id=? ORDER BY set_letter, position",
            (paper_id,),
        ).fetchall()

    # Rebuild sets structure
    sets: dict[str, list] = {}
    for q in questions:
        letter = q["set_letter"]
        sets.setdefault(letter, []).append({
            "id": q["position"],
            "text": q["question_text"],
            "options": [q["option_a"], q["option_b"], q["option_c"], q["option_d"]],
            "correctIndex": q["correct_index"],
            "subject": q["subject"],
            "difficulty": q["difficulty"],
            "bloom": q["bloom"],
        })

    return {
        "paper": dict(paper),
        "sets": [
            {
                "setLetter": letter,
                "questions": qs,
                "answerKey": {
                    str(i + 1): ["A", "B", "C", "D"][qs[i]["correctIndex"]]
                    for i in range(len(qs))
                },
            }
            for letter, qs in sorted(sets.items())
        ],
    }


@router.delete("/{paper_id}")
def delete_paper(paper_id: int):
    with get_conn() as conn:
        conn.execute("DELETE FROM papers WHERE id=?", (paper_id,))
    return {"message": "Paper deleted"}
