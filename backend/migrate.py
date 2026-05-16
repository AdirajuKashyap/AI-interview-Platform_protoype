                                                                    
import sys
sys.path.insert(0, '.')

from sqlalchemy import text
from database.connection import engine

def migrate():
    print("Connecting to database...")
    
    with engine.connect() as conn:
        result = conn.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='questions' AND column_name='candidate_id'
        """))
        
        if result.fetchone():
            print("candidate_id column already exists in questions table")
        else:
            print("Adding candidate_id column to questions table...")
            conn.execute(text("""
                ALTER TABLE questions 
                ADD COLUMN candidate_id INTEGER REFERENCES candidates(id)
            """))
            conn.commit()
            print("Migration complete!")

if __name__ == "__main__":
    migrate()