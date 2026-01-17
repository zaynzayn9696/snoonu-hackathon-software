import { useState, useEffect } from 'react';
import { Sparkles, Mic, X, ChevronUp, Volume2 } from 'lucide-react';

export default function AIFloatingBar({ userName = 'Ahmed', onOpenChat }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [currentTip, setCurrentTip] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const tips = [
    `Hey ${userName}! 👋 I can help you order faster`,
    "Try saying: 'Order my usual lunch'",
    "I remember your family's preferences",
    "Ask me about today's deals!",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [tips.length]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
      <div className="max-w-4xl mx-auto px-4 pb-4 pointer-events-auto">
        <div className={`bg-gradient-to-r from-[#E31837] to-[#ff6b6b] rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${isExpanded ? '' : 'rounded-full'}`}>
          {isExpanded ? (
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                    <Sparkles size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">Snoonu AI Assistant</h3>
                    <p className="text-white/80 text-sm animate-pulse">{tips[currentTip]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={onOpenChat}
                    className="bg-white text-[#E31837] px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors"
                  >
                    Chat with AI
                  </button>
                  <button 
                    onClick={onOpenChat}
                    className="bg-white/20 hover:bg-white/30 p-2.5 rounded-xl transition-colors"
                  >
                    <Mic size={20} className="text-white" />
                  </button>
                  <button 
                    onClick={() => setIsExpanded(false)}
                    className="bg-white/20 hover:bg-white/30 p-2.5 rounded-xl transition-colors"
                  >
                    <ChevronUp size={20} className="text-white" />
                  </button>
                </div>
              </div>
              
              {/* Quick Actions */}
              <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide">
                {['🍔 Order lunch', '🛒 Weekly groceries', '👨‍👩‍👧‍👦 Family dinner', '💼 Team order'].map((action, idx) => (
                  <button
                    key={idx}
                    onClick={onOpenChat}
                    className="bg-white/20 hover:bg-white/30 text-white text-sm px-3 py-1.5 rounded-full whitespace-nowrap transition-colors"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsExpanded(true)}
              className="w-full p-3 flex items-center justify-center gap-2"
            >
              <Sparkles size={20} className="text-white" />
              <span className="text-white font-medium text-sm">Snoonu AI is ready to help</span>
              <ChevronUp size={18} className="text-white rotate-180" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
