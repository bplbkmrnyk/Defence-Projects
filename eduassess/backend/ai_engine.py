"""
ai_engine.py — Ollama/Mistral question generator.
Falls back to static bank if Ollama is not running.
"""

import httpx
import json
import re
import random

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "mistral"

# ─── Static fallback bank ────────────────────────────────────────────────────
# Used when Ollama is offline. Keyed by subject → list of question dicts.
FALLBACK_BANK: dict[str, list[dict]] = {
    "Computer Science": [
        {"text": "Which data structure uses LIFO?", "options": ["Queue","Stack","Linked List","Array"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "What does SQL stand for?", "options": ["Structured Query Language","Simple Query Language","Sequential Query Language","Set Query Language"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Which keyword defines a function in Python?", "options": ["func","define","def","function"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Time complexity of Binary Search?", "options": ["O(n)","O(n²)","O(log n)","O(n log n)"], "correctIndex": 2, "difficulty": "medium", "bloom": "Understand"},
        {"text": "Which OSI layer handles end-to-end error recovery?", "options": ["Network","Transport","Session","Data Link"], "correctIndex": 1, "difficulty": "medium", "bloom": "Understand"},
        {"text": "Which is NOT an OOP language?", "options": ["C","Java","Python","C++"], "correctIndex": 0, "difficulty": "medium", "bloom": "Apply"},
        {"text": "Which sort has worst-case O(n log n)?", "options": ["Bubble Sort","Quick Sort","Merge Sort","Insertion Sort"], "correctIndex": 2, "difficulty": "hard", "bloom": "Analyze"},
        {"text": "What is a deadlock in OS?", "options": ["CPU overload","Circular wait for resources","Memory leak","Disk failure"], "correctIndex": 1, "difficulty": "hard", "bloom": "Evaluate"},
        {"text": "HTTP stands for?", "options": ["HyperText Transfer Protocol","High Text Transfer Protocol","HyperText Transport Program","Host Transfer Protocol"], "correctIndex": 0, "difficulty": "medium", "bloom": "Remember"},
        {"text": "Binary number for decimal 10?", "options": ["1010","1100","1001","0110"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
    ],
    "Mathematics": [
        {"text": "Value of π to 2 decimal places?", "options": ["3.14","3.41","3.12","3.16"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Derivative of x² is?", "options": ["x","2x","2","x²"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Roots of x²−5x+6=0?", "options": ["2,3","1,6","−2,−3","3,4"], "correctIndex": 0, "difficulty": "medium", "bloom": "Apply"},
        {"text": "Sum of angles in a triangle?", "options": ["90°","180°","270°","360°"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "∫x dx = ?", "options": ["x²","x²/2 + C","2x + C","x + C"], "correctIndex": 1, "difficulty": "hard", "bloom": "Analyze"},
        {"text": "log₂(64) = ?", "options": ["4","5","6","8"], "correctIndex": 2, "difficulty": "hard", "bloom": "Evaluate"},
        {"text": "Area of circle with radius 7?", "options": ["154","144","149","164"], "correctIndex": 0, "difficulty": "medium", "bloom": "Apply"},
        {"text": "LCM of 4 and 6?", "options": ["8","12","24","6"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
    ],
    "Physics": [
        {"text": "SI unit of force?", "options": ["Pascal","Joule","Newton","Watt"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Speed of light in vacuum?", "options": ["3×10⁶ m/s","3×10⁸ m/s","3×10¹⁰ m/s","3×10⁴ m/s"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "F=ma is Newton's which law?", "options": ["1st Law","2nd Law","3rd Law","Law of Gravity"], "correctIndex": 1, "difficulty": "medium", "bloom": "Understand"},
        {"text": "KE of 2kg body at 3 m/s?", "options": ["6 J","9 J","12 J","18 J"], "correctIndex": 1, "difficulty": "medium", "bloom": "Apply"},
        {"text": "Which wave needs a medium?", "options": ["Light","X-rays","Sound","Radio"], "correctIndex": 2, "difficulty": "hard", "bloom": "Analyze"},
        {"text": "Ohm's Law relates?", "options": ["V, I, R","F, m, a","P, V, T","E, m, c"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
    ],
    "Chemistry": [
        {"text": "Atomic number of Carbon?", "options": ["4","6","8","12"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Formula for water?", "options": ["H₂O₂","HO","H₂O","H₃O"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
        {"text": "pH of pure water?", "options": ["0","7","10","14"], "correctIndex": 1, "difficulty": "medium", "bloom": "Understand"},
        {"text": "NaCl is what type of bond?", "options": ["Covalent","Ionic","Metallic","Hydrogen"], "correctIndex": 1, "difficulty": "medium", "bloom": "Apply"},
        {"text": "Avogadro's number?", "options": ["6.022×10²³","6.022×10²²","3.14×10²³","9.8×10²³"], "correctIndex": 0, "difficulty": "hard", "bloom": "Remember"},
    ],
    "Biology": [
        {"text": "Powerhouse of the cell?", "options": ["Nucleus","Ribosome","Mitochondria","Golgi body"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
        {"text": "DNA stands for?", "options": ["Deoxyribonucleic Acid","Deoxyribonaric Acid","Diribonucleic Acid","Deoxyribonic Acid"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Photosynthesis occurs in?", "options": ["Mitochondria","Nucleus","Chloroplast","Vacuole"], "correctIndex": 2, "difficulty": "medium", "bloom": "Understand"},
        {"text": "Mendel's law of segregation deals with?", "options": ["Protein synthesis","Allele separation during gamete formation","DNA replication","Cell division"], "correctIndex": 1, "difficulty": "hard", "bloom": "Analyze"},
    ],
    "History": [
        {"text": "Year of Indian Independence?", "options": ["1945","1947","1950","1942"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "World War II ended in?", "options": ["1943","1944","1945","1946"], "correctIndex": 2, "difficulty": "medium", "bloom": "Remember"},
        {"text": "Treaty of Versailles signed in?", "options": ["1917","1918","1919","1920"], "correctIndex": 2, "difficulty": "hard", "bloom": "Analyze"},
    ],
    "Geography": [
        {"text": "Largest continent by area?", "options": ["Africa","North America","Asia","Europe"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
        {"text": "River Amazon flows through?", "options": ["Africa","Asia","South America","Australia"], "correctIndex": 2, "difficulty": "medium", "bloom": "Remember"},
    ],
    "English": [
        {"text": "Synonym of 'Happy'?", "options": ["Sad","Joyful","Angry","Tired"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Antonym of 'Brave'?", "options": ["Bold","Courageous","Cowardly","Daring"], "correctIndex": 2, "difficulty": "medium", "bloom": "Understand"},
    ],
    "Economics": [
        {"text": "GDP stands for?", "options": ["Gross Domestic Product","General Domestic Product","Gross Demand Production","Global Domestic Product"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
        {"text": "Law of demand states price ↑ demand?", "options": ["Increases","Decreases","Stays same","Doubles"], "correctIndex": 1, "difficulty": "medium", "bloom": "Understand"},
    ],
    "Political Science": [
        {"text": "Articles in Indian Constitution (original)?", "options": ["395","350","400","450"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
        {"text": "First PM of India?", "options": ["Sardar Patel","B.R. Ambedkar","Jawaharlal Nehru","Rajendra Prasad"], "correctIndex": 2, "difficulty": "easy", "bloom": "Remember"},
    ],
    "Accountancy": [
        {"text": "Accounting equation?", "options": ["Assets=Liabilities−Capital","Assets=Liabilities+Capital","Liabilities=Assets+Capital","Capital=Assets+Liabilities"], "correctIndex": 1, "difficulty": "easy", "bloom": "Remember"},
    ],
    "Business Studies": [
        {"text": "Full form of CEO?", "options": ["Chief Executive Officer","Chief Economic Officer","Central Executive Officer","Corporate Executive Officer"], "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"},
    ],
}


def _build_prompt(subject: str, count: int, difficulty: str, context: str = "") -> str:
    diff_instruction = (
        f"Use a mix of easy, medium and hard difficulties."
        if difficulty == "mixed"
        else f"All questions should be {difficulty} difficulty."
    )
    ctx_section = f"\n\nUse this reference content to make questions relevant:\n---\n{context[:2000]}\n---" if context else ""

    return f"""You are an expert question paper setter. Generate exactly {count} multiple-choice questions (MCQs) for the subject: {subject}.

{diff_instruction}
Each question must have EXACTLY 4 options (A, B, C, D).
{ctx_section}

Return ONLY a valid JSON array. No explanation, no markdown. Format:
[
  {{
    "text": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "difficulty": "easy",
    "bloom": "Remember"
  }}
]

bloom must be one of: Remember, Understand, Apply, Analyze, Evaluate
difficulty must be one of: easy, medium, hard
correctIndex is 0-based (0=A, 1=B, 2=C, 3=D)

Generate {count} unique, non-duplicate questions now:"""


def _parse_ollama_response(raw: str) -> list[dict]:
    """Extract JSON array from Ollama response (may contain extra text)."""
    # Find the JSON array in the response
    match = re.search(r'\[.*\]', raw, re.DOTALL)
    if not match:
        return []
    try:
        data = json.loads(match.group())
        validated = []
        for item in data:
            if (
                isinstance(item, dict)
                and "text" in item
                and "options" in item
                and len(item["options"]) == 4
                and "correctIndex" in item
                and 0 <= int(item["correctIndex"]) <= 3
            ):
                validated.append({
                    "text": str(item["text"]),
                    "options": [str(o) for o in item["options"][:4]],
                    "correctIndex": int(item["correctIndex"]),
                    "difficulty": item.get("difficulty", "medium"),
                    "bloom": item.get("bloom", "Understand"),
                })
        return validated
    except (json.JSONDecodeError, ValueError, KeyError):
        return []


def _fallback_questions(subject: str, count: int, difficulty: str) -> list[dict]:
    """Return questions from static bank, shuffled to ensure variety."""
    pool = FALLBACK_BANK.get(subject, [])
    if not pool:
        # Generic fallback for unknown subjects
        pool = [
            {"text": f"Sample question {i+1} for {subject}?",
             "options": ["Option A", "Option B", "Option C", "Option D"],
             "correctIndex": 0, "difficulty": "easy", "bloom": "Remember"}
            for i in range(10)
        ]
    if difficulty != "mixed":
        filtered = [q for q in pool if q.get("difficulty") == difficulty]
        if filtered:
            pool = filtered

    # Shuffle to give different ordering each call
    pool = pool.copy()
    random.shuffle(pool)

    # Cycle if not enough
    result = []
    for i in range(count):
        result.append(dict(pool[i % len(pool)]))
    return result


async def generate_questions(
    subject: str,
    count: int,
    difficulty: str = "mixed",
    context: str = "",
) -> tuple[list[dict], str]:
    """
    Generate MCQs via Ollama (Mistral). Falls back to static bank on failure.
    Returns (questions_list, source) where source is 'ai' or 'fallback'.
    """
    prompt = _build_prompt(subject, count, difficulty, context)

    try:
        async with httpx.AsyncClient(timeout=90.0) as client:
            resp = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL,
                    "prompt": prompt,
                    "stream": False,
                    "options": {"temperature": 0.7, "top_p": 0.9},
                },
            )
            resp.raise_for_status()
            raw = resp.json().get("response", "")
            questions = _parse_ollama_response(raw)

            if len(questions) >= max(1, count // 2):
                # Pad with fallback if AI returned fewer than requested
                if len(questions) < count:
                    extra = _fallback_questions(subject, count - len(questions), difficulty)
                    questions.extend(extra)
                return questions[:count], "ai"

    except Exception as e:
        print(f"[AI] Ollama error: {e} — using fallback bank")

    return _fallback_questions(subject, count, difficulty), "fallback"
