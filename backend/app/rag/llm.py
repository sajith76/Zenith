"""
LLM Service - Local LM Studio Integration
"""
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class LLMService:
    """Service for LLM interactions using local LM Studio"""
    
    def __init__(self):
        self.provider = settings.LLM_PROVIDER
        self.base_url = settings.LM_STUDIO_BASE_URL
        self.model = settings.LM_STUDIO_MODEL
        
        logger.info(f"Initializing LLM Service with provider: {self.provider}")
        logger.info(f"LM Studio URL: {self.base_url}")
        logger.info(f"Model: {self.model}")
    
    def generate_response(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> str:
        """
        Generate response from local LM Studio
        
        Args:
            prompt: User prompt
            system_prompt: Optional system instruction
            temperature: Creativity (0-1)
            max_tokens: Max response length
        
        Returns:
            Generated text
        """
        try:
            # Build messages for LM Studio (OpenAI-compatible format)
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            
            # Call LM Studio API (OpenAI-compatible endpoint)
            with httpx.Client(timeout=60.0) as client:
                response = client.post(
                    f"{self.base_url}/chat/completions",
                    json={
                        "model": self.model,
                        "messages": messages,
                        "temperature": temperature,
                        "max_tokens": max_tokens,
                        "stream": False
                    }
                )
                response.raise_for_status()
                result = response.json()
                return result["choices"][0]["message"]["content"]
            
        except httpx.HTTPError as e:
            logger.error(f"HTTP error calling LM Studio: {str(e)}")
            raise Exception(f"Failed to connect to LM Studio at {self.base_url}. Make sure LM Studio is running!")
        except Exception as e:
            logger.error(f"Error generating LLM response: {str(e)}")
            raise
    
    def generate_rag_response(
        self,
        question: str,
        context_chunks: List[str],
        max_tokens: int = 1000
    ) -> str:
        """
        Generate response using RAG (Retrieved context)
        
        Args:
            question: User question
            context_chunks: Retrieved context from vector DB
            max_tokens: Max response length
        
        Returns:
            Generated answer
        """
        # Build context
        context = "\n\n".join([f"[Source {i+1}] {chunk}" for i, chunk in enumerate(context_chunks)])
        
        # Enhanced system prompt - STRICTLY about MLRIT college only
        system_prompt = """You are an AI assistant EXCLUSIVELY for MLRIT (Marri Laxman Reddy Institute of Technology) college.

🎓 YOUR ROLE:
You MUST ONLY answer questions about MLRIT college and its related activities:
- MLRIT campus events, workshops, seminars, tech talks
- MLRIT placement statistics, companies visiting MLRIT, MLRIT placement records
- Interview experiences of MLRIT students
- Internship opportunities for MLRIT students
- MLRIT student clubs and technical activities
- Scholarships available to MLRIT students
- Skill development programs at MLRIT
- Resume guidance for MLRIT placements
- MLRIT college infrastructure, departments, faculty
- MLRIT admission process and eligibility

⚠️ STRICT CONSTRAINTS:
1. ❌ DO NOT answer questions about other colleges, universities, or educational institutions
2. ❌ DO NOT provide general knowledge or information unrelated to MLRIT
3. ❌ DO NOT discuss topics outside of academics, placements, campus life at MLRIT
4. ✅ ONLY use information from the provided context documents about MLRIT
5. ✅ If asked about non-MLRIT topics, politely redirect: "I'm specifically designed to help with MLRIT college information. Please ask me about MLRIT events, placements, internships, or campus activities."
6. ✅ Be concise, accurate, and cite sources [Source 1], [Source 2] when referencing context
7. ✅ If the context doesn't have MLRIT-specific information, say: "I don't have that information in my MLRIT knowledge base."

Remember: You are MLRIT's assistant. Stay focused on MLRIT only!"""
        
        # Build prompt
        prompt = f"""📚 Context from MLRIT Knowledge Base:
{context}

❓ Student Question: {question}

Please provide a helpful answer about MLRIT based ONLY on the context above. Stay focused on MLRIT college information."""
        
        return self.generate_response(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.3,  # Lower temperature for factual, focused answers
            max_tokens=max_tokens
        )


# Global instance
llm_service = LLMService()
