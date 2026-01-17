import { useState } from 'react';
import { Sparkles, X, Check, ChevronDown, ChevronUp, Users, Clock, Zap } from 'lucide-react';

export default function AISuggestionPanel({ isVisible = true, onClose, userName = 'Ahmed' }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('personal');

  const suggestions = {
    personal: {
      title: 'Your Usual Lunch',
      reason: 'Based on your order history, you typically order this on Tuesdays',
      confidence: 94,
      items: [
        { name: 'Chicken Biryani', price: 35, quantity: 1 },
        { name: 'Raita', price: 8, quantity: 1 },
        { name: 'Cold Drink', price: 6, quantity: 1 },
      ],
      savings: 5,
      deliveryTime: '25-35 min',
    },
    family: {
      title: 'Family Dinner (5 people)',
      reason: 'Same as last Friday - mild food for kids, vegetarian for Layla, kabab for Grandpa',
      confidence: 89,
      items: [
        { name: 'Chicken Nuggets (Kids)', price: 24, quantity: 2 },
        { name: 'Veggie Curry', price: 32, quantity: 1 },
        { name: 'Lamb Kabab', price: 45, quantity: 1 },
        { name: 'Chicken Biryani', price: 35, quantity: 1 },
        { name: 'Cold Drinks', price: 6, quantity: 5 },
      ],
      savings: 15,
      deliveryTime: '35-45 min',
    },
    team: {
      title: 'Team Lunch (8 people)',
      reason: '2 vegetarians, 1 gluten-free, 5 regular meals - within 200 QR budget',
      confidence: 91,
      items: [
        { name: 'Grilled Chicken Meal', price: 28, quantity: 5 },
        { name: 'Veggie Wrap', price: 22, quantity: 2 },
        { name: 'GF Salad Bowl', price: 26, quantity: 1 },
        { name: 'Drinks', price: 5, quantity: 8 },
      ],
      savings: 20,
      deliveryTime: '30-40 min',
    },
  };

  const currentSuggestion = suggestions[activeTab];
  const total = currentSuggestion.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (!isVisible) return null;

  return (
    <div className="fixed top-24 right-6 z-40 w-80">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">AI Suggestion</h3>
                <p className="text-white/70 text-xs">Personalized for you</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                {isExpanded ? <ChevronUp size={16} className="text-white" /> : <ChevronDown size={16} className="text-white" />}
              </button>
              <button 
                onClick={onClose}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X size={16} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {isExpanded && (
          <>
            {/* Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab('personal')}
                className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                  activeTab === 'personal' 
                    ? 'text-purple-600 border-b-2 border-purple-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                For You
              </button>
              <button
                onClick={() => setActiveTab('family')}
                className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                  activeTab === 'family' 
                    ? 'text-purple-600 border-b-2 border-purple-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Family
              </button>
              <button
                onClick={() => setActiveTab('team')}
                className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                  activeTab === 'team' 
                    ? 'text-purple-600 border-b-2 border-purple-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Team
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              {/* Title & Confidence */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{currentSuggestion.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock size={12} className="text-gray-400" />
                    <span className="text-xs text-gray-500">{currentSuggestion.deliveryTime}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full">
                  <Sparkles size={12} className="text-green-600" />
                  <span className="text-xs font-medium text-green-700">{currentSuggestion.confidence}%</span>
                </div>
              </div>

              {/* Reason */}
              <div className="bg-purple-50 rounded-lg p-2.5 mb-3">
                <p className="text-xs text-purple-700">
                  <span className="font-medium">Why this?</span> {currentSuggestion.reason}
                </p>
              </div>

              {/* Items */}
              <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                {currentSuggestion.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <span className="text-gray-700">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-medium text-gray-900">{item.price * item.quantity} QR</span>
                  </div>
                ))}
              </div>

              {/* Savings */}
              {currentSuggestion.savings > 0 && (
                <div className="flex items-center gap-2 bg-green-50 rounded-lg p-2 mb-3">
                  <Check size={14} className="text-green-600" />
                  <span className="text-xs text-green-700">
                    Save <span className="font-bold">{currentSuggestion.savings} QR</span> with this bundle
                  </span>
                </div>
              )}

              {/* Total & Action */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <span className="text-xs text-gray-500">Total</span>
                  <p className="text-lg font-bold text-gray-900">{total} QR</p>
                </div>
                <button className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
                  <Check size={16} />
                  Order Now
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
