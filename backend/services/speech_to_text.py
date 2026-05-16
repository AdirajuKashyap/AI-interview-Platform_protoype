import os
import uuid
import whisper
from core.config import settings

_model = None

def get_whisper_model():
    global _model
    if _model is None:
        try:
            _model = whisper.load_model("base")
        except Exception as e:
            print(f"Error loading Whisper model: {e}")
            return None
    return _model

async def transcribe_audio(file_path: str) -> str:
           
    if not os.path.exists(file_path):
        return "Audio file not found."

    model = get_whisper_model()
    if not model:
        return "Transcription mock: The candidate discussed their technical background and problem-solving skills."

    try:
        result = model.transcribe(file_path)
        return result.get("text", "").strip()
    except Exception as e:
        print(f"Transcription error: {e}")
        return "Transcription error: Fallback text due to processing failure."

def save_media_file(uploaded_file, category: str = "responses") -> str:
           
    folder = os.path.join(settings.UPLOAD_DIR, category)
    os.makedirs(folder, exist_ok=True)
    
    file_extension = os.path.splitext(uploaded_file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(folder, unique_filename)
    
    with open(file_path, "wb") as buffer:
        buffer.write(uploaded_file.file.read())
        
    return file_path