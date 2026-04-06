import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Send, 
  X, 
  Bot, 
  User as UserIcon, 
  Loader2, 
  Calendar, 
  MapPin, 
  Users, 
  Palette,
  ArrowRight
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface AIPlannerProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPlan?: (plan: { occasionType: string; address: string }) => void;
}

export default function AIPlanner({ isOpen, onClose, onApplyPlan }: AIPlannerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: "Hi! I'm your Event Sathi AI planner. Tell me about the event you're dreaming of, and I'll help you plan every detail!" 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = "gemini-3-flash-preview";
      
      const chat = ai.chats.create({
        model: model,
        config: {
          systemInstruction: `You are an expert event planner for 'Event sathi', a premier event management company in Kanpur, India. 
          Your goal is to help users plan their events (Weddings, Corporate, Fests, Parties).
          Be professional, creative, and helpful. 
          Suggest themes, venues (in Kanpur or destination), guest management, and decor.
          Keep your responses concise but inspiring.
          If the user seems ready, suggest they "Apply this plan" to the booking form.
          Current services: Engagement & Wedding, Destination Wedding, Anniversary & Birthday, Corporate & Fest.`,
        },
      });

      // We need to send the history
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const result = await chat.sendMessage({
        message: userMessage
      });

      const responseText = result.text || "I'm sorry, I couldn't process that. Could you try again?";
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having a bit of trouble connecting right now. Please try again in a moment!" }]);
    } finally {
      setIsLoading(true); // Wait, I should set it to false
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-teal-950/20 backdrop-blur-sm z-[110]"
          />

          {/* Chat Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[120] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-teal-50 bg-teal-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-800 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">AI Event Planner</h3>
                  <p className="text-xs text-teal-300">Powered by Gemini</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f2fcfb]/30"
            >
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                      msg.role === 'user' ? 'bg-teal-100 text-teal-700' : 'bg-teal-900 text-white'
                    }`}>
                      {msg.role === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-teal-900 text-white rounded-tr-none' 
                        : 'bg-white border border-teal-100 text-teal-950 shadow-sm rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-teal-900 text-white flex items-center justify-center">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-teal-100 shadow-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                      <span className="text-sm text-teal-600 font-medium">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions */}
            {messages.length === 1 && (
              <div className="px-6 py-4 bg-white border-t border-teal-50">
                <p className="text-xs font-bold text-teal-900 uppercase mb-3 tracking-wider">Try asking about:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Wedding themes",
                    "Budget planning",
                    "Kanpur venues",
                    "Corporate fests"
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-medium border border-teal-100 hover:bg-teal-100 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="p-6 bg-white border-t border-teal-50">
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Describe your event..."
                  className="w-full p-4 pr-12 rounded-2xl border border-teal-100 bg-teal-50/30 focus:ring-2 focus:ring-teal-500/20 outline-none resize-none text-sm min-h-[100px]"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-3 bottom-3 p-2 bg-teal-900 text-white rounded-xl hover:bg-teal-800 transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[10px] text-teal-800/40 mt-3 text-center">
                AI can make mistakes. Please verify important details with our team.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
