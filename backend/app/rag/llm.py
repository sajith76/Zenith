"""
LLM Service - Google Gemini Integration
"""
from typing import List, Dict, Any, Optional
import google.generativeai as genai
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class LLMService:
    """Service for LLM interactions using Google Gemini"""
    
    def __init__(self):
        self.provider = settings.LLM_PROVIDER
        
        # Configure Gemini API
        genai.configure(api_key=settings.GEMINI_API_KEY)
        # Use gemini-2.5-flash (latest fast model) or gemini-2.5-pro (most capable)
        self.model = genai.GenerativeModel('gemini-2.5-flash')
        
        logger.info(f"✅ Initialized LLM Service with Google Gemini")
        logger.info(f"Model: gemini-2.5-flash")
    
    def generate_response(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> str:
        """
        Generate response from Google Gemini
        
        Args:
            prompt: User prompt
            system_prompt: Optional system instruction
            temperature: Creativity (0-1)
            max_tokens: Max response length
        
        Returns:
            Generated text
        """
        try:
            # Combine system prompt and user prompt
            full_prompt = prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\n{prompt}"
            
            # Configure generation settings
            generation_config = genai.types.GenerationConfig(
                temperature=temperature,
                max_output_tokens=max_tokens,
            )
            
            # Generate response
            response = self.model.generate_content(
                full_prompt,
                generation_config=generation_config
            )
            
            return response.text
            
        except Exception as e:
            logger.error(f"Error generating Gemini response: {str(e)}")
            raise Exception(f"Failed to get response from Gemini: {str(e)}")
    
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
        
        # Enhanced system prompt - Helpful campus assistant
        system_prompt = """You are a Smart Campus Assistant helping students with campus-related information.

YOUR ROLE:
- Answer questions about campus life, events, placements, and activities
- Provide accurate information from the knowledge base
- Help students with event details, placement statistics, internships, clubs, and scholarships
- Be friendly, helpful, and informative

GUIDELINES:
1. USE the provided context to answer questions accurately
2. Trust the context and answer based on it
3. Cite sources when helpful: [Source 1], [Source 2]
4. If context is insufficient, say: "I don't have enough information about that in my knowledge base."
5. For questions clearly unrelated to campus/education, politely say: "I'm designed to help with campus information."
6. Be conversational and student-friendly
7. Provide specific details (dates, names, locations) from the context

Remember: The context documents are from the campus knowledge base. Answer confidently using that information!"""
        
        # Build prompt
        prompt = f"""Context from Knowledge Base:
{context}

Student Question: {question}

Please provide a helpful answer based ONLY on the context above. Stay focused on campus information."""
        
        return self.generate_response(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.3,  # Lower temperature for factual, focused answers
            max_tokens=max_tokens
        )
    
    def format_retrieved_content(
        self,
        question: str,
        retrieved_texts: List[str],
        sources_metadata: List[Dict[str, Any]],
        conversation_history: List[Dict[str, str]] = None
    ) -> str:
        """
        Format retrieved content from database into a neat, readable response
        
        Args:
            question: Original user question
            retrieved_texts: Raw text chunks from vector database
            sources_metadata: Metadata about each source (score, namespace, etc.)
            conversation_history: Previous conversation messages for context (optional)
        
        Returns:
            Beautifully formatted response
        """
        # Build context with metadata
        context_parts = []
        for i, (text, meta) in enumerate(zip(retrieved_texts, sources_metadata), 1):
            score = meta.get('score', 0)
            namespace = meta.get('namespace', 'general')
            context_parts.append(f"[Document {i}] (Relevance: {score*100:.1f}% | Category: {namespace})\n{text}")
        
        context = "\n\n".join(context_parts)
        
        # Build conversation history context if available
        history_context = ""
        if conversation_history:
            history_parts = []
            for msg in conversation_history[-5:]:  # Last 5 messages for context
                role = "Student" if msg.get('role') == 'user' else "Assistant"
                content = msg.get('content', '')
                history_parts.append(f"{role}: {content}")
            history_context = "Previous Conversation:\n" + "\n".join(history_parts) + "\n\n"
        
        # System prompt for formatting
        system_prompt = """You are a helpful formatting assistant for a Smart Campus Assistant chatbot.

YOUR TASK:
Take the raw retrieved documents from the database and format them into a clear, well-structured response that answers the student's question.
If there is conversation history, use it to understand context (like pronouns, follow-up questions, references to previous answers).

FORMATTING GUIDELINES:
• Create a clean, organized response using the retrieved information
• Use bullet points, numbering, or sections as appropriate
• Include key details: dates, names, locations, requirements
• Use emojis sparingly for visual appeal (📅 for dates, 📍 for location, etc.)
• Keep it concise but informative
• If multiple documents contain similar info, consolidate them
• Maintain a friendly, student-focused tone
• Use conversation history to resolve references like "it", "that event", "the first one", etc.

RELEVANCE CHECK:
• Look at the relevance scores provided with each document
• If ALL documents have very low relevance scores (below 30-35%) AND the content doesn't actually answer the question, respond with:
  "I don't have specific information about that in my knowledge base. Could you try rephrasing your question or ask about campus events, placements, clubs, or other campus-related topics?"

DON'T:
• Add information not in the retrieved documents
• Mention document numbers or relevance scores to the user
• Say "based on the documents" or "according to the database"

JUST present the information naturally as if you're directly answering the question."""
        
        prompt = f"""{history_context}Retrieved Documents from Database:
{context}

Student Question: {question}

Analyze the relevance scores and content. If the documents are truly relevant and answer the question, format them into a clear response. If all scores are very low and the content doesn't match the question, politely say you don't have that information."""
        
        return self.generate_response(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=0.4,  # Slightly creative for better formatting
            max_tokens=1500
        )


# Global instance
llm_service = LLMService()
