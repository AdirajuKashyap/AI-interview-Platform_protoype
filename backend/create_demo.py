import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import sys

sys.path.append(os.getcwd())

from app.database import models
from app.database.database import SessionLocal

def create_demo_interview():
    db = SessionLocal()
    try:
        recruiter = db.query(models.Recruiter).first()
        if not recruiter:
            user = db.query(models.User).first()
            if not user:
                user = models.User(
                    name="Admin",
                    email="admin@example.com",
                    password="password",
                    role="admin"
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            
            recruiter = models.Recruiter(
                user_id=user.id,
                company_name="Demo Corp"
            )
            db.add(recruiter)
            db.commit()
            db.refresh(recruiter)

        token = "demo"
        existing = db.query(models.Interview).filter(models.Interview.token == token).first()
        if not existing:
            new_interview = models.Interview(
                recruiter_id=recruiter.id,
                role="Senior Frontend Developer",
                token=token,
                difficulty="Hard",
                num_questions=5
            )
            db.add(new_interview)
            db.commit()
            print(f"Demo interview created with token: {token}")
        else:
            print(f"Demo interview with token '{token}' already exists.")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_demo_interview()