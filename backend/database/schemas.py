from pydantic import BaseModel, EmailStr, Field, computed_field
from typing import Optional, List
from datetime import datetime

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "recruiter"

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class User(UserBase):
    id: int
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

class RecruiterBase(BaseModel):
    company_name: str

class RecruiterCreate(RecruiterBase):
    user_id: int

class Recruiter(RecruiterBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

class InterviewBase(BaseModel):
    job_role: str
    difficulty: str = "Medium"
    num_questions: int = 5

class InterviewCreate(InterviewBase):
    pass

class Interview(InterviewBase):
    id: int
    recruiter_id: int
    token: str
    created_at: datetime
    candidate_count: int = 0
    role: str = ""

    class Config:
        from_attributes = True

class QuestionBase(BaseModel):
    question_text: str

class QuestionCreate(QuestionBase):
    interview_id: int

class Question(QuestionBase):
    id: int
    interview_id: int
    candidate_id: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True

class CandidateBase(BaseModel):
    name: str
    email: EmailStr

class CandidateRegister(CandidateBase):
    interview_token: str

class Candidate(CandidateBase):
    id: int
    interview_id: int
    status: str
    resume_url: Optional[str] = None
    resume_text: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    class Config:
        from_attributes = True

class ResponseBase(BaseModel):
    answer_text: Optional[str] = None

class ResponseCreate(ResponseBase):
    candidate_id: int
    question_id: int

class Response(ResponseBase):
    id: int
    candidate_id: int
    question_id: int
    video_url: Optional[str] = None
    audio_url: Optional[str] = None
    transcription: Optional[str] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True

class ReportBase(BaseModel):
    overall_score: float
    summary: str
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None

class Report(ReportBase):
    id: int
    candidate_id: int
    created_at: datetime
    class Config:
        from_attributes = True