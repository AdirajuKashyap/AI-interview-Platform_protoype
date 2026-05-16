import fitz
import os

def extract_text_from_pdf(file_path: str) -> str:
           
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
    text = ""
    try:
        with fitz.open(file_path) as doc:
            for page in doc:
                text += page.get_text()
    except Exception as e:
        print(f"Error parsing PDF: {e}")
        return ""
    
    return text.strip()

def validate_pdf(filename: str) -> bool:
           
    return filename.lower().endswith('.pdf')