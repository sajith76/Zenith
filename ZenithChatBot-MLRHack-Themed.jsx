import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiX, FiMinimize2, FiMaximize2 } from 'react-icons/fi';
import { AiOutlineRobot } from 'react-icons/ai';
import { BiMessageDetail } from 'react-icons/bi';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

/**
 * Zenith Chatbot - Themed for MLR-Hack Red Design
 * Integrated chatbot with conversation history and category detection
 * 
 * @param {string} position - 'bottom-left' or 'bottom-right'
 * @param {string} title - Chatbot title
 * @param {string} subtitle - Chatbot subtitle
 */
const ZenithChatBot = ({ 
  position = 'bottom-left',
  title = 'MLRIT Smart Assistant',
  subtitle = 'Your AI-powered campus guide'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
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

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  // Send message to Zenith backend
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

      // Call Zenith API
      const response = await fetch('http://localhost:8000/api/v1/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: input.trim(),
          conversation_history: conversationHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from chatbot');
      }

      const data = await response.json();
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.answer,
        sources: data.sources || [],
        images: data.images || [],
        category: data.category,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to get response. Please try again.');
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please make sure the chatbot server is running and try again.',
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
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const clearChat = () => {
    setMessages([{
      id: Date.now(),
      role: 'assistant',
      content: "Chat cleared! How can I help you?",
      timestamp: new Date()
    }]);
  };

  // Position classes
  const positionClasses = position === 'bottom-left' 
    ? 'left-4 sm:left-6' 
    : 'right-4 sm:right-6';

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-4 sm:bottom-6 ${positionClasses} z-50 group`}
          aria-label="Open chat"
        >
          <div className="relative">
            {/* Pulse animation - RED theme */}
            <div className="absolute inset-0 bg-primary-500 rounded-full animate-ping opacity-25"></div>
            
            {/* Main button - RED gradient */}
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all transform hover:scale-105 group-hover:from-primary-600 group-hover:to-primary-800">
              <BiMessageDetail className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Chat with us!
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className={`fixed bottom-4 sm:bottom-6 ${positionClasses} z-50 flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden transition-all duration-300 ${
            isMinimized 
              ? 'w-72 sm:w-80 h-16' 
              : 'w-[calc(100vw-2rem)] sm:w-96 h-[calc(100vh-8rem)] sm:h-[600px] max-h-[600px]'
          }`}
        >
          {/* Header - RED theme */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <AiOutlineRobot className="text-white text-xl" />
              </div>
              <div className={isMinimized ? 'hidden sm:block' : ''}>
                <h3 className="font-semibold text-white text-sm sm:text-base">{title}</h3>
                {!isMinimized && (
                  <p className="text-red-100 text-xs">{subtitle}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              <button 
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 sm:p-2 hover:bg-white/20 rounded-lg transition-colors"
                title={isMinimized ? 'Maximize' : 'Minimize'}
              >
                {isMinimized ? (
                  <FiMaximize2 className="w-4 h-4 text-white" />
                ) : (
                  <FiMinimize2 className="w-4 h-4 text-white" />
                )}
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 sm:p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Close"
              >
                <FiX className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Chat Content - Hidden when minimized */}
          {!isMinimized && (
            <>
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`flex gap-2 max-w-[85%] ${
                          message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        {/* Avatar */}
                        <div
                          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                            message.role === 'user'
                              ? 'bg-primary-100'
                              : 'bg-gradient-to-br from-primary-500 to-primary-700'
                          }`}
                        >
                          {message.role === 'user' ? (
                            <span className="text-primary-600 text-sm font-bold">U</span>
                          ) : (
                            <AiOutlineRobot className="text-white text-sm" />
                          )}
                        </div>

                        {/* Message Bubble */}
                        <div
                          className={`rounded-2xl px-4 py-2.5 ${
                            message.role === 'user'
                              ? 'bg-primary-600 text-white rounded-tr-md'
                              : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-md'
                          }`}
                        >
                          <div className="text-sm leading-relaxed prose prose-sm max-w-none">
                            <ReactMarkdown>{message.content}</ReactMarkdown>
                          </div>
                          
                          {/* Display Images */}
                          {message.images && message.images.length > 0 && (
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              {message.images.map((img, idx) => (
                                <div key={idx} className="rounded-lg overflow-hidden border border-gray-200">
                                  <img 
                                    src={img.url} 
                                    alt={img.label || 'Image'} 
                                    className="w-full h-auto object-cover"
                                  />
                                  {img.label && (
                                    <p className="text-xs text-gray-600 p-1 bg-gray-50">{img.label}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Timestamp */}
                          <p
                            className={`text-xs mt-1 ${
                              message.role === 'user' ? 'text-red-200' : 'text-gray-400'
                            }`}
                          >
                            {message.timestamp.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-start gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                        <AiOutlineRobot className="text-white text-sm" />
                      </div>
                      <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions - Only show at start */}
              {messages.length <= 2 && !isLoading && (
                <div className="px-4 py-3 border-t border-gray-100 bg-white flex-shrink-0">
                  <p className="text-xs text-gray-500 mb-2">Quick actions:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickActions.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickAction(action)}
                        className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-primary-100 hover:text-primary-700 transition-colors"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div className="border-t border-gray-200 p-3 sm:p-4 bg-white flex-shrink-0">
                <div className="flex items-end gap-2 sm:gap-3">
                  <div className="flex-1 relative">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      rows="1"
                      className="w-full px-4 py-2.5 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm max-h-24"
                      style={{ minHeight: '42px' }}
                    />
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!input.trim() || isLoading}
                    className="w-10 h-10 sm:w-11 sm:h-11 bg-primary-600 rounded-xl flex items-center justify-center text-white hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <FiSend className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      )}
    </>
  );
};

export default ZenithChatBot;
