import { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Mic, 
  MicOff, 
  X,
  Sparkles,
  ShoppingCart,
  Users,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  ChevronRight,
  Zap,
  Heart,
  Coffee,
  UtensilsCrossed
} from 'lucide-react';

export default function SnoonuAIOrb({ userName = 'Ahmed' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);
  
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: `Hey ${userName}! 👋 I'm your Snoonu AI. I know your preferences, your family's favorites, and can predict what you'll want before you ask.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    {
      id: 2,
      type: 'bot',
      text: `It's 2:30 PM and 38°C outside — perfect time for a light lunch. Want me to suggest something refreshing?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestion: {
        title: 'Quick Lunch',
        items: [
          { name: 'Greek Salad', price: 28 },
          { name: 'Fresh Lemonade', price: 12 },
        ],
        total: 40,
        confidence: 94,
        reason: 'Based on your usual Tuesday lunch pattern'
      }
    }
  ]);

  const quickActions = [
    { icon: UtensilsCrossed, label: 'Order Lunch', color: 'from-orange-500 to-red-500' },
    { icon: Users, label: 'Family Dinner', color: 'from-purple-500 to-pink-500' },
    { icon: ShoppingCart, label: 'Weekly Groceries', color: 'from-green-500 to-emerald-500' },
    { icon: Coffee, label: 'Quick Coffee', color: 'from-amber-500 to-orange-500' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    
    const userMsg = {
      id: Date.now(),
      type: 'user',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setMessage('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const botMsg = {
        id: Date.now() + 1,
        type: 'bot',
        text: "Perfect choice! I've prepared your order based on what you usually get:",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestion: {
          title: 'Your Order',
          items: [
            { name: 'Big Mac Meal', price: 32 },
            { name: 'McFlurry Oreo', price: 14 },
            { name: 'Extra Sauce', price: 2 },
          ],
          total: 48,
          confidence: 91,
          reason: 'Your favorite from McDonald\'s'
        }
      };
      setMessages(prev => [...prev, botMsg]);
    }, 1500);
  };

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false);
        setMessage("Order my usual lunch");
      }, 2500);
    }
  };

  return (
    <>
      {/* The Magical Orb */}
      <div 
        className={`fixed bottom-8 right-8 z-50 transition-all duration-700 ease-out ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Ambient Glow Rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`absolute w-20 h-20 rounded-full bg-gradient-to-r from-[#E31837] via-[#ff6b6b] to-[#E31837] opacity-30 blur-xl transition-all duration-1000 ${isHovered ? 'scale-150' : 'scale-100 animate-pulse'}`}></div>
          <div className={`absolute w-16 h-16 rounded-full bg-gradient-to-r from-[#ff6b6b] via-[#E31837] to-[#ff6b6b] opacity-20 blur-lg transition-all duration-700 ${isHovered ? 'scale-125' : 'scale-100'}`} style={{ animationDelay: '0.5s' }}></div>
        </div>

        {/* Orbiting Particles */}
        <div className={`absolute inset-0 transition-all duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-[#E31837] to-[#ff6b6b]"
              style={{
                animation: `orbit ${3 + i * 0.5}s linear infinite`,
                animationDelay: `${i * 0.3}s`,
                top: '50%',
                left: '50%',
                transformOrigin: `${20 + i * 5}px center`,
              }}
            />
          ))}
        </div>

        {/* Main Orb Button */}
        <button
          onClick={() => setIsOpen(true)}
          className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#E31837] via-[#ff4757] to-[#ff6b6b] shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 group overflow-hidden"
        >
          {/* Inner Glow */}
          <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/30 to-transparent"></div>
          
          {/* Shimmer Effect */}
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          </div>

          {/* S Logo */}
          <span className="relative text-white text-2xl font-black tracking-tight" style={{ fontFamily: 'system-ui' }}>
            S
          </span>

          {/* Pulse Ring on Hover */}
          <div className={`absolute inset-0 rounded-full border-2 border-white/50 transition-all duration-300 ${isHovered ? 'scale-125 opacity-0' : 'scale-100 opacity-100'}`}></div>
        </button>

        {/* Floating Label */}
        <div className={`absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap transition-all duration-300 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <div className="bg-gray-900 text-white text-sm px-4 py-2 rounded-xl shadow-xl">
            <span className="flex items-center gap-2">
              <Sparkles size={14} className="text-yellow-400" />
              Ask Snoonu AI anything
            </span>
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      </div>

      {/* Chat Panel */}
      <div className={`fixed inset-0 z-50 transition-all duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        {/* Backdrop */}
        <div 
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setIsOpen(false)}
        />

        {/* Chat Container */}
        <div className={`absolute bottom-0 right-0 w-full max-w-md h-[85vh] max-h-[700px] m-4 transition-all duration-500 ease-out ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-[#E31837] via-[#ff4757] to-[#ff6b6b] p-5">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
              </div>

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Animated Logo */}
                  <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <span className="text-white text-xl font-black">S</span>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-lg">Snoonu AI</h2>
                    <p className="text-white/80 text-sm flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      Always learning, always ready
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X size={22} className="text-white" />
                </button>
              </div>

              {/* Quick Actions */}
              <div className="relative flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
                {quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    className="flex-shrink-0 flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-xl transition-all hover:scale-105"
                  >
                    <action.icon size={16} />
                    {action.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                >
                  <div className={`max-w-[85%] ${msg.type === 'user' ? '' : ''}`}>
                    {msg.type === 'bot' && (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#E31837] to-[#ff6b6b] flex items-center justify-center">
                          <span className="text-white text-xs font-bold">S</span>
                        </div>
                        <span className="text-xs text-gray-500">{msg.time}</span>
                      </div>
                    )}
                    
                    <div className={`rounded-2xl px-4 py-3 ${
                      msg.type === 'user' 
                        ? 'bg-gradient-to-r from-[#E31837] to-[#ff4757] text-white rounded-br-md' 
                        : 'bg-white shadow-sm border border-gray-100 rounded-tl-md'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      
                      {/* Suggestion Card */}
                      {msg.suggestion && (
                        <div className="mt-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-semibold text-gray-800 text-sm">{msg.suggestion.title}</span>
                            <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                              <Zap size={12} />
                              {msg.suggestion.confidence}% match
                            </span>
                          </div>
                          
                          <div className="space-y-2 mb-3">
                            {msg.suggestion.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span className="text-gray-600">{item.name}</span>
                                <span className="font-semibold text-gray-800">{item.price} QR</span>
                              </div>
                            ))}
                          </div>

                          <div className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                            <Sparkles size={12} className="text-amber-500" />
                            {msg.suggestion.reason}
                          </div>
                          
                          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                            <div>
                              <span className="text-xs text-gray-500">Total</span>
                              <p className="text-xl font-bold text-gray-900">{msg.suggestion.total} QR</p>
                            </div>
                            <button className="bg-gradient-to-r from-[#E31837] to-[#ff4757] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2">
                              <ShoppingCart size={16} />
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {msg.type === 'user' && (
                      <p className="text-[11px] text-gray-400 mt-1 text-right">{msg.time}</p>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#E31837] to-[#ff6b6b] flex items-center justify-center">
                    <span className="text-white text-xs font-bold">S</span>
                  </div>
                  <div className="bg-white shadow-sm border border-gray-100 rounded-2xl rounded-tl-md px-4 py-3">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Voice Status */}
            {isListening && (
              <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-t flex items-center justify-center gap-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i}
                      className="w-1 bg-blue-500 rounded-full animate-soundWave"
                      style={{ 
                        height: '20px',
                        animationDelay: `${i * 0.1}s` 
                      }}
                    />
                  ))}
                </div>
                <span className="text-blue-600 font-medium text-sm">Listening...</span>
              </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex items-center gap-3">
                {/* Voice Button */}
                <button
                  onClick={toggleListening}
                  className={`p-3.5 rounded-xl transition-all duration-300 ${
                    isListening 
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-110' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
                  }`}
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                {/* Input */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask me anything..."
                    className="w-full px-5 py-3.5 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E31837]/30 focus:bg-white transition-all text-sm"
                  />
                </div>

                {/* Send Button */}
                <button
                  onClick={handleSend}
                  disabled={!message.trim()}
                  className={`p-3.5 rounded-xl transition-all duration-300 ${
                    message.trim() 
                      ? 'bg-gradient-to-r from-[#E31837] to-[#ff4757] text-white shadow-lg shadow-red-500/30 hover:scale-105' 
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  <Send size={20} />
                </button>
              </div>

              {/* Powered By */}
              <p className="text-center text-[10px] text-gray-400 mt-3">
                Powered by Snoonu Memory AI • Learns your preferences
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Global Styles for Animations */}
      <style jsx global>{`
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(25px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(25px) rotate(-360deg); }
        }
        
        @keyframes soundWave {
          0%, 100% { height: 8px; }
          50% { height: 24px; }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }

        .animate-soundWave {
          animation: soundWave 0.5s ease-in-out infinite;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
}
