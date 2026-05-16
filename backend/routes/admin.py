from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database.connection import get_db
from database.models import User, Recruiter, Candidate, Interview, UnansweredQuestion
import os

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db)):
                                                                   
    try:
        user_count = db.query(User).count()
        recruiter_count = db.query(Recruiter).count()
        candidate_count = db.query(Candidate).count()
        interview_count = db.query(Interview).count()
        
        pending_queries = db.query(UnansweredQuestion).filter(UnansweredQuestion.status == "pending").count()
        
        return {
            "success": True,
            "stats": {
                "users": user_count,
                "recruiters": recruiter_count,
                "candidates": candidate_count,
                "interviews": interview_count,
                "pending_queries": pending_queries
            }
        }
    except Exception as e:
        print(f"Stats fetch error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/users")
def get_all_users(db: Session = Depends(get_db)):
                                                            
    return db.query(User).all()

@router.get("/interviews-all")
def get_all_interviews(db: Session = Depends(get_db)):
                                                              
    return db.query(Interview).all()

@router.delete("/recruiters/{user_id}")
def delete_user_account(user_id: int, db: Session = Depends(get_db)):
                                                 
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    try:
        db.delete(user)
        db.commit()
        return {"message": "User deleted successfully", "success": True}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Delete failed: {str(e)}")