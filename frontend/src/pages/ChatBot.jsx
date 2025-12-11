import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiUser, FiCpu } from 'react-icons/fi';
import { BiBot } from 'react-icons/bi';
import { AiOutlineRobot } from 'react-icons/ai';
import ReactMarkdown from 'react-markdown';
import { sendChatMessage } from '../services/chatService';
import toast from 'react-hot-toast';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hello! I'm your Smart Campus Assistant. I can help you with:\n\n• Campus Events & Activities\n• Placement Statistics & Companies\n• Interview Questions & Preparation\n• Internship Opportunities\n• Skill Development Roadmaps\n• Resume & Career Guidance\n• Student Clubs & Scholarships\n\nWhat would you like to know today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle send message
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversation history (exclude initial welcome message)
      const conversationHistory = messages
        .slice(1) // Skip the welcome message
        .map(msg => ({
          role: msg.role,
          content: msg.content
        }));
      
      // Add current user message
      conversationHistory.push({
        role: 'user',
        content: input.trim()
      });

      const response = await sendChatMessage(input.trim(), true, conversationHistory);
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        images: response.images || [],
        category: response.category,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to get response. Please try again.');
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please try again or contact support.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quick action buttons
  const quickActions = [
    'What companies visited for placements?',
    'Tell me about upcoming events',
    'Show me internship opportunities',
    'How do I prepare for interviews?',
  ];

  const handleQuickAction = (action) => {
    setInput(action);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-6 py-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
            <AiOutlineRobot className="text-3xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">MLRIT Smart Assistant</h1>
            <p className="text-sm text-blue-100">Your AI-powered campus guide</p>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex gap-3 max-w-3xl ${
                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-primary-500 to-primary-600'
                        : 'bg-gradient-to-br from-secondary-500 to-secondary-600'
                    } text-white shadow-lg`}
                  >
                    {message.role === 'user' ? (
                      <FiUser className="text-xl" />
                    ) : (
                      <BiBot className="text-xl" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`px-5 py-3 rounded-2xl shadow-md ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-tr-none'
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                    }`}
                  >
                    <div className="prose prose-sm max-w-none">
                      {message.role === 'assistant' ? (
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>

                    {/* Images */}
                    {message.images && message.images.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {message.images.map((image, idx) => (
                          <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                            <img
                              src={image.url}
                              alt={image.label}
                              className="w-full max-w-md h-auto object-cover cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => window.open(image.url, '_blank')}
                            />
                            {image.description && (
                              <div className="px-3 py-2 bg-gray-50 text-xs text-gray-600">
                                {image.description}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-500 font-semibold mb-2">📚 Sources:</p>
                        <div className="space-y-1">
                          {message.sources.slice(0, 3).map((source, idx) => (
                            <div key={idx} className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                              {source.metadata?.source || 'Document'} (Score: {(source.score * 100).toFixed(0)}%)
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs mt-2 opacity-60">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 flex items-center justify-center text-white shadow-lg">
                <BiBot className="text-xl" />
              </div>
              <div className="bg-white px-5 py-3 rounded-2xl rounded-tl-none shadow-md border border-gray-100">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white px-4 py-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message... (Press Enter to send)"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all duration-300"
              rows="1"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                input.trim() && !isLoading
                  ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:shadow-lg hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <FiSend className="text-xl" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
