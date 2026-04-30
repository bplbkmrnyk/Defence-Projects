"""
EduAssess AI Backend — main.py
FastAPI entry point. Wires up all routers and middleware.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import questions, papers, omr, upload

app = FastAPI(
    title="EduAssess AI API",
    description="AI-powered exam generation, OMR evaluation backend",
    version="2.0",
)

# Allow Next.js frontend on port 3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(questions.router, prefix="/api/questions", tags=["Questions"])
app.include_router(papers.router,    prefix="/api/papers",    tags=["Papers"])
app.include_router(omr.router,       prefix="/api/omr",       tags=["OMR"])
app.include_router(upload.router,    prefix="/api/upload",    tags=["Upload"])


@app.get("/")
def root():
    return {"message": "EduAssess AI API v2.0 — running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
