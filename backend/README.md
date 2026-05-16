# AI Interview Platform - Backend

This is the FastAPI backend for the AI Interview Platform.

## Setup Instructions

1. **Prerequisites**:
   - Python 3.9+
   - PostgreSQL database

2. **Environment Variables**:
   - Copy `.env.example` to `.env`.
   - Update `DATABASE_URL` with your PostgreSQL credentials.
   - Add your `GEMINI_API_KEY` (Get one from Google AI Studio).
   - Set a secure `SECRET_KEY`.

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

## Key Endpoints
- **Auth**: `/api/auth/register`, `/api/auth/login`
- **Recruiter**: `/api/interviews/`, `/api/interviews/{id}/candidates`
- **Candidate**: 
  - `/api/candidates/register` (Multipart form with resume PDF)
  - `/api/candidates/response` (Submit question answer)
  - `/api/candidates/complete/{id}` (Final report)

## AI Service
The platform uses Google Gemini for:
1. **Question Generation**: Analyzes candidate resume text and job role to create 5 personalized questions.
2. **Answer Evaluation**: Scores answers (0-10) and provides detailed feedback.
3. **Final Report**: Aggregates all responses into a comprehensive summary.
