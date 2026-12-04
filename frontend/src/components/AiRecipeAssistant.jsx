import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Trash2, HelpCircle, Flame, Users, Lightbulb, RefreshCw } from 'lucide-react';
import { chefAiService } from '../services/chefAiService';

const QUICK_PROMPTS = [
  { label: '🌶️ Make it spicier', query: 'How can I make this recipe spicier?' },
  { label: '🧈 Butter substitute', query: 'What can I use instead of butter?' },
  { label: '🧅 Without onions/garlic', query: 'Can I make this recipe without onions and garlic?' },
  { label: '👥 Scale for 5 people', query: 'How much ingredient is required for 5 people?' },
  { label: '💡 Explain current step', query: 'Explain this cooking step in simple beginner-friendly language.' }
];

export default function AiRecipeAssistant({ recipe, currentStepIdx = null, className = '' }) {
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello Chef! I am your AI Culinary Assistant for **${recipe?.title || 'this dish'}**. Ask me anything about ingredient swaps, spice adjustments, scaling portions, or technique!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      provider: 'Chef AI'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await chefAiService.chatWithRecipeAssistant({
        recipe,
        message: text,
        history: messages.map(m => ({ sender: m.sender, text: m.text }))
      });

      const assistantMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: response.reply,
        provider: response.provider || 'Ollama AI',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'assistant',
          text: `Chef tip: Always keep your heat balanced. Feel free to ask another cooking question!`,
          provider: 'Chef AI',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: `Chat cleared! Ready to help you master **${recipe?.title}**. What would you like to know?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: 'Chef AI'
      }
    ]);
  };

  return (
    <div className={`flex flex-col bg-white dark:bg-[#092433] rounded-2xl border border-[#C2D4D3] dark:border-[#7B9DA5] shadow-lg overflow-hidden ${className}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#EDF3F3] dark:bg-[#041A26]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#EAA52C] dark:bg-[#EAA52C] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#041A26] dark:text-white">Chef AI Cooking Assistant</span>
              <span className="inline-flex rounded-full h-2 w-2 bg-[#4F8058]" title="Online" />
            </div>
            <p className="text-[10px] text-[#274A59] dark:text-[#C2D4D3]">Context-Aware • Ollama AI Powered</p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          title="Clear chat history"
          className="text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3] p-1.5 rounded-lg hover:bg-[#C2D4D3] dark:hover:bg-[#2E1B12] transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-3 py-2 border-b border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#EDF3F3]/60 dark:bg-[#041A26]/60 overflow-x-auto no-scrollbar flex items-center gap-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7B9DA5] dark:text-[#EAA52C] shrink-0 mr-1">
          Quick:
        </span>
        {QUICK_PROMPTS.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p.query)}
            disabled={isLoading}
            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white dark:bg-[#2E1B12] hover:bg-[#C2D4D3] dark:hover:bg-[#7B9DA5] text-[#041A26] dark:text-white border border-[#C2D4D3] dark:border-[#7B9DA5] hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] whitespace-nowrap transition-colors shrink-0"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-3 xs:p-3.5 space-y-3 overflow-y-auto max-h-[280px] xs:max-h-[360px] min-h-[160px] xs:min-h-[220px] text-xs bg-[#EDF3F3]/40 dark:bg-[#041A26]/30">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-[#C2D4D3] dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#7B9DA5] dark:text-[#EAA52C] flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[90%] xs:max-w-[85%] rounded-2xl px-3 xs:px-3.5 py-2.5 leading-relaxed shadow-sm ${
                  isUser
                    ? 'bg-[#EAA52C] text-[#041A26] font-medium rounded-tr-none'
                    : 'bg-white dark:bg-[#2E1B12] text-[#041A26] dark:text-white border border-[#C2D4D3] dark:border-[#7B9DA5] rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div className={`mt-1 flex items-center gap-1.5 text-[9px] ${isUser ? 'text-white/80 justify-end' : 'text-[#274A59] dark:text-[#C2D4D3]'}`}>
                  <span>{msg.timestamp}</span>
                  {!isUser && msg.provider && (
                    <>
                      <span>•</span>
                      <span className="text-[#7B9DA5] dark:text-[#EAA52C] font-mono">{msg.provider}</span>
                    </>
                  )}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-[#C2D4D3] dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-[#274A59] dark:text-[#C2D4D3] py-1">
            <div className="w-7 h-7 rounded-lg bg-[#C2D4D3] dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#7B9DA5] dark:text-[#EAA52C] flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] px-3 py-2 rounded-2xl rounded-tl-none flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#EAA52C] dark:bg-[#EAA52C] animate-bounce"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-[#EAA52C] animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-[#71866A] animate-bounce [animation-delay:0.4s]"></div>
              <span className="text-[10px] text-[#274A59] dark:text-[#C2D4D3] ml-1">Chef AI is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-2.5 border-t border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#EDF3F3] dark:bg-[#041A26] flex items-center gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask Chef AI anything (e.g. substitutions, spicy)..."
          disabled={isLoading}
          className="flex-1 bg-white dark:bg-[#092433] border border-[#C2D4D3] dark:border-[#7B9DA5] focus:border-[#7B9DA5] dark:focus:border-[#EAA52C] rounded-xl px-3 py-2 text-xs text-[#041A26] dark:text-white placeholder-[#567985] focus:outline-none focus:ring-1 focus:ring-[#651926]/40 transition-all"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          className="p-2 rounded-xl bg-[#EAA52C] hover:bg-[#7B9DA5] dark:bg-[#EAA52C] dark:hover:bg-[#EAA52C] disabled:opacity-40 text-white font-bold shadow-sm transition-colors shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}

