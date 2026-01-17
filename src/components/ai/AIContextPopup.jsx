import { useState, useEffect } from 'react';
import { X, MessageCircle, Sparkles, Send } from 'lucide-react';
import sLogo from '../../assets/s_logo.png';
import './AIContextPopup.css';

const API_URL = 'http://localhost:3001/api';

export default function AIContextPopup({ 
  isVisible, 
  context, // { type: 'product' | 'brand' | 'restaurant', item: {...} }
  userName,
  userId,
  onClose,
  onOpenFullChat 
}) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setIsAnimating(true);
      setResponse('');
      setShowChat(false);
      // Generate contextual greeting
      generateGreeting();
    }
  }, [isVisible, context]);

  const generateGreeting = async () => {
    if (!context?.item || !userId) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/product-help`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          product: {
            name: context.item.name,
            category: context.type,
            price: context.item.price || 0
          }
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setResponse(data.message);
      } else {
        // Fallback greeting
        setResponse(getDefaultGreeting());
      }
    } catch (err) {
      setResponse(getDefaultGreeting());
    }
    setIsLoading(false);
  };

  const getDefaultGreeting = () => {
    const name = userName || 'there';
    const itemName = context?.item?.name || 'this';
    
    switch (context?.type) {
      case 'product':
        return `Hey ${name}! 👋 I see you're checking out ${itemName}. Need any help deciding? I can tell you about specs, reviews, or find similar options!`;
      case 'brand':
        return `Hey ${name}! 👋 Welcome to ${itemName}! I know their collection well. Looking for anything specific?`;
      case 'restaurant':
        return `Hey ${name}! 👋 ${itemName} is a great choice! Want me to recommend their best dishes or help with a group order?`;
      default:
        return `Hey ${name}! 👋 I'm here if you need any help!`;
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !userId) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          message: `Regarding ${context?.item?.name}: ${message}`
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        setResponse(data.message);
        setMessage('');
      }
    } catch (err) {
      console.error('Chat error:', err);
    }
    setIsLoading(false);
  };

  if (!isVisible) return null;

  return (
    <div className={`ai-context-popup ${isAnimating ? 'animate-in' : ''}`}>
      {/* AI Avatar that bounces in */}
      <div className="ai-context-avatar">
        <div className="ai-context-avatar-inner">
          <img src={sLogo} alt="AI" className="ai-context-s" />
          <span className="ai-context-badge">AI</span>
        </div>
        <div className="ai-context-rings">
          <div className="ai-ring ai-ring-1"></div>
          <div className="ai-ring ai-ring-2"></div>
        </div>
      </div>

      {/* Chat bubble */}
      <div className="ai-context-bubble">
        <button className="ai-context-close" onClick={onClose}>
          <X size={14} />
        </button>
        
        <div className="ai-context-content">
          {isLoading && !response ? (
            <div className="ai-context-loading">
              <div className="ai-typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          ) : (
            <p className="ai-context-message">{response}</p>
          )}
        </div>

        {/* Quick actions or chat input */}
        {showChat ? (
          <div className="ai-context-input-area">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={isLoading}
            />
            <button onClick={handleSendMessage} disabled={isLoading || !message.trim()}>
              <Send size={16} />
            </button>
          </div>
        ) : (
          <div className="ai-context-actions">
            <button className="ai-context-action primary" onClick={() => setShowChat(true)}>
              <MessageCircle size={14} />
              Ask a question
            </button>
            <button className="ai-context-action" onClick={onOpenFullChat}>
              <Sparkles size={14} />
              Full chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
