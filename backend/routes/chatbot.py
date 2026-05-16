from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from typing import List
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import UnansweredQuestion
import pandas as pd
import string
import nltk
import numpy as np
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os
import io
import torch
from sentence_transformers import SentenceTransformer, util
from PIL import Image
import pytesseract
import tempfile
import requests
from bs4 import BeautifulSoup
import re
from jinja2 import Template
from nltk.tokenize import sent_tokenize

try:
    from spellchecker import SpellChecker
    spell_checker = SpellChecker()
    spell_checker.word_frequency.load_words([
        'interview', 'jwt', 'otp', 'login', 'signup', 'api', 'url', 'pdf',
        'shnoor', 'smarthire', 'fastapi', 'uvicorn', 'postgre', 'sql', 'nlp',
        'tensorflow', 'pytorch', 'chatbot', 'ollama', 'tesseract'
    ])
    spell_available = True
    print("SpellChecker loaded - typo correction enabled")
except ImportError:
    spell_checker = None
    spell_available = False
    print("SpellChecker not available - install with: pip install pyspellchecker")

from core.config import settings


ollama_client = None
ollama_available = False

if hasattr(settings, 'DISABLE_OLLAMA') and settings.DISABLE_OLLAMA:
    print("Ollama disabled by user configuration (DISABLE_OLLAMA=true)")
    print("Using dataset-based responses only - faster and lighter!")
else:
    try:
        import ollama
        models_info = ollama.list()
        
        available_models = []
        if hasattr(models_info, 'models'):
            available_models = [m.model for m in models_info.models]
        elif isinstance(models_info, dict):
            available_models = [m.get('name') for m in models_info.get('models', [])]
        
        preferred_model = getattr(settings, 'OLLAMA_MODEL', 'llama3')
        if available_models:
             found_model = None
             
             if preferred_model in available_models:
                 found_model = preferred_model
                 
             if not found_model:
                 for fallback in [preferred_model, 'llama3', 'llama2', 'mistral', 'phi3']:
                     match = next((am for am in available_models if fallback in am.lower()), None)
                     if match:
                         found_model = match
                         break
             
             OLLAMA_MODEL_NAME = found_model if found_model else available_models[0]
             ollama_client = ollama
             ollama_available = True
             print(f"Ollama is available using model: {OLLAMA_MODEL_NAME}")
        else:
             print("Ollama running but no models found. Run 'ollama pull llama3'")
    except ImportError:
        print("Ollama not installed. Using dataset-based responses only.")
    except Exception as e:
        print(f"Ollama check failed: {e}. Using dataset-based responses.")

OLLAMA_MODEL_NAME = locals().get('OLLAMA_MODEL_NAME', 'llama3')


SYNONYM_MAP = {
    'signin': 'login', 'sign in': 'login', 'log in': 'login', 'loggin': 'login',
    'sigin': 'login', 'singin': 'login', 'loging': 'login',

    'cam': 'camera', 'webcam': 'camera', 'web cam': 'camera',
    'vedio': 'camera', 'vediocam': 'camera', 'face cam': 'camera',

    'mic': 'microphone', 'mike': 'microphone', 'audio input': 'microphone',
    'micophone': 'microphone',

    'intervew': 'interview', 'intrview': 'interview', 'interviw': 'interview',
    'intervu': 'interview',

    'eror': 'error', 'err': 'error', 'issue': 'problem',
    'errror': 'error', 'errir': 'error',

    '[age': 'page', 'screen': 'page', 'this page': 'this location',
    'dis page': 'this page', 'dat page': 'that page',

    'acc': 'account', 'acct': 'account', 'acount': 'account',

    'pwd': 'password', 'pass': 'password', 'passwrd': 'password',
    'passwd': 'password', 'pasword': 'password',

    'sys': 'system', 'pc': 'computer', 'laptop': 'computer',

    'browser': 'chrome', 'chrme': 'chrome', 'firfox': 'firefox',
    'exploror': 'edge',

    'cv': 'resume', 'biodata': 'resume', 'profile': 'resume',

    'dash': 'dashboard', 'dashbord': 'dashboard', 'home': 'dashboard',

    'net': 'internet', 'wifi': 'internet', 'connection': 'internet',
    'conection': 'internet', 'conectin': 'internet',
}

CATEGORY_KEYWORDS = {
    'login': ['login', 'signin', 'password', 'credential', 'authentication', 'jwt', 'session',
              'account', 'forgot', 'reset', 'otp', 'verification', 'sign up', 'register',
              'logout', 'signout', 'unauthorized', '403', '401'],

    'camera': ['camera', 'webcam', 'video', 'face', 'recognition', 'facial', 'selfie',
               'photo', 'image', 'visible', 'lighting', 'dark', 'bright', 'position',
               'permission', 'access', 'blocked'],

    'audio': ['microphone', 'mic', 'audio', 'sound', 'hear', 'listening', 'recording',
              'speak', 'voice', 'mute', 'unmute', 'volume', 'speaker', 'headphone'],

    'interview': ['interview', 'schedule', 'booking', 'slot', 'time', 'date', 'reschedule',
                  'cancel', 'postpone', 'join', 'start', 'begin', 'end', 'complete',
                  'question', 'answer', 'assessment', 'evaluation', 'score', 'result',
                  'report', 'feedback', 'rating', 'recruiter', 'candidate', 'hr'],

    'system': ['system', 'computer', 'laptop', 'device', 'browser', 'chrome', 'firefox',
               'edge', 'safari', 'windows', 'mac', 'linux', 'os', 'operating',
               'cache', 'cookies', 'history', 'storage', 'memory', 'ram', 'cpu'],

    'network': ['internet', 'connection', 'wifi', 'ethernet', 'network', 'offline',
                'online', 'slow', 'speed', 'bandwidth', 'loading', 'timeout',
                'dns', 'proxy', 'firewall', 'vpn', 'blocked', '403', '404', '500',
                '502', '503', '504', 'error', 'gateway', 'server', 'unavailable'],

    'file': ['upload', 'download', 'file', 'document', 'pdf', 'doc', 'docx', 'image',
             'jpg', 'jpeg', 'png', 'size', 'mb', 'kb', 'format', 'extension',
             'attachment', 'resume', 'cv', 'attach'],

    'profile': ['profile', 'account', 'personal', 'details', 'information', 'edit',
                'update', 'change', 'modify', 'name', 'email', 'phone', 'mobile',
                'contact', 'address', 'picture', 'photo', 'avatar', 'image']
}

INSTANT_SOCIAL_RESPONSES = {
    "hi": "Hello! I'm your AI Interview Assistant. How can I help you with your technical issues today? 😊",
    "hello": "Hi there! Ready to assist you with any interview platform issues. What's on your mind? 👋",
    "hey": "Hey! Need help with your camera, login, or something else? Just let me know!",
    "thanks": "You're very welcome! Happy to help. Let me know if you need anything else! ✨",
    "thank you": "My pleasure! Best of luck with your interview. I'm here if you have more questions.",
    "bye": "Goodbye! Have a great day and good luck with your interview! 🚀",
    "goodbye": "Farewell! Feel free to come back if you run into any more technical issues.",
    "who are you": "I'm your AI Interview Assistant, designed to help you resolve technical problems like login errors or camera issues instantly."
}

def get_instant_social_response(text):
                                                                           
    if not text: return None
    clean = text.lower().strip().rstrip('!?. ')
    return INSTANT_SOCIAL_RESPONSES.get(clean)

CONFIDENCE_HIGH = 0.6
CONFIDENCE_MEDIUM = 0.3

router = APIRouter(prefix="/chatbot", tags=["chatbot"])

TESSERACT_PATHS = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    r"C:\Users\avkka\AppData\Local\Programs\Tesseract-OCR\tesseract.exe",
]

for tesseract_path in TESSERACT_PATHS:
    if os.path.exists(tesseract_path):
        pytesseract.pytesseract.tesseract_cmd = tesseract_path
        print(f"Tesseract found at: {tesseract_path}")
        break
else:
    print("WARNING: Tesseract not found in common paths. OCR may not work.")
    print("Please install Tesseract from: https://github.com/UB-Mannheim/tesseract/wiki")

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

class ChatRequest(BaseModel):
    message: str
    current_path: str = None
    error_context: list[str] = []

class ChatResponse(BaseModel):
    response: str

class AnswerSubmission(BaseModel):
    question_id: int
    answer: str
    category: str
    confidence: float = 1.0

class OCRChatResponse(BaseModel):
    extracted_text: str
    response: str
    confidence: float

class WebPageRequest(BaseModel):
    url: str
    message: str = ""

class WebPageResponse(BaseModel):
    url: str
    extracted_content: str
    response: str
    confidence: float


def normalize_synonyms(text):
                                                                  
    text_lower = text.lower()

    multi_word_synonyms = {k: v for k, v in SYNONYM_MAP.items() if ' ' in k}
    single_word_synonyms = {k: v for k, v in SYNONYM_MAP.items() if ' ' not in k}

    for synonym, standard in sorted(multi_word_synonyms.items(), key=lambda x: len(x[0]), reverse=True):
        text_lower = text_lower.replace(synonym, standard)

    words = text_lower.split()
    normalized_words = [single_word_synonyms.get(word, word) for word in words]

    return ' '.join(normalized_words)

def clean_text(text):
                                        
    if not text or not isinstance(text, str):
        return ""

    text = text.lower()

    text = normalize_synonyms(text)

    text = ' '.join(text.split())

    text = re.sub(r'[^\w\s\?\.\!]', ' ', text)

    text = ' '.join(text.split())

    return text.strip()

def preprocess_and_clean(text):
                                                          
    return clean_text(text)

def detect_category(query):
                                                                        
    query_lower = query.lower()
    query_clean = clean_text(query)

    category_scores = {}

    for category, keywords in CATEGORY_KEYWORDS.items():
        score = 0
        for keyword in keywords:
            if keyword in query_lower:
                score += 1
            if keyword in query_clean:
                score += 0.5

        if score > 0:
            category_scores[category] = score

    email_indicators = ['@', 'gmail', 'gmail.com', 'yahoo', 'outlook', 'email', 'e-mail',
                        'account', 'login', 'password', 'credentials', 'signin', 'sign in']
    if any(ind in query_lower for ind in email_indicators):
        if 'login' not in category_scores:
            category_scores['login'] = 0
        category_scores['login'] += 3

    if category_scores:
        best_category = max(category_scores, key=category_scores.get)
        print(f"[CATEGORY] Detected: {best_category} (score: {category_scores[best_category]})")
        return best_category

    return 'general'

def format_step_by_step(response_text):
                                                                    
    if not response_text:
        return response_text

    step_indicators = ['.', '!', '?', ';', ',']

    sentences = []
    for indicator in step_indicators:
        if indicator in response_text:
            parts = response_text.split(indicator)
            sentences = [p.strip() for p in parts if p.strip() and len(p.strip()) > 10]
            if len(sentences) > 1:
                break

    if len(sentences) >= 2 and len(sentences) <= 6:
        formatted = "To resolve this issue:\n\n"
        for i, sentence in enumerate(sentences[:5], 1):
            sentence = sentence[0].upper() + sentence[1:] if sentence else sentence
            formatted += f"{i}. {sentence}\n"

        formatted += "\nIf you still face issues, please provide more details."
        return formatted

    return response_text

def get_professional_response(answer, confidence, question_type='general'):
                                                                  

    if confidence >= CONFIDENCE_HIGH:
        formatted = format_step_by_step(answer)
        return {
            'response': formatted,
            'confidence': confidence,
            'status': 'high_confidence'
        }

    elif confidence >= CONFIDENCE_MEDIUM:
        prefix = "I believe this might help you:\n\n"
        suffix = "\n\nPlease let me know if this addresses your concern, or provide more details for a better answer."

        formatted = format_step_by_step(answer)
        return {
            'response': prefix + formatted + suffix,
            'confidence': confidence,
            'status': 'medium_confidence'
        }

    else:
        fallback = (
            "I'm not fully sure about your specific issue. "
            "Could you please describe it more clearly or specify if it is related to:\n\n"
            "• Login or account issues\n"
            "• Camera or video problems\n"
            "• Audio or microphone issues\n"
            "• Interview scheduling\n"
            "• File upload or download\n"
            "• System or browser errors\n\n"
            "This will help me provide you with the most accurate assistance."
        )
        return {
            'response': fallback,
            'confidence': confidence,
            'status': 'low_confidence'
        }


embedding_model = None
question_embeddings = None
questions = None
answers = None
categories = None
ps = None
stop_words = None

def init_chatbot():
                                                                            
    global questions, answers, categories, embedding_model, question_embeddings, ps, stop_words

    dataset_path = r"C:\Users\avkka\Downloads\dataset v2.csv"
    if not os.path.exists(dataset_path):
        print(f"Dataset not found at {dataset_path}. Chatbot will use fallback responses.")
        return False

    try:
        print(f"Loading dataset from: {dataset_path}")
        df = pd.read_csv(dataset_path)
        questions = df['text'].tolist()
        answers = df['response'].tolist()

        if 'category' in df.columns:
            categories = df['category'].tolist()
        else:
            categories = [detect_category(q) for q in questions]

        print("Initializing Sentence-BERT (all-MiniLM-L6-v2)...")
        embedding_model = SentenceTransformer('all-MiniLM-L6-v2')

        print(f"Encoding {len(questions)} questions. This may take a few seconds...")
        question_embeddings = embedding_model.encode(questions, convert_to_tensor=True)

        ps = PorterStemmer()
        stop_words = set(stopwords.words('english'))

        print(f"Successfully initialized chatbot with {len(questions)} semantic patterns.")
        return True
    except Exception as e:
        print(f"Error initializing chatbot with Sentence-BERT: {e}")
        import traceback
        traceback.print_exc()
        return False

def preprocess_and_clean(text):
                                                             
    if not text or not isinstance(text, str):
        return ""
    text = text.lower()
    
    text = normalize_synonyms(text)
    
    text = re.sub(r'[^\w\s\?\.\!\-]', ' ', text)
    return ' '.join(text.split()).strip()

def semantic_search(query_text):
                                                                                 
    global embedding_model, question_embeddings, answers, questions, categories
    
    if not questions or not answers:
        return None, 0.0

    clean_query = query_text.lower().strip()
    for i, q in enumerate(questions):
        if clean_query == str(q).lower().strip():
            return {
                "index": i,
                "score": 1.0,
                "question": questions[i],
                "answer": answers[i],
                "category": categories[i] if categories else "general"
            }, 1.0

    if embedding_model is None or question_embeddings is None:
        return None, 0.0
        
    query_embedding = embedding_model.encode([query_text], convert_to_tensor=True)
    cos_scores = util.cos_sim(query_embedding, question_embeddings)[0]
    
    best_score, best_idx = torch.max(cos_scores, dim=0)
    best_score = float(best_score)
    best_idx = int(best_idx)
    
    print(f"[SEMANTIC] Best match: '{questions[best_idx]}' with score {best_score:.4f}")

    return {
        "index": best_idx,
        "score": best_score,
        "question": questions[best_idx],
        "answer": answers[best_idx],
        "category": categories[best_idx] if categories else "general"
    }, best_score

def detect_intents_and_add_links(text, category="general"):
                                                               
    links = []
    text_lower = text.lower()
    
    if any(k in text_lower for k in ['login', 'sign in', 'signin', 'account', 'access']):
        links.append("[Link: /auth]")
    
    if any(k in text_lower for k in ['register', 'signup', 'sign up', 'create account']):
        links.append("[Link: /auth]")
        
    if any(k in text_lower for k in ['resume', 'cv', 'profile', 'my details']):
        links.append("[Link: /candidate/dashboard Dashboard]")

    if links:
        link_str = " ".join(links)
        return f"\n\nQuick access: {link_str}"
    return ""

async def process_llm_response(text, is_ocr=False, context_answer=None, current_path=None, error_context=None, is_priority=False):
                                                                                     
    if not ollama_available or not ollama_client:
        return context_answer if context_answer else None
        
    error_info = f"\nRECENT CONSOLE ERRORS:\n" + "\n".join(error_context) if error_context else ""
    
    priority_instruction = ""
    if is_priority:
        priority_instruction = "IMPORTANT: The 'Technical Context' below is an EXACT MATCH from our official database. You MUST use this information. Do not apply off-topic filtering. Format it politely into the ISSUE/SOLUTION structure."

    feature_knowledge = """
PLATFORM CAPABILITIES & LOGIC:
- Interview Scoring: Scores are calculated by AI analyzing candidate answers for technical accuracy, sentiment, and job-relevance. Recruiters then review these for a final evaluation.
- Candidate Workflow: Register [Link: /auth] -> Select Interview [Link: /interview/[TOKEN]] -> Upload Resume -> Complete Assessment -> Track Status [Link: /candidate/dashboard].
- Dashboards: Candidates view results at /candidate/dashboard; Recruiters manage jobs at /recruiter.
- Login/Auth: Users manage accounts at /auth.

COMMON ERROR DIAGNOSTICS:
- 401 (Unauthorized): Incorrect Email or Password. User should check for typos or reset password.
- 403 (Forbidden): Session expired or missing permissions. User should try logging in again.
- 404 (Not Found): The page or feature requested doesn't exist or has moved.
- 500 (Internal Server): Temporary server-side issue. User should wait a few minutes.

AVAILABLE PAGES:
- /auth: Login and Registration. 
- /interview/[TOKEN]: Registration & Assessment page.
- /candidate/dashboard: Career tracking and status.
- /recruiter: Management console for recruiters.
"""

    page_map = {
        "/": "Home / Landing Page",
        "/auth": "Login & Registration Page",
        "/candidate/dashboard": "Candidate Dashboard",
        "/recruiter": "Recruiter Dashboard",
        "/admin": "Admin Dashboard"
    }
    current_page_name = page_map.get(current_path, "This Platform Page")
    if current_path and "/interview/" in current_path:
        current_page_name = "Interview Registration / Session Page"

    system_prompt = f"""You are a polite, helpful 'Friendly Neighborhood AI' Interview Assistant. Help users with technical issues and platform questions.

USER'S CURRENT LOCATION: {current_page_name} (Path: {current_path if current_path else "/"})

{feature_knowledge}
{error_info}

CORE RULES:
1. PERSONALITY: Be polite, empathetic, and professional. Use helpful transitions.
2. RELEVANCY: If 'RECENT CONSOLE ERRORS' contains a specific API error (like 401 or 403), prioritize diagnosing that error FIRST. 
3. PAGE AWARENESS: Only describe {current_page_name} if it's relevant to solving the error or if the user asks.
4. DOMAIN: Only assist with careers, interviews, and platform support.
5. FORMATTING: Use ISSUE and SOLUTION headers. Use numbered steps (1, 2, 3).
6. FLEXIBILITY: Provide up to 3 solution steps. If only 1 step is needed, provide only 1.
7. LINKS: Use [Link: /path Label] format.

{priority_instruction}

FORMAT:
ISSUE: [Brief, polite summary of the user's request]
SOLUTION:
1. [First polite solution step or explanation]
2. [Second step or relevant link, if needed]
3. [Final tip or support link, if needed]

Start directly with 'ISSUE:'.
"""

    if context_answer:
        user_prompt = f"USER LOCATION: {current_page_name}\n\nUser Input: '{text}'\nTechnical Context: '{context_answer}'\nRewrite this technical solution into our polite ISSUE/SOLUTION format. Helpfully mention the {current_page_name} if relevant."
    else:
        user_prompt = f"USER LOCATION: {current_page_name}\n\nUser Input: '{text}'\nIf the user asks about 'this page' or 'where they are', use the feature_knowledge to describe {current_page_name}."
    
    try:
        response_raw = ollama_client.generate(
            model=OLLAMA_MODEL_NAME,
            prompt=user_prompt,
            system=system_prompt,
            options={'temperature': 0.1, 'num_predict': 400}
        )
        response = response_raw.get('response', '').strip()
        
        if "ISSUE:" in response:
            parts = response.split("ISSUE:", 1)
            if len(parts) > 1:
                response = "ISSUE:" + parts[1]
        elif len(response) > 0 and not is_ocr:
            response = f"ISSUE: Explaining Platform Features\n\nSOLUTION:\n1. {response}"
            
        return response
    except Exception as e:
        print(f"Ollama Integrated Context generation error: {e}")
        return context_answer

def log_unanswered_question(db: Session, question: str, path: str):
                                                                        
    try:
        new_q = UnansweredQuestion(question=question, path=path)
        db.add(new_q)
        db.commit()
        print(f"Logged unanswered question: {question[:50]}...")
    except Exception as e:
        print(f"Logging error: {e}")

async def handle_hybrid_query(user_input, db: Session = None, is_image=False, current_path=None, error_context=None):
                                                                                           
    social_response = get_instant_social_response(user_input)
    if social_response and not is_image:
        return social_response, 1.0

    cleaned_query = preprocess_and_clean(user_input)
    if not cleaned_query and not is_image:
        return "I could not understand the input. Please describe your issue clearly.", 0.0

    if is_image:
        llm_response = await process_llm_response(user_input, is_ocr=True, current_path=current_path, error_context=error_context)
        return llm_response or "I could not interpret the image.", 0.8
            
    match, score = semantic_search(cleaned_query)
    
    if score >= 0.5:
        is_priority = (score >= 0.9)
        response_text = await process_llm_response(
            user_input, 
            context_answer=match['answer'], 
            current_path=current_path, 
            error_context=error_context,
            is_priority=is_priority
        )
        
        if not response_text:
            response_text = f"ISSUE: Platform Assistant\n\nSOLUTION:\n{match['answer']}"
            
        response_text += detect_intents_and_add_links(user_input, match['category'])
        return response_text, score
        
    if db:
        log_unanswered_question(db, user_input, current_path)

    llm_response = await process_llm_response(user_input, current_path=current_path, error_context=error_context)
    
    if llm_response and len(llm_response.strip()) > 5:
        if "ISSUE:" not in llm_response:
             llm_response = f"ISSUE: Platform Assistant\n\nSOLUTION:\n1. {llm_response}"
             
        llm_response += detect_intents_and_add_links(user_input)
        return llm_response, max(score, 0.5)
    
    return "I'm not fully sure about this. This query has been recorded and will be improved soon.", 0.0

def image_to_text(image_data):
                                                               
    try:
        image = Image.open(io.BytesIO(image_data))
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        custom_config = r'--oem 3 --psm 6 -l eng'
        text = pytesseract.image_to_string(image, config=custom_config)
        return text.strip() if text else None
    except Exception as e:
        print(f"OCR Error: {e}")
        return None

def scrape_webpage(url):
                                                       
    try:
        if not url.startswith(('http://', 'https://')): url = 'https://' + url
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(response.content, 'html.parser')
        for s in soup(["script", "style", "nav", "footer"]): s.decompose()
        text = soup.get_text(separator=' ', strip=True)
        return text[:3000]
    except Exception as e:
        print(f"Scraper Error: {e}")
        return None


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, db: Session = Depends(get_db)):
                                                                                  
    response_text, confidence = await handle_hybrid_query(
        request.message, 
        db=db,
        current_path=request.current_path,
        error_context=request.error_context
    )
    return ChatResponse(response=response_text, confidence=confidence)

@router.post("/chat-with-image", response_model=OCRChatResponse)
async def chat_with_image(
    image: UploadFile = File(...), 
    message: str = Form(""),
    current_path: str = Form(None),
    error_context: str = Form(None),
    db: Session = Depends(get_db)
):
                                                             
    try:
        parsed_errors = []
        if error_context:
            try:
                import json
                parsed_errors = json.loads(error_context)
            except:
                parsed_errors = [error_context]

        image_content = await image.read()
        extracted_text = image_to_text(image_content)
        
        if not extracted_text:
            return OCRChatResponse(
                extracted_text="",
                response="I could not detect any readable text in the image. Please describe the problem or try a clearer screenshot.",
                confidence=0.0
            )
            
        combined_context = f"{extracted_text} {message}".strip()
        response_text, confidence = await handle_hybrid_query(
            combined_context, 
            db=db,
            is_image=True, 
            current_path=current_path, 
            error_context=parsed_errors
        )
        
        return OCRChatResponse(
            extracted_text=extracted_text,
            response=response_text,
            confidence=confidence
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat-with-webpage", response_model=WebPageResponse)
async def chat_with_webpage(request: WebPageRequest):
                                   
    content = scrape_webpage(request.url)
    if not content:
        raise HTTPException(status_code=400, detail="Could not read webpage content.")
    
    combined = f"Context: {content[:1000]}\n\nUser Question: {request.message}"
    response_text, confidence = await handle_hybrid_query(combined)
    return WebPageResponse(
        url=request.url,
        extracted_content=content[:500] + "...",
        response=response_text,
        confidence=confidence
    )

@router.post("/ocr-only")
async def ocr_only(image: UploadFile = File(...)):
                                                    
    content = await image.read()
    text = image_to_text(content)
    return {"extracted_text": text or "", "success": bool(text)}

@router.post("/clear-history")
def clear_history():
                                        
    return {"message": "History cleared", "success": True}

@router.get("/health")
def health_check():
                                                  
    is_ready = embedding_model is not None and question_embeddings is not None
    return {
        "status": "ready" if is_ready else "initializing",
        "model": "all-MiniLM-L6-v2",
        "llm_available": ollama_available,
        "features": ["Semantic Search", "OCR Solution extraction", "Hybrid Fallback"],
        "dataset_size": len(questions) if questions else 0
    }


@router.get("/unanswered", response_model=List[dict])
async def get_unanswered(db: Session = Depends(get_db)):
                                                             
    questions = db.query(UnansweredQuestion).filter(UnansweredQuestion.status == "pending").all()
    return [{"id": q.id, "question": q.question, "path": q.path, "created_at": q.created_at} for q in questions]

@router.post("/add-answer")
async def add_answer(submission: AnswerSubmission, db: Session = Depends(get_db)):
                                                                                
    q_record = db.query(UnansweredQuestion).filter(UnansweredQuestion.id == submission.question_id).first()
    if not q_record:
        raise HTTPException(status_code=404, detail="Question record not found")
    
    dataset_path = r"C:\Users\avkka\Downloads\dataset v2.csv"
    try:
        file_exists = os.path.isfile(dataset_path)
        
        new_row = pd.DataFrame([{
            'text': q_record.question,
            'response': submission.answer,
            'category': submission.category
        }])
        
        new_row.to_csv(dataset_path, mode='a', header=not file_exists, index=False, encoding='utf-8')
        print(f"Successfully appended to dataset: {q_record.question[:30]}...")
    except PermissionError:
        print(f"CRITICAL: Permission denied on {dataset_path}. Is the file open in Excel?")
        raise HTTPException(status_code=500, detail="Permission Denied. Please close the dataset file if it is open in Excel.")
    except Exception as e:
        print(f"Dataset write error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"File System Error: {str(e)}")

    q_record.status = "answered"
    db.commit()

    try:
        print(f"Refreshing AI memory with new dataset data ({len(q_record.question)} chars)...")
        init_chatbot()
        print("Memory successfully re-indexed.")
        return {"message": "Knowledge base updated and AI memory refreshed!", "success": True}
    except Exception as e:
        print(f"SYSTEM ERROR during memory refresh: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "message": "Knowledge saved, but AI memory refresh delayed. It will update on next restart.", 
            "success": True,
            "warning": str(e)
        }

@router.delete("/unanswered/{question_id}")
async def delete_unanswered(question_id: int, db: Session = Depends(get_db)):
                                                                          
    q_record = db.query(UnansweredQuestion).filter(UnansweredQuestion.id == question_id).first()
    if not q_record:
        raise HTTPException(status_code=404, detail="Question not found")
    
    db.delete(q_record)
    db.commit()
    return {"message": "Query dismissed successfully", "success": True}

init_chatbot()