"""
routers/questions.py
POST /api/questions/generate  — AI question generation endpoint
GET  /api/questions/subjects  — list available subjects
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from ai_engine import generate_questions

router = APIRouter()

VALID_SUBJECTS = [
    "Mathematics", "Physics", "Chemistry", "Biology",
    "History", "Geography", "English", "Computer Science",
    "Economics", "Political Science", "Accountancy", "Business Studies",
]

VALID_DIFFICULTIES = ["easy", "medium", "hard", "mixed"]


class GenerateRequest(BaseModel):
    subject: str = Field(..., example="Computer Science")
    count: int = Field(10, ge=1, le=200)
    difficulty: str = Field("mixed", example="medium")
    context: str = Field("", description="Optional text extracted from uploaded PDF")


class Question(BaseModel):
    id: int
    text: str
    options: list[str]
    correctIndex: int
    subject: str
    difficulty: str
    bloom: str


class GenerateResponse(BaseModel):
    questions: list[Question]
    source: str        # 'ai' or 'fallback'
    subject: str
    count: int


@router.get("/subjects")
def list_subjects():
    return {"subjects": VALID_SUBJECTS}


@router.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    # Strict validation removed to allow custom PDF filenames as subjects
    if req.difficulty not in VALID_DIFFICULTIES:
        raise HTTPException(400, f"Invalid difficulty. Valid: {VALID_DIFFICULTIES}")

    raw_questions, source = await generate_questions(
        subject=req.subject,
        count=req.count,
        difficulty=req.difficulty,
        context=req.context,
    )

    # Attach sequential IDs and subject
    questions = [
        Question(
            id=i + 1,
            text=q["text"],
            options=q["options"],
            correctIndex=q["correctIndex"],
            subject=req.subject,
            difficulty=q.get("difficulty", req.difficulty if req.difficulty != "mixed" else "medium"),
            bloom=q.get("bloom", "Understand"),
        )
        for i, q in enumerate(raw_questions)
    ]

    return GenerateResponse(
        questions=questions,
        source=source,
        subject=req.subject,
        count=len(questions),
    )
