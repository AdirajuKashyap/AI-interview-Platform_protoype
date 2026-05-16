from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database.connection import get_db
from database import models, schemas
from utils.dependencies import get_current_recruiter

router = APIRouter(prefix="/recruiter", tags=["recruiter"])

@router.get("/me", response_model=schemas.User)
def get_me(current_recruiter: models.Recruiter = Depends(get_current_recruiter)):
    return current_recruiter.user

@router.put("/profile", response_model=schemas.Recruiter)
def update_profile(
    recruiter_in: schemas.RecruiterBase,
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
    current_recruiter.company_name = recruiter_in.company_name
    db.commit()
    db.refresh(current_recruiter)
    return current_recruiter

@router.get("/dashboard", tags=["stats"])
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_recruiter: models.Recruiter = Depends(get_current_recruiter)
):
    interviews_count = db.query(models.Interview).filter(models.Interview.recruiter_id == current_recruiter.id).count()
    
    interview_ids = [i.id for i in db.query(models.Interview.id).filter(models.Interview.recruiter_id == current_recruiter.id).all()]
    
    candidates_count = db.query(models.Candidate).filter(models.Candidate.interview_id.in_(interview_ids)).count() if interview_ids else 0
    completed_count = db.query(models.Candidate).filter(
        models.Candidate.interview_id.in_(interview_ids),
        models.Candidate.status == "completed"
    ).count() if interview_ids else 0
    
    return {
        "total_interviews": interviews_count,
        "total_candidates": candidates_count,
        "completed_interviews": completed_count
    }