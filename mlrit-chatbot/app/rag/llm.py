"""
LLM Service - Abstract LLM provider (OpenAI / Gemini)
"""
from typing import List, Dict, Any, Optional
from openai import OpenAI
import google.generativeai as genai
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class LLMService:
    """Service for LLM interactions (OpenAI or Gemini)"""
    
    def __init__(self):
        self.provider = settings.LLM_PROVIDER
        
        if self.provider == "openai":
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
            self.model = "gpt-4-turbo-preview"
        elif self.provider == "gemini":
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.model = genai.GenerativeModel("gemini-pro")
        else:
            raise ValueError(f"Unsupported LLM provider: {self.provider}")
    
    def generate_response(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> str:
        """
        Generate response from LLM
        
        Args:
            prompt: User prompt
            system_prompt: Optional system instruction
            temperature: Creativity (0-1)
            max_tokens: Max response length
        
        Returns:
            Generated text
        """
        try:
            if self.provider == "openai":
                messages = []
                if system_prompt:
                    messages.append({"role": "system", "content": system_prompt})
                messages.append({"role": "user", "content": prompt})
                
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens
                )
                return response.choices[0].message.content
            
            elif self.provider == "gemini":
                full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
                response = self.model.generate_content(
                    full_prompt,
                    generation_config=genai.types.GenerationConfig(
                        temperature=temperature,
                        max_output_tokens=max_tokens
                    )
                )
                return response.text
            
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
        context = "\n\n".join([f"[{i+1}] {chunk}" for i, chunk in enumerate(context_chunks)])
        
        # System prompt for RAG
        system_prompt = """You are an intelligent assistant for MLRIT Smart Campus & Placement Assistant.

Your role is to provide accurate, helpful answers about:
- Campus events and activities
- Placement statistics and company details
- Interview preparation and real interview questions
- Internship opportunities
- Skill development roadmaps
- Resume and career guidance
- Student clubs and activities
- Scholarships and government schemes

IMPORTANT RULES:
1. ONLY use information from the provided context below
2. If the context doesn't contain relevant information, say "I don't have information about that in my knowledge base."
3. Be concise but informative
4. Cite source numbers when referencing context [1], [2], etc.
5. For dates and statistics, be precise
6. If asked about placement/company details, provide exact numbers
"""
        
        # Build prompt
        prompt = f"""Context from knowledge base:
{context}

Question: {question}

Please provide a helpful answer based ONLY on the context above. If the context doesn't contain relevant information, say so clearly."""
        
        return self.generate_response(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.3,  # Lower temperature for factual answers
            max_tokens=max_tokens
        )


# Global instance
llm_service = LLMService()
