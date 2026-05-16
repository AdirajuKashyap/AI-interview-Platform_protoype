from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
import uuid
from database.connection import get_db
from database import models, schemas
from utils.dependencies import get_current_recruiter
from services.ai_service import generate_questions_ai

router = APIRouter(prefix="/interviews", tags=["interview"])

@router.post("/")
def create_interview(
    interview_in: schemas.InterviewCreate,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
    token = str(uuid.uuid4())
    interview = models.Interview(
        **interview_in.dict(),
        token=token,
        recruiter_id=current_recruiter.id
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    
    from datetime import datetime
    created_at = interview.created_at
    if created_at is None:
        created_at = datetime.utcnow()
    elif hasattr(created_at, 'isoformat'):
        created_at = created_at.isoformat()
    
    return {
        "id": interview.id,
        "recruiter_id": interview.recruiter_id,
        "job_role": interview.job_role,
        "role": interview.job_role,
        "token": interview.token,
        "difficulty": interview.difficulty,
        "num_questions": interview.num_questions,
        "created_at": created_at,
        "candidate_count": 0
    }

@router.get("/")
def list_interviews(
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
    interviews = db.query(models.Interview).filter(models.Interview.recruiter_id == current_recruiter.id).all()
    
    result = []
    for interview in interviews:
        candidate_count = db.query(models.Candidate).filter(models.Candidate.interview_id == interview.id).count()
        created_at = interview.created_at
        if created_at and hasattr(created_at, 'isoformat'):
            created_at = created_at.isoformat()
        
        interview_dict = {
            "id": interview.id,
            "recruiter_id": interview.recruiter_id,
            "job_role": interview.job_role,
            "token": interview.token,
            "difficulty": interview.difficulty,
            "num_questions": interview.num_questions,
            "created_at": created_at,
            "candidate_count": candidate_count,
            "role": interview.job_role
        }
        result.append(interview_dict)
    
    return result

@router.get("/public/{token}", response_model=schemas.InterviewBase)
def get_public_interview(token: str, db: Session = Depends(get_db)):
    interview = db.query(models.Interview).filter(models.Interview.token == token).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview link is invalid")
    return interview

@router.post("/{interview_id}/generate-questions", response_model=List[schemas.Question])
async def generate_questions_for_interview(
    interview_id: int,
    candidate_id: int,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
    interview = db.query(models.Interview).filter(
        models.Interview.id == interview_id,
        models.Interview.recruiter_id == current_recruiter.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    questions_list = await generate_questions_ai(
        resume_text=candidate.resume_text or "",
        job_role=interview.job_role,
        count=interview.num_questions
    )
    
    saved_questions = []
    for q_text in questions_list:
        new_q = models.Question(interview_id=interview.id, question_text=q_text)
        db.add(new_q)
        saved_questions.append(new_q)
    
    db.commit()
    return saved_questions

@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                               
    interviews_count = db.query(models.Interview).filter(models.Interview.recruiter_id == current_recruiter.id).count()
    
    interview_ids = [i.id for i in db.query(models.Interview.id).filter(models.Interview.recruiter_id == current_recruiter.id).all()]
    
    candidates_count = db.query(models.Candidate).filter(models.Candidate.interview_id.in_(interview_ids)).count() if interview_ids else 0
    
    responses = db.query(models.Response).join(models.Candidate).filter(
        models.Candidate.interview_id.in_(interview_ids)
    ).all()
    
    avg_score = 0
    if responses:
        total_score = sum(r.score or 0 for r in responses)
        avg_score = round(total_score / len(responses), 1)
    
    return {
        "total_interviews": interviews_count,
        "total_candidates": candidates_count,
        "average_score": avg_score
    }

@router.delete("/{interview_id}")
def delete_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                                     
    interview = db.query(models.Interview).filter(
        models.Interview.id == interview_id,
        models.Interview.recruiter_id == current_recruiter.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    db.query(models.Candidate).filter(models.Candidate.interview_id == interview_id).delete()
    
    db.query(models.Question).filter(models.Question.interview_id == interview_id).delete()
    
    db.delete(interview)
    db.commit()
    
    return {"message": "Interview deleted successfully"}

@router.get("/{interview_id}/candidates")
def get_interview_candidates(
    interview_id: int,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                                     
    interview = db.query(models.Interview).filter(
        models.Interview.id == interview_id,
        models.Interview.recruiter_id == current_recruiter.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    candidates = db.query(models.Candidate).filter(models.Candidate.interview_id == interview_id).all()
    
    result = []
    for c in candidates:
        status = c.status
        if status == "completed":
            display_status = "Completed"
        elif status == "started":
            display_status = "In Progress"
        else:
            display_status = "Yet to Send"
        
        score = None
        if c.report:
            score = round(c.report.overall_score, 1)
        
        result.append({
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "status": display_status,
            "score": score,
            "created_at": c.started_at or c.completed_at
        })
    
    return result

class InviteRequest(BaseModel):
    email: str

@router.post("/{interview_id}/invite")
def invite_candidate(
    interview_id: int,
    invite_data: InviteRequest,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                                     
    email = invite_data.email
    interview = db.query(models.Interview).filter(
        models.Interview.id == interview_id,
        models.Interview.recruiter_id == current_recruiter.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    existing = db.query(models.Candidate).filter(
        models.Candidate.email == email,
        models.Candidate.interview_id == interview_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Candidate already invited to this interview")
    
    candidate = models.Candidate(
        name=email.split('@')[0],
        email=email,
        interview_id=interview_id,
        status="pending"
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    
    return {
        "id": candidate.id,
        "name": candidate.name,
        "email": candidate.email,
        "status": "Yet to Send",
        "message": "Candidate enrolled successfully"
    }

@router.get("/all-candidates")
def get_all_candidates(
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                                                    
    interview_ids = [i.id for i in db.query(models.Interview.id).filter(models.Interview.recruiter_id == current_recruiter.id).all()]
    
    if not interview_ids:
        return []
    
    candidates = db.query(models.Candidate).filter(models.Candidate.interview_id.in_(interview_ids)).all()
    
    result = []
    for c in candidates:
        interview = db.query(models.Interview).filter(models.Interview.id == c.interview_id).first()
        
        status = c.status
        if status == "completed":
            display_status = "Completed"
        elif status == "started":
            display_status = "In Progress"
        else:
            display_status = "Pending"
        
        score = None
        if c.report:
            score = round(c.report.overall_score, 1)
        
        result.append({
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "status": display_status,
            "score": score,
            "interview_role": interview.job_role if interview else "Unknown"
        })
    
    return result

@router.get("/candidates/{candidate_id}/results")
def get_candidate_results(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
                                                       
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    interview = db.query(models.Interview).filter(
        models.Interview.id == candidate.interview_id,
        models.Interview.recruiter_id == current_recruiter.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=403, detail="Access denied")
    
    responses = db.query(models.Response).filter(models.Response.candidate_id == candidate_id).all()
    
    result = []
    for r in responses:
        question = db.query(models.Question).filter(models.Question.id == r.question_id).first()
        result.append({
            "question": question.question_text if question else "N/A",
            "answer": r.transcription or r.answer_text or "",
            "score": r.score,
            "feedback": r.feedback
        })
    
    return result