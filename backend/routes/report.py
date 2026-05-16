from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from database import models, schemas
from utils.dependencies import get_current_recruiter

router = APIRouter(prefix="/report", tags=["report"])

@router.get("/{candidate_id}", response_model=schemas.Report)
def get_candidate_report(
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
        raise HTTPException(status_code=403, detail="Not authorized to view this report")
        
    report = db.query(models.Report).filter(models.Report.candidate_id == candidate_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not yet generated")
        
    return report

@router.get("/candidate/{candidate_id}/responses", response_model=list[schemas.Response])
def get_candidate_responses(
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
        raise HTTPException(status_code=403, detail="Not authorized to view these responses")
        
    responses = db.query(models.Response).filter(models.Response.candidate_id == candidate_id).all()
    return responses