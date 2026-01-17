import { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Sparkles,
  ChevronUp,
  User,
  Bot,
  Loader2
} from 'lucide-react';

export default function AIAssistant({ userName = 'Ahmed', isOpenExternal = false, onClose }) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Sync with external open state
  useEffect(() => {
    if (isOpenExternal) {
      setIsOpen(true);
    }
  }, [isOpenExternal]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showProactiveMessage, setShowProactiveMessage] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: `Welcome back, ${userName}! 👋 I'm your Snoonu AI assistant. I remember your preferences and can help you order faster.`,
      time: '2:30 PM'
    }
  ]);

  // Simulate proactive message after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen) {
        setShowProactiveMessage(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Auto-open when proactive message appears
  useEffect(() => {
    if (showProactiveMessage) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        setShowProactiveMessage(false);
        // Add proactive message
        setMessages(prev => [...prev, {
          id: Date.now(),
          type: 'bot',
          text: `${userName}, it's 2:30 PM — you usually order lunch around now. It's quite hot today (38°C). Would you like something light and refreshing? 🥗`,
          time: '2:30 PM',
          suggestion: {
            title: 'Suggested for you',
            items: [
              { name: 'Greek Salad', price: 28, restaurant: 'O2 Cafe' },
              { name: 'Fresh Lemonade', price: 12, restaurant: 'O2 Cafe' },
            ],
            total: 40,
            confidence: 92
          }
        }]);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showProactiveMessage, userName]);

  const handleSend = () => {
    if (!message.trim()) return;
    
    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    
    setMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'bot',
        text: "I'd be happy to help you with that! Based on your preferences, here's what I recommend:",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestion: {
          title: 'Personalized suggestion',
          items: [
            { name: 'Big Mac Meal', price: 32, restaurant: "McDonald's" },
            { name: 'McFlurry Oreo', price: 14, restaurant: "McDonald's" },
          ],
          total: 46,
          confidence: 87
        }
      }]);
    }, 1500);
  };

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      // Simulate voice recognition
      setTimeout(() => {
        setIsListening(false);
        setMessage("I'm hungry, what should I eat?");
      }, 2000);
    }
  };

  return (
    <>
      {/* Floating Button with Proactive Indicator */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          {/* Proactive Message Bubble */}
          {showProactiveMessage && (
            <div className="absolute bottom-16 right-0 w-72 bg-white rounded-2xl shadow-2xl p-4 animate-float">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E31837] to-[#ff6b6b] flex items-center justify-center flex-shrink-0">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-800 font-medium">Hey {userName}! 👋</p>
                  <p className="text-xs text-gray-500 mt-1">Looks like it's lunch time. Need help ordering?</p>
                </div>
              </div>
              <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white transform rotate-45"></div>
            </div>
          )}

          {/* Main Button */}
          <button
            onClick={() => {
              setIsOpen(true);
              setShowProactiveMessage(false);
            }}
            className="relative w-14 h-14 bg-gradient-to-br from-[#E31837] to-[#ff6b6b] rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-105"
          >
            {showProactiveMessage && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse"></span>
            )}
            <Sparkles size={24} className="text-white" />
          </button>
        </div>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className={`fixed bottom-6 right-6 z-50 w-96 bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[600px]'}`}>
          {/* Header */}
          <div className="bg-gradient-to-r from-[#E31837] to-[#ff6b6b] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Snoonu AI</h3>
                <p className="text-white/80 text-xs flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Always here to help
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <ChevronUp size={18} className={`text-white transition-transform ${isMinimized ? 'rotate-180' : ''}`} />
              </button>
              <button 
                onClick={() => {
                  setIsOpen(false);
                  onClose?.();
                }}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X size={18} className="text-white" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <div className="h-[420px] overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] ${msg.type === 'user' ? 'order-2' : ''}`}>
                      <div className={`flex items-end gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          msg.type === 'user' ? 'bg-gray-200' : 'bg-gradient-to-br from-[#E31837] to-[#ff6b6b]'
                        }`}>
                          {msg.type === 'user' ? <User size={16} className="text-gray-600" /> : <Bot size={16} className="text-white" />}
                        </div>
                        <div className={`rounded-2xl px-4 py-3 ${
                          msg.type === 'user' 
                            ? 'bg-[#E31837] text-white rounded-br-md' 
                            : 'bg-white shadow-sm rounded-bl-md'
                        }`}>
                          <p className="text-sm">{msg.text}</p>
                          
                          {/* Suggestion Card */}
                          {msg.suggestion && (
                            <div className="mt-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-gray-700">{msg.suggestion.title}</span>
                                <span className="text-xs text-green-600 font-medium">{msg.suggestion.confidence}% match</span>
                              </div>
                              <div className="space-y-2">
                                {msg.suggestion.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-xs">
                                    <span className="text-gray-600">{item.name}</span>
                                    <span className="font-medium">{item.price} QR</span>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-2 pt-2 border-t border-gray-200 flex justify-between items-center">
                                <span className="text-sm font-bold text-gray-800">Total: {msg.suggestion.total} QR</span>
                                <button className="bg-[#E31837] text-white text-xs px-3 py-1.5 rounded-lg font-medium hover:bg-[#c41530] transition-colors">
                                  Add to Cart
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className={`text-[10px] text-gray-400 mt-1 ${msg.type === 'user' ? 'text-right mr-10' : 'ml-10'}`}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-end gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E31837] to-[#ff6b6b] flex items-center justify-center">
                      <Bot size={16} className="text-white" />
                    </div>
                    <div className="bg-white shadow-sm rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Voice Status Bar */}
              {(isListening || isSpeaking) && (
                <div className={`px-4 py-2 flex items-center justify-center gap-3 ${isListening ? 'bg-blue-50' : 'bg-green-50'}`}>
                  {isListening ? (
                    <>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div 
                            key={i} 
                            className="w-1 bg-blue-500 rounded-full voice-bar"
                            style={{ height: '8px' }}
                          ></div>
                        ))}
                      </div>
                      <span className="text-sm text-blue-600 font-medium">Listening...</span>
                    </>
                  ) : (
                    <>
                      <Volume2 size={18} className="text-green-600 animate-pulse" />
                      <span className="text-sm text-green-600 font-medium">Speaking...</span>
                    </>
                  )}
                </div>
              )}

              {/* Input Area */}
              <div className="p-4 bg-white border-t">
                <div className="flex items-center gap-2">
                  {/* Voice Button */}
                  <button
                    onClick={toggleListening}
                    className={`p-3 rounded-xl transition-all ${
                      isListening 
                        ? 'bg-blue-500 text-white animate-pulse' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>

                  {/* Text Input */}
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Ask me anything..."
                      className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E31837]/20 text-sm"
                    />
                  </div>

                  {/* Send Button */}
                  <button
                    onClick={handleSend}
                    disabled={!message.trim()}
                    className={`p-3 rounded-xl transition-all ${
                      message.trim() 
                        ? 'bg-[#E31837] text-white hover:bg-[#c41530]' 
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    <Send size={20} />
                  </button>

                  {/* Speaker Toggle */}
                  <button
                    onClick={() => setIsSpeaking(!isSpeaking)}
                    className={`p-3 rounded-xl transition-all ${
                      isSpeaking 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {isSpeaking ? <Volume2 size={20} /> : <VolumeX size={20} />}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
