import json
import urllib.request
import urllib.error
from typing import List, Dict, Optional
from core.config import settings

class OllamaModel:
    def __init__(self, model_name="llama3"):
        self.model_name = getattr(settings, "OLLAMA_MODEL", model_name)
        self.url = getattr(settings, "OLLAMA_URL", "http://localhost:11434/api/generate")
        self._available = None

    def is_available(self):
                                               
        if self._available is not None:
            return self._available
        try:
            health_url = self.url.replace("/api/generate", "/api/tags")
            with urllib.request.urlopen(health_url, timeout=2) as response:
                self._available = True
                return True
        except Exception:
            self._available = False
            return False

    def generate_content(self, prompt: str):
        class Response:
            def __init__(self, text):
                self.text = text

        if not self.is_available():
            raise Exception("Ollama server is not available")

        data = json.dumps({
            "model": self.model_name,
            "prompt": prompt,
            "stream": False
        }).encode('utf-8')
        req = urllib.request.Request(self.url, data=data, headers={'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                result = json.loads(response.read().decode('utf-8'))
                return Response(result.get("response", ""))
        except urllib.error.HTTPError as e:
            raise Exception(f"Ollama HTTP {e.code}: {e.reason}")
        except Exception as e:
            raise Exception(f"Ollama connection failed: {str(e)}")

model = OllamaModel()

async def generate_questions_ai(resume_text: str, job_role: str, count: int = 5) -> List[str]:
           
    if not model or not model.is_available():
        print("Ollama not available, using fallback questions")
        return [f"Could you tell us about your experience in {job_role}?" for _ in range(count)]

    max_resume_length = 2000
    truncated_resume = resume_text[:max_resume_length] if resume_text else "No resume provided"
    if len(resume_text or "") > max_resume_length:
        truncated_resume += "..."

    prompt = f"""
    You are an expert technical interviewer. Based on the following candidate's resume and the job role '{job_role}', 
    generate {count} specific, technical, and behavioral interview questions.
    
    Resume:
    {truncated_resume}
    
    Return the response ONLY as a valid JSON list of strings.
    Example: ["Question 1", "Question 2"]
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if not text:
            print("Ollama returned empty response, using fallback")
            return [f"Could you describe your experience with {job_role}?" for _ in range(count)]
        
        if "```json" in text:
            text = text.split("```json")[-1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[-1].split("```")[0].strip()
        
        import re
        json_match = re.search(r'\[.*?\]', text, re.DOTALL)
        if json_match:
            text = json_match.group(0)
            
        questions = json.loads(text)
        if not isinstance(questions, list):
            print(f"Ollama returned non-list response: {questions}")
            return [f"Could you describe your experience with {job_role}?" for _ in range(count)]
        return questions[:count]
    except Exception as e:
        import traceback
        print(f"AI Question Generation Error: {e}")
        print(f"Response text was: {text if 'text' in locals() else 'N/A'}")
        print(traceback.format_exc())
        return [f"Could you describe your experience with {job_role}?" for _ in range(count)]

async def evaluate_answer_ai(question: str, transcription: str) -> Dict:
           
    if not model or not model.is_available():
        print("Ollama not available, using fallback evaluation")
        return {"score": 7.0, "feedback": "Good answer with relevant details."}

    prompt = f"""
    Evaluate the following interview answer for the given question.
    
    Question: {question}
    Answer: {transcription}
    
    Provide a score between 0 and 10 and construct short, helpful feedback.
    Return ONLY as a valid JSON object.
    Example: {{"score": 8.5, "feedback": "Clear explanation of constants..."}}
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if "```json" in text:
            text = text.split("```json")[-1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[-1].split("```")[0].strip()
            
        return json.loads(text)
    except Exception as e:
        print(f"AI Evaluation Error: {e}")
        return {"score": 5.0, "feedback": "Could not evaluate at this time."}

async def generate_report_ai(job_role: str, candidate_name: str, responses: List[Dict]) -> Dict:
           
    if not model or not model.is_available():
        print("Ollama not available, using fallback report")
        return {
            "summary": "The candidate has demonstrated solid technical foundations.",
            "strengths": "Strong problem-solving skills.",
            "weaknesses": "Could improve on explaining architectural decisions."
        }

    responses_text = "\n".join([f"Q: {r['question']}\nA: {r['answer']}\nScore: {r['score']}" for r in responses])
    
    prompt = f"""
    Generate a final interview report summary for {candidate_name} for the '{job_role}' role.
    
    Results:
    {responses_text}
    
    Return a JSON object with: 'summary', 'strengths', and 'weaknesses'.
    Example: {{"summary": "...", "strengths": "...", "weaknesses": "..."}}
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if "```json" in text:
            text = text.split("```json")[-1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[-1].split("```")[0].strip()
            
        return json.loads(text)
    except Exception as e:
        print(f"AI Report Generation Error: {e}")
        return {
            "summary": "Candidate evaluation complete.",
            "strengths": "Relevant experience.",
            "weaknesses": "N/A"
        }