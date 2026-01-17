import { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, X, ShoppingCart, Sparkles } from 'lucide-react';
import './SnoonuGenie.css';

export default function SnoonuGenie({ userName = 'Ahmed' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: `Hey ${userName}! 👋 I'm your Snoonu AI. I know your preferences and can predict what you want.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    {
      id: 2,
      type: 'bot',
      text: `It's 2:30 PM and 38°C outside — perfect time for a light lunch. Want something refreshing?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestion: {
        items: [
          { name: 'Greek Salad', price: 28 },
          { name: 'Fresh Lemonade', price: 12 },
        ],
        total: 40,
        confidence: 94,
      }
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    
    setMessage('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: "Perfect! Here's your personalized order:",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestion: {
          items: [
            { name: 'Big Mac Meal', price: 32 },
            { name: 'McFlurry Oreo', price: 14 },
          ],
          total: 46,
          confidence: 91,
        }
      }]);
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
      {/* SVG Filters for Gooey Effect */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
          </filter>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E31837" />
            <stop offset="50%" stopColor="#ff4757" />
            <stop offset="100%" stopColor="#ff6b81" />
          </linearGradient>
        </defs>
      </svg>

      {/* The Genie Orb */}
      <div 
        className={`genie-container ${isOpen ? 'is-open' : ''} ${isHovered ? 'is-hovered' : ''} ${isListening ? 'is-listening' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {!isOpen && (
          <button className="genie-orb" onClick={() => setIsOpen(true)}>
            {/* Animated Background Blobs */}
            <div className="genie-blob-container">
              <div className="genie-blob blob-1"></div>
              <div className="genie-blob blob-2"></div>
              <div className="genie-blob blob-3"></div>
              <div className="genie-blob blob-4"></div>
            </div>
            
            {/* Core Orb */}
            <div className="genie-core">
              <div className="genie-core-inner">
                <span className="genie-logo">S</span>
              </div>
              <div className="genie-ring ring-1"></div>
              <div className="genie-ring ring-2"></div>
              <div className="genie-ring ring-3"></div>
            </div>

            {/* Particles */}
            <div className="genie-particles">
              {[...Array(12)].map((_, i) => (
                <div key={i} className={`particle particle-${i + 1}`}></div>
              ))}
            </div>

            {/* Glow Effect */}
            <div className="genie-glow"></div>
          </button>
        )}

        {/* Tooltip */}
        {!isOpen && isHovered && (
          <div className="genie-tooltip">
            <Sparkles size={14} />
            <span>Ask Snoonu AI</span>
          </div>
        )}
      </div>

      {/* Chat Panel */}
      <div className={`genie-panel ${isOpen ? 'is-open' : ''}`}>
        <div className="genie-panel-backdrop" onClick={() => setIsOpen(false)}></div>
        
        <div className="genie-panel-content">
          {/* Header */}
          <div className="genie-panel-header">
            <div className="genie-panel-header-bg"></div>
            <div className="genie-panel-header-content">
              <div className="genie-panel-avatar">
                <div className="genie-panel-avatar-blob"></div>
                <span>S</span>
              </div>
              <div className="genie-panel-title">
                <h2>Snoonu AI</h2>
                <p><span className="status-dot"></span>Always learning, always ready</p>
              </div>
              <button className="genie-panel-close" onClick={() => setIsOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            {/* Quick Actions */}
            <div className="genie-quick-actions">
              {['🍽️ Order Lunch', '👨‍👩‍👧‍👦 Family Dinner', '🛒 Groceries', '☕ Coffee'].map((action, i) => (
                <button key={i} className="genie-quick-btn">{action}</button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="genie-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`genie-message ${msg.type}`}>
                {msg.type === 'bot' && (
                  <div className="genie-message-avatar">S</div>
                )}
                <div className="genie-message-content">
                  <p>{msg.text}</p>
                  
                  {msg.suggestion && (
                    <div className="genie-suggestion">
                      <div className="genie-suggestion-header">
                        <span className="genie-suggestion-title">Suggested Order</span>
                        <span className="genie-suggestion-match">{msg.suggestion.confidence}% match</span>
                      </div>
                      <div className="genie-suggestion-items">
                        {msg.suggestion.items.map((item, idx) => (
                          <div key={idx} className="genie-suggestion-item">
                            <span>{item.name}</span>
                            <span>{item.price} QR</span>
                          </div>
                        ))}
                      </div>
                      <div className="genie-suggestion-footer">
                        <div className="genie-suggestion-total">
                          <span>Total</span>
                          <strong>{msg.suggestion.total} QR</strong>
                        </div>
                        <button className="genie-add-btn">
                          <ShoppingCart size={16} />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <span className="genie-message-time">{msg.time}</span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="genie-message bot">
                <div className="genie-message-avatar">S</div>
                <div className="genie-message-content">
                  <div className="genie-typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Voice Indicator */}
          {isListening && (
            <div className="genie-voice-indicator">
              <div className="genie-voice-waves">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="genie-voice-bar"></div>
                ))}
              </div>
              <span>Listening...</span>
            </div>
          )}

          {/* Input */}
          <div className="genie-input-area">
            <button 
              className={`genie-voice-btn ${isListening ? 'active' : ''}`}
              onClick={toggleListening}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything..."
            />
            <button 
              className={`genie-send-btn ${message.trim() ? 'active' : ''}`}
              onClick={handleSend}
              disabled={!message.trim()}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
