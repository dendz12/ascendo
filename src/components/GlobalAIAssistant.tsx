import React, { useState, useEffect, useRef } from "react";
import { Sparkles, X, Send, Bot, HelpCircle, Trash2, MessageCircle } from "lucide-react";
import { UserProfile } from "../types";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface GlobalAIAssistantProps {
  userProfile: UserProfile | null;
  onNotify?: (message: string, type: "success" | "error" | "info") => void;
}

export default function GlobalAIAssistant({ userProfile, onNotify }: GlobalAIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("aski_global_chat_v1");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved chat", e);
      }
    } else {
      // Welcome message
      const defaultWelcome: Message[] = [
        {
          role: "assistant",
          content: `Вітаю, ${userProfile?.displayName || "шановний інвесторе"}! ✨ Я — **Аврора**, твій особистий фінансовий АІ-коуч. 

Я знаю все про правила гри **ASKI**, фінансові стратегії, створення пасивного доходу та те, як вирватися з *Щурячих перегонів*. 

З чим допомогти тобі сьогодні? Можеш обрати одну з кнопок швидкої допомоги знизу! 🌟`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ];
      setMessages(defaultWelcome);
    }
  }, [userProfile]);

  // Save chat history to localStorage when changed
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("aski_global_chat_v1", JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Package previous system-compatible history
      const formattedHistory = updatedMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/global-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: formattedHistory,
          userProfile
        })
      });

      if (!res.ok) {
        throw new Error("Не вдалося отримати відповідь сервера");
      }

      const data = await res.json();
      
      const assistantMsg: Message = {
        role: "assistant",
        content: data.answer || "Вибач, я не змогла опрацювати це запитання. Спробуй ще раз!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      if (onNotify) {
        onNotify("Упс! Не вдалося зв'язатися з силами АІ. Спробуй пізніше.", "error");
      }
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "❌ Сталася мережева помилка під час запиту. Будь ласка, перевір інтернет або спробуй пізніше.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Очистити історію спілкування з коучем?")) {
      const defaultWelcome: Message[] = [
        {
          role: "assistant",
          content: `Привіт знову! ✨ Історію очищено. Я залюбки відповім на твої запитання про інвестиції та гру ASKI з чистого аркуша. 💸`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ];
      setMessages(defaultWelcome);
      localStorage.removeItem("aski_global_chat_v1");
      if (onNotify) {
        onNotify("Історію коуча скинуто", "info");
      }
    }
  };

  const quickPrompts = [
    { label: "❓ Як виграти в ASKI?", text: "Поясни простими словами головні правила та мету гри ASKI? Як вийти з Щурячих перегонів?" },
    { label: "🤝 Що обрати: Мала чи Велика угода?", text: "Яка різниця між Малими та Великими угодами (Small Deal / Big Deal) і коли вигідно переходити на великі?" },
    { label: "💰 Що таке складний відсоток?", text: "Розкажи про силу складного відсотка та як він може перетворити невеликі збереження на мільйонний капітал?" },
    { label: "📈 Інвестиції з нуля в Україні", text: "Які інструменти інвестування доступні українцям зараз під час війни (ОВДП, депозити, нерухомість тощо)?" }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none font-sans">
      
      {/* 1. GILDED FLOATING CIRCULAR BUTTON */}
      {!isOpen && (
        <button
          id="open-v1-ai-assistant"
          onClick={() => {
            setIsOpen(true);
            if (onNotify) {
              onNotify("Аврора на зв'язку! 🌟", "success");
            }
          }}
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 border border-yellow-300 text-slate-950 font-black flex items-center justify-center cursor-pointer shadow-[0_4px_24px_rgba(245,158,11,0.5)] hover:shadow-[0_4px_30px_rgba(245,158,11,0.75)] hover:scale-105 active:scale-95 transition-all duration-300 group"
          title="Запитати АІ коуча Аврору"
        >
          {/* Pulsing Outer Orbit Aura Badge */}
          <span className="absolute -inset-1 rounded-full bg-yellow-400/20 ltr animate-pulse" />
          
          <div className="flex flex-col items-center justify-center relative">
            <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-slate-950 animate-bounce" />
            <span className="text-[8px] font-black tracking-widest uppercase text-slate-950 -mt-0.5">AI</span>
          </div>

          {/* Quick Notification Dot */}
          <span className="absolute top-1.5 right-1.5 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        </button>
      )}

      {/* 2. CHAT POPUP DIALOG WINDOW */}
      {isOpen && (
        <div 
          id="v1-ai-chatbox"
          className="w-80 sm:w-[380px] h-[550px] sm:h-[600px] bg-slate-950/95 border border-amber-500/30 rounded-2xl sm:rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-fade-in relative backdrop-blur-md"
        >
          {/* Subtle gold luxury background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-2xl pointer-events-none -ml-10 -mb-10" />

          {/* Chat Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-amber-500/15 flex items-center justify-between z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 border border-yellow-300 flex items-center justify-center text-slate-950 font-bold shadow-md">
                <Bot className="w-5 h-5 text-slate-950" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-black text-amber-400 tracking-wide uppercase">Аврора</h4>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <span className="text-[10px] text-slate-400 font-medium">Фінансовий AI коуч</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Clear History Button */}
              {messages.length > 1 && (
                <button
                  onClick={clearHistory}
                  title="Очистити чат"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Messages & Quick Actions Wrapper */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col z-10 custom-scrollbar">
            {/* Message Ballons */}
            {messages.map((msg, index) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div
                  key={index}
                  className={`flex gap-2 max-w-[85%] ${
                    isAssistant ? "self-start text-left" : "self-end flex-row-reverse text-right"
                  }`}
                >
                  {/* Small avatar for Assistant only */}
                  {isAssistant && (
                    <div className="w-6 h-6 rounded-md bg-amber-505/20 border border-amber-500/30 flex items-center justify-center text-[10px] shrink-0 text-amber-400 mt-1">
                      ✨
                    </div>
                  )}

                  <div className="space-y-1">
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        isAssistant
                          ? "bg-slate-900/90 border border-amber-500/10 text-slate-200 rounded-tl-none whitespace-pre-line"
                          : "bg-amber-400 text-slate-950 font-medium rounded-tr-none text-left"
                      }`}
                    >
                      {/* Simple custom rich-text highlights (e.g. bolding with **, italic with *) */}
                      {msg.content.split("\n").map((line, lineI) => (
                        <div key={lineI} className="min-h-[4px]">
                          {line.split("**").map((chunk, chunkI) => {
                            if (chunkI % 2 === 1) {
                              return <strong key={chunkI} className="font-bold underline decoration-amber-400/30">{chunk}</strong>;
                            }
                            // check for italics
                            return chunk.split("*").map((subChunk, subChunkI) => {
                              if (subChunkI % 2 === 1) {
                                return <em key={subChunkI} className="italic text-slate-300">{subChunk}</em>;
                              }
                              return subChunk;
                            });
                          })}
                        </div>
                      ))}
                    </div>
                    <span className="block text-[9px] text-slate-500 font-mono px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* AI Typing Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 self-start max-w-[80%]">
                <div className="w-6 h-6 rounded-md bg-amber-500/20 border border-amber-500/30 flex justify-center items-center text-[10px] shrink-0 text-amber-400">
                  ⚡
                </div>
                <div className="p-3 bg-slate-900/60 border border-amber-500/10 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Drawer Accordion */}
          <div className="p-2.5 bg-slate-950/60 border-t border-amber-500/10 space-y-1.5 z-10 shrink-0">
            <span className="text-[10px] font-bold text-amber-500/80 uppercase tracking-widest block text-left px-1">
              💡 Швидкі запитання коучу:
            </span>
            <div className="flex flex-col gap-1 max-h-24 overflow-y-auto py-0.5 scrollbar-thin">
              {quickPrompts.map((quick, qI) => (
                <button
                  key={qI}
                  onClick={() => handleSendMessage(quick.text)}
                  disabled={isLoading}
                  className="w-full text-left p-1.5 text-[11px] font-medium text-slate-300 bg-slate-900 border border-slate-800/80 hover:border-amber-400/30 hover:bg-amber-400/5 hover:text-amber-400 rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-50 truncate"
                >
                  {quick.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-3 bg-slate-900 border-t border-amber-500/15 flex gap-2 items-center z-10 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Введіть ваше питання або ідею..."
              className="flex-1 bg-slate-950 border border-slate-850 focus:border-amber-400 text-xs font-medium text-white px-3 py-2.5 rounded-xl outline-none transition-all disabled:opacity-50 placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-bold hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
