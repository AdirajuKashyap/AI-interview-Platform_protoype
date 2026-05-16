from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional
from database.connection import get_db
from database import models, schemas
from services.resume_parser import extract_text_from_pdf, validate_pdf
from services.speech_to_text import transcribe_audio, save_media_file
from services.ai_service import evaluate_answer_ai, generate_report_ai, generate_questions_ai
import os

router = APIRouter(prefix="/candidates", tags=["candidate"])

@router.post("/register")
async def register_candidate(
    name: str = Form(...),
    email: str = Form(...),
    interview_token: str = Form(...),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    interview = db.query(models.Interview).filter(models.Interview.token == interview_token).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
        
    existing = db.query(models.Candidate).filter(
        models.Candidate.email == email,
        models.Candidate.interview_id == interview.id
    ).first()
    if existing:
        existing_questions = db.query(models.Question).filter(
            (models.Question.candidate_id == existing.id) |
            (models.Question.candidate_id == None),
            models.Question.interview_id == interview.id
        ).all()
        if not existing_questions:
            questions_list = await generate_questions_ai(
                resume_text=existing.resume_text or "",
                job_role=interview.job_role,
                count=interview.num_questions
            )
            for q_text in questions_list:
                new_q = models.Question(
                    interview_id=interview.id,
                    candidate_id=existing.id,
                    question_text=q_text
                )
                db.add(new_q)
                existing_questions.append(new_q)
            db.commit()
            for q in existing_questions:
                db.refresh(q)
        
        return {
            "candidate_id": existing.id,
            "questions": [{"id": q.id, "question_text": q.question_text, "interview_id": q.interview_id} for q in existing_questions]
        }

    if not validate_pdf(resume.filename):
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported")
        
    resume_path = save_media_file(resume, "resumes")
    resume_text = extract_text_from_pdf(resume_path)
    
    candidate = models.Candidate(
        name=name,
        email=email,
        interview_id=interview.id,
        resume_url=resume_path,
        resume_text=resume_text
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    
    questions_list = await generate_questions_ai(
        resume_text=candidate.resume_text or "",
        job_role=interview.job_role,
        count=interview.num_questions
    )
    
    questions_created = []
    for q_text in questions_list:
        new_q = models.Question(
            interview_id=interview.id, 
            candidate_id=candidate.id,
            question_text=q_text
        )
        db.add(new_q)
        questions_created.append(new_q)
    
    db.commit()
    
    for q in questions_created:
        db.refresh(q)
    
    return {
        "candidate_id": candidate.id,
        "questions": [{"id": q.id, "question_text": q.question_text, "interview_id": q.interview_id} for q in questions_created]
    }

@router.post("/{candidate_id}/start")
def start_interview(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    candidate.status = "started"
    candidate.started_at = datetime.utcnow()
    db.commit()
    return {"message": "Interview started", "started_at": candidate.started_at}

@router.get("/{candidate_id}/questions", response_model=List[schemas.Question])
def get_interview_questions(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    questions = db.query(models.Question).filter(
        (models.Question.candidate_id == candidate_id) | 
        (models.Question.candidate_id == None),
        models.Question.interview_id == candidate.interview_id
    ).all()
    return questions

@router.post("/{candidate_id}/answer")
async def submit_answer(
    candidate_id: int,
    question_id: int = Form(...),
    answer_text: Optional[str] = Form(None),
    audio_video: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    question = db.query(models.Question).filter(models.Question.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    video_url = None
    audio_url = None
    transcription = answer_text or ""

    if audio_video:
        file_path = save_media_file(audio_video, "responses")
        ext = os.path.splitext(audio_video.filename)[1].lower()
        if ext in ['.mp4', '.mov', '.avi', '.webm']:
            video_url = file_path
        else:
            audio_url = file_path
            
        transcription = await transcribe_audio(file_path)

    evaluation = await evaluate_answer_ai(question.question_text, transcription)
    
    response = models.Response(
        candidate_id=candidate.id,
        question_id=question.id,
        answer_text=answer_text,
        video_url=video_url,
        audio_url=audio_url,
        transcription=transcription,
        score=evaluation.get("score", 0),
        feedback=evaluation.get("feedback", "")
    )
    db.add(response)
    db.commit()
    db.refresh(response)
    
    return response

@router.post("/{candidate_id}/complete")
async def complete_interview(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    candidate.status = "completed"
    candidate.completed_at = datetime.utcnow()
    
    responses = db.query(models.Response).filter(models.Response.candidate_id == candidate.id).all()
    interview = candidate.interview
    
    responses_list = []
    total_score = 0
    for r in responses:
        q = db.query(models.Question).filter(models.Question.id == r.question_id).first()
        responses_list.append({
            "question": q.question_text if q else "N/A",
            "answer": r.transcription,
            "score": r.score
        })
        total_score += (r.score or 0)
    
    avg_score = total_score / len(responses) if responses else 0
    
    report_data = await generate_report_ai(
        job_role=interview.job_role,
        candidate_name=candidate.name,
        responses=responses_list
    )
    
    report = models.Report(
        candidate_id=candidate.id,
        overall_score=avg_score,
        summary=report_data.get("summary", ""),
        strengths=report_data.get("strengths", ""),
        weaknesses=report_data.get("weaknesses", "")
    )
    db.add(report)
    db.commit()
    
    return {"message": "Interview completed and report generated", "report_id": report.id}

@router.get("/verify-invite/{token}")
def verify_invite(token: str, db: Session = Depends(get_db)):
                                               
    interview = db.query(models.Interview).filter(models.Interview.token == token).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Invalid interview token")
    return {
        "valid": True,
        "interview_id": interview.id,
        "job_role": interview.job_role,
        "difficulty": interview.difficulty,
        "num_questions": interview.num_questions
    }

@router.get("/me")
def get_my_invitations(db: Session = Depends(get_db)):
                                                                                       
    raise HTTPException(status_code=501, detail="Candidate authentication required. Please use the interview token to access your interview.")

@router.post("/send-invite/{candidate_id}")
def send_invite(candidate_id: int, db: Session = Depends(get_db)):
                                                 
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    interview = db.query(models.Interview).filter(models.Interview.id == candidate.interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    if candidate.status == "pending":
        candidate.status = "invited"
        db.commit()
    
    return {
        "message": "Invitation sent successfully",
        "candidate_id": candidate_id,
        "email": candidate.email,
        "interview_token": interview.token
    }