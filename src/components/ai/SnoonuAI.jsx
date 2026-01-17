import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, X, Sparkles, Mic, Maximize2, Minimize2, ShoppingCart, Users, Home, Coffee, Utensils, Check, Clock, Heart, Brain, ChevronLeft, ChevronRight, MessageCircle, Trash2, Plus, History, Volume2, Zap, MapPin, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import sLogo from '../../assets/s_logo.png';
import VoiceInterface from './VoiceInterface';
import './SnoonuAI.css';

// Thinking phrases that cycle during loading
const THINKING_PHRASES = [
  'Thinking...',
  'Recalling your preferences...',
  'Considering context...',
  'Putting this together...',
  'Almost there...'
];

// Intent detection - only show CTAs when user wants to order
const ORDER_INTENT_PATTERNS = [
  /\border\b/i, /\bget me\b/i, /\bbuy\b/i, /\bpurchase\b/i,
  /\bi('m| am) hungry/i, /\border for me\b/i, /\bplace.*(order|request)/i,
  /\badd to cart\b/i, /\bi('ll| will) take\b/i, /\bwant to order\b/i,
  /\bconfirm\b/i, /\bcheckout\b/i, /\byes.*order/i, /\bjust.*buy/i,
  /\bget.*this/i, /\btake.*this/i, /\bwant.*this/i
];

const API_URL = 'http://localhost:3001/api';

// Quick action buttons for common requests
const QUICK_ACTIONS = [
  { id: 'lunch', label: '🍽️ My Usual Lunch', message: "I'd like to order my usual lunch" },
  { id: 'family', label: '👨‍👩‍👧‍👦 Family Dinner', message: "Order dinner for my family tonight" },
  { id: 'team', label: '👥 Team Lunch', message: "I need to order lunch for my team" },
  { id: 'quick', label: '⚡ Something Quick', message: "I need something quick, I'm in a hurry" },
  { id: 'healthy', label: '🥗 Healthy Option', message: "Suggest something healthy for me" },
];

// Parse AI response for order suggestions
function parseOrderSuggestions(text) {
  const suggestions = [];
  // Match patterns like "Item Name - 45 QR" or "Item Name (45 QR)"
  const pricePattern = /([\w\s]+?)\s*[-–]\s*(\d+)\s*QR|([\w\s]+?)\s*\((\d+)\s*QR\)/gi;
  let match;
  while ((match = pricePattern.exec(text)) !== null) {
    const name = (match[1] || match[3])?.trim();
    const price = parseInt(match[2] || match[4]);
    if (name && price && name.length > 2 && name.length < 50) {
      suggestions.push({ name, price });
    }
  }
  return suggestions;
}

export default function SnoonuAI({ user, relationship, currentContext, onAddToCart, onRemoveFromCart, onClearCart, onUpdateQuantity }) {
  const { updateRelationship } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [proactiveSuggestion, setProactiveSuggestion] = useState(null);
  const [morphState, setMorphState] = useState(0);
  const [productHint, setProductHint] = useState(null);
  const [sessionStart] = useState(Date.now());
  const [hasSuggestedThisSession, setHasSuggestedThisSession] = useState(false);
  const [thinkingPhrase, setThinkingPhrase] = useState(0);
  const [hasOrderIntent, setHasOrderIntent] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMemoryPanel, setShowMemoryPanel] = useState(false);
  const [familyData, setFamilyData] = useState([]);
  const [teamData, setTeamData] = useState([]);
  const [hasProactiveNotification, setHasProactiveNotification] = useState(false);
  const [proactiveMessage, setProactiveMessage] = useState(null);
  const [contextGreeting, setContextGreeting] = useState(null);
  const [showContextGreeting, setShowContextGreeting] = useState(false);
  const [lastContextId, setLastContextId] = useState(null);
  const [userMemories, setUserMemories] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showVoiceInterface, setShowVoiceInterface] = useState(false);
  const [lastAIResponse, setLastAIResponse] = useState('');
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [weatherData, setWeatherData] = useState({ temp: 38, condition: 'sunny' });
  const [showProactivePopup, setShowProactivePopup] = useState(false);
  const [proactivePopupData, setProactivePopupData] = useState(null);
  const messagesEndRef = useRef(null);
  const lastProductRef = useRef(null);
  const proactiveTimerRef = useRef(null);

  // Default memories for first-time users
  const DEFAULT_MEMORIES = [
    { id: 1, type: 'preference', text: 'Prefers spicy food', editable: true },
    { id: 2, type: 'order', text: 'Usually orders Sushi Platter for lunch', editable: true },
    { id: 3, type: 'time', text: 'Orders lunch around 12:30 PM', editable: true },
    { id: 4, type: 'team', text: 'Has 3 team members for group orders', editable: true },
  ];

  // Fetch user memories from backend + localStorage (for persistence)
  // PRIORITY: localStorage incident memories > backend memories > defaults
  useEffect(() => {
    if (user?.id) {
      // First load from localStorage - these contain CRITICAL incident memories from simulation
      const localMemoriesRaw = localStorage.getItem('snoonu_user_memories');
      const localMemories = localMemoriesRaw ? JSON.parse(localMemoriesRaw) : [];
      
      // Filter to find incident memories (the ones judges need to see!)
      const incidentMemories = localMemories.filter(m => 
        m.type === 'incident' || m.type === 'issue' || m.type === 'patience' || 
        m.text?.includes('🚨') || m.text?.includes('⚠️') || m.text?.includes('frustrated')
      );
      
      console.log('📝 Loading memories - localStorage has:', localMemories.length, 'total,', incidentMemories.length, 'incident memories');
      
      fetch(`${API_URL}/users/${user.id}/memories`)
        .then(res => res.ok ? res.json() : { memories: [] })
        .then(data => {
          const backendMemories = data.memories || [];
          
          // Start with default memories
          const finalMemories = [...DEFAULT_MEMORIES];
          
          // Add backend memories (avoid duplicates)
          backendMemories.forEach(bm => {
            if (!finalMemories.some(m => m.text === bm.text)) {
              finalMemories.push(bm);
            }
          });
          
          // ALWAYS add localStorage incident memories (these are critical for demo!)
          localMemories.forEach(lm => {
            if (!finalMemories.some(m => m.text === lm.text)) {
              finalMemories.push(lm);
            }
          });
          
          console.log('📝 Final memories count:', finalMemories.length);
          setUserMemories(finalMemories);
        })
        .catch(() => {
          // Fallback: Use defaults + localStorage (localStorage is PRIORITY)
          const finalMemories = [...DEFAULT_MEMORIES];
          localMemories.forEach(lm => {
            if (!finalMemories.some(m => m.text === lm.text)) {
              finalMemories.push(lm);
            }
          });
          console.log('📝 Fallback memories count:', finalMemories.length);
          setUserMemories(finalMemories);
        });
    }
  }, [user?.id]);

  // Delete a memory
  const deleteMemory = (memoryId) => {
    setUserMemories(prev => prev.filter(m => m.id !== memoryId));
    // Also call backend to delete
    fetch(`${API_URL}/users/${user.id}/memories/${memoryId}`, { method: 'DELETE' }).catch(() => {});
  };

  // Generate contextual greeting when context changes
  useEffect(() => {
    if (!currentContext || !user) return;
    
    const contextId = `${currentContext.type}-${currentContext.data?.id}`;
    if (contextId === lastContextId) return;
    
    setLastContextId(contextId);
    const firstName = user.name?.split(' ')[0] || 'there';
    
    let greeting = '';
    let emoji = '';
    
    if (currentContext.type === 'product') {
      const product = currentContext.data;
      emoji = '✨';
      const greetings = [
        `Hey ${firstName}! Checking out the ${product.name}? Great choice! I can tell you about specs, alternatives, or help you find the best deal.`,
        `${firstName}! This ${product.name} is getting popular. Want me to compare prices or find similar items?`,
        `Nice pick, ${firstName}! Need help deciding? I know everything about this product.`
      ];
      greeting = greetings[Math.floor(Math.random() * greetings.length)];
    } else if (currentContext.type === 'brand') {
      const brand = currentContext.data;
      emoji = '🏪';
      const greetings = [
        `Welcome to ${brand.name}, ${firstName}! I can help you find their best sellers or current deals.`,
        `${firstName}! ${brand.name} has some great stuff. Want me to show you what's trending?`,
        `Hey ${firstName}! Looking at ${brand.name}? I can guide you to their top products!`
      ];
      greeting = greetings[Math.floor(Math.random() * greetings.length)];
    } else if (currentContext.type === 'restaurant') {
      const restaurant = currentContext.data;
      emoji = '🍽️';
      const greetings = [
        `${firstName}! ${restaurant.name} has amazing food. Want me to suggest based on what you usually like?`,
        `Hungry, ${firstName}? I know ${restaurant.name}'s menu well. Let me help you order!`,
        `Great choice, ${firstName}! ${restaurant.name} is rated ${restaurant.rating}⭐. Need recommendations?`
      ];
      greeting = greetings[Math.floor(Math.random() * greetings.length)];
    }
    
    if (greeting) {
      setContextGreeting({ text: greeting, emoji, type: currentContext.type });
      setShowContextGreeting(true);
      
      // Auto-hide after 8 seconds
      setTimeout(() => setShowContextGreeting(false), 8000);
    }
  }, [currentContext, user, lastContextId]);

  // Fetch family and team data
  useEffect(() => {
    if (user?.id) {
      fetch(`${API_URL}/users/${user.id}/context`)
        .then(res => res.json())
        .then(data => {
          if (data.family) setFamilyData(data.family);
          if (data.team) setTeamData(data.team);
        })
        .catch(err => console.error('Failed to load context:', err));
    }
  }, [user?.id]);

  // Check if message has order intent
  const detectOrderIntent = useCallback((text) => {
    return ORDER_INTENT_PATTERNS.some(pattern => pattern.test(text));
  }, []);

  // Load chat history sessions on mount - START FRESH each session, save old to history
  useEffect(() => {
    if (user?.id) {
      // Load existing history sessions
      let existingHistory = [];
      const savedHistory = localStorage.getItem(`snoonu_chat_history_${user.id}`);
      if (savedHistory) {
        try {
          existingHistory = JSON.parse(savedHistory) || [];
        } catch (e) {
          console.error('Failed to load chat history:', e);
        }
      }
      
      // Check if there's a previous conversation to save to history
      const currentConvo = localStorage.getItem(`snoonu_current_chat_${user.id}`);
      if (currentConvo) {
        try {
          const parsed = JSON.parse(currentConvo);
          if (parsed && parsed.length > 0) {
            // Save previous conversation to history
            const firstUserMsg = parsed.find(m => m.role === 'user');
            const previewText = firstUserMsg?.content || parsed[0]?.content || 'Previous conversation';
            
            const previousSession = {
              id: Date.now(),
              date: new Date().toLocaleDateString(),
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              preview: previewText.substring(0, 50) + (previewText.length > 50 ? '...' : ''),
              messages: parsed,
              messageCount: parsed.length
            };
            
            // Add to existing history
            existingHistory = [previousSession, ...existingHistory].slice(0, 10);
            localStorage.setItem(`snoonu_chat_history_${user.id}`, JSON.stringify(existingHistory));
            console.log('📚 Saved previous conversation to history:', previewText.substring(0, 30));
          }
        } catch (e) {
          console.error('Failed to save previous conversation:', e);
        }
        
        // Clear current conversation - START FRESH
        localStorage.removeItem(`snoonu_current_chat_${user.id}`);
      }
      
      // Set the history state
      setChatHistory(existingHistory);
      
      // Always start with empty messages (fresh chat)
      setMessages([]);
      setHasOrderIntent(false);
      console.log('🆕 Starting fresh conversation. History count:', existingHistory.length);
    }
  }, [user?.id]);
  
  // AUTO-SAVE: Save current conversation to localStorage whenever messages change
  useEffect(() => {
    if (user?.id && messages.length > 0) {
      localStorage.setItem(`snoonu_current_chat_${user.id}`, JSON.stringify(messages));
      console.log('💾 Auto-saved conversation:', messages.length, 'messages');
    }
  }, [messages, user?.id]);

  // Save current chat to history when switching or closing
  const saveCurrentChatToHistory = useCallback(() => {
    if (messages.length > 0) {
      // Find first user message for preview (skip system/proactive messages)
      const firstUserMsg = messages.find(m => m.role === 'user');
      const previewText = firstUserMsg?.content || messages[0]?.content || 'New conversation';
      
      const newSession = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        preview: previewText.substring(0, 50) + (previewText.length > 50 ? '...' : ''),
        messages: messages,
        messageCount: messages.length
      };
      setChatHistory(prev => {
        // Don't save duplicate sessions
        const isDuplicate = prev.some(s => 
          s.messageCount === messages.length && 
          s.preview === newSession.preview
        );
        if (isDuplicate) return prev;
        
        const updated = [newSession, ...prev].slice(0, 10); // Keep last 10 sessions
        localStorage.setItem(`snoonu_chat_history_${user.id}`, JSON.stringify(updated));
        return updated;
      });
    }
  }, [messages, user?.id]);

  // Start new chat
  const startNewChat = () => {
    saveCurrentChatToHistory();
    setMessages([]);
    setHasOrderIntent(false);
    setShowHistory(false);
    // Clear current conversation from localStorage
    if (user?.id) {
      localStorage.removeItem(`snoonu_current_chat_${user.id}`);
    }
  };

  // Load a previous chat session
  const loadChatSession = (session) => {
    saveCurrentChatToHistory();
    setMessages(session.messages);
    setShowHistory(false);
  };

  // Cycle thinking phrases during loading
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setThinkingPhrase(prev => (prev + 1) % THINKING_PHRASES.length);
    }, 700);
    return () => clearInterval(interval);
  }, [isLoading]);

  // Auto-animate the orb continuously
  useEffect(() => {
    if (isOpen) return;
    const interval = setInterval(() => {
      setMorphState(prev => (prev + 1) % 3);
    }, 2000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Proactive suggestions - fetch in background but NO notification badge
  useEffect(() => {
    if (!user?.id || hasSuggestedThisSession) return;
    
    const checkForSuggestions = async () => {
      try {
        const res = await fetch(`${API_URL}/ai/suggest/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          // Store suggestion but don't show any badge
          setProactiveSuggestion(data);
          setHasSuggestedThisSession(true);
        }
      } catch (err) {
        console.error('Proactive suggestion check failed:', err);
      }
    };

    const timeout = setTimeout(checkForSuggestions, 5000);
    return () => clearTimeout(timeout);
  }, [user?.id, hasSuggestedThisSession]);

  // Clear stale notifications only if they're old (more than 5 minutes)
  useEffect(() => {
    const notifications = localStorage.getItem('snoonu_order_notifications');
    if (notifications) {
      try {
        const parsed = JSON.parse(notifications);
        if (parsed && parsed.length > 0) {
          const latestTimestamp = parsed[parsed.length - 1]?.timestamp || 0;
          const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
          if (latestTimestamp < fiveMinutesAgo) {
            // Only clear if notifications are stale
            localStorage.removeItem('snoonu_order_notifications');
            localStorage.removeItem('snoonu_order_action');
          }
        }
      } catch (e) {
        // Invalid JSON, clear it
        localStorage.removeItem('snoonu_order_notifications');
      }
    }
  }, []);

  // Track which notifications we've already saved to memory
  const savedNotificationIds = useRef(new Set());

  // Listen for order notifications from Live Simulation (via localStorage)
  useEffect(() => {
    const checkForOrderNotifications = () => {
      const notifications = localStorage.getItem('snoonu_order_notifications');
      if (notifications) {
        try {
          const parsed = JSON.parse(notifications);
          if (parsed && parsed.length > 0) {
            const latestNotif = parsed[parsed.length - 1];
            setProactivePopupData(latestNotif);
            setHasProactiveNotification(true);
            
            // Save notification to memory if not already saved
            const notifId = latestNotif.timestamp || latestNotif.orderId || Date.now();
            if (!savedNotificationIds.current.has(notifId)) {
              savedNotificationIds.current.add(notifId);
              
              // Create memory entry for this notification (NO timestamp in text!)
              const memoryEntry = {
                id: Date.now(),
                type: latestNotif.type === 'delay' ? 'order' : 'order',
                text: latestNotif.message || latestNotif.title || 'Order update received',
                editable: true,
                timestamp: latestNotif.timestamp || Date.now()
              };
              
              setUserMemories(prev => {
                // Avoid duplicates
                if (prev.some(m => m.text === memoryEntry.text)) return prev;
                return [...prev, memoryEntry];
              });
            }
          }
        } catch (e) {
          console.error('Failed to parse notifications:', e);
        }
      }
      // DON'T clear notifications here - let them persist until user clicks
      // The delay notification system manages its own state
    };

    // Check immediately and then every 2 seconds
    checkForOrderNotifications();
    const interval = setInterval(checkForOrderNotifications, 2000);
    
    // Also listen for storage events (cross-tab communication)
    const handleStorageChange = (e) => {
      if (e.key === 'snoonu_order_notifications') {
        checkForOrderNotifications();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════════
  // LISTEN FOR DELAY NOTIFICATIONS FROM LIVE SIMULATION
  // This creates the real-time connection between simulation and customer AI
  // WITH THINKING DELAY - makes it look like AI is detecting the issue
  // ═══════════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    const checkForDelayNotifications = async () => {
      const notification = localStorage.getItem('snoonu_delay_notification');
      if (!notification) return;
      
      try {
        const parsed = JSON.parse(notification);
        const timeSince = Date.now() - parsed.timestamp;
        
        // Only process recent notifications (within 30 seconds)
        if (timeSince > 30000) {
          localStorage.removeItem('snoonu_delay_notification');
          return;
        }
        
        // Clear immediately to prevent duplicate processing
        localStorage.removeItem('snoonu_delay_notification');
        
        // SHOW THINKING ANIMATION - AI is "detecting" the issue
        setIsLoading(true);
        setThinkingPhrase(0);
        
        // Wait 1.5-2 seconds to simulate "detecting issue"
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 500));
        
        setIsLoading(false);
        
        // Create the order alert message for the customer - SUPPORTIVE, not promoting cancel
        const alertMessage = {
          role: 'assistant',
          content: `Quick heads up! 🚨 Your order **${parsed.orderId}** from **${parsed.restaurant}** is delayed ~${parsed.delayMinutes} min. New ETA: ${parsed.newETA || (parsed.delayMinutes + 20)} min.\n\nI'm on it! 💪 How can I help you out? I got you! Say the word and I'll do my best! 😊`,
          isOrderAlert: true,
          timestamp: Date.now(),
          orderData: {
            orderId: parsed.orderId,
            restaurant: parsed.restaurant,
            incidentType: parsed.incidentType,
            delayMinutes: parsed.delayMinutes,
            newETA: parsed.newETA
          }
        };
        
        // Add to messages (for chat history)
        setMessages(prev => [...prev, alertMessage]);
        
        // STORE ACTIVE ORDER ISSUE for voice interface to access
        // This persists until issue is resolved (unlike the notification which is cleared)
        localStorage.setItem('snoonu_active_order_issue', JSON.stringify({
          orderId: parsed.orderId,
          restaurant: parsed.restaurant,
          incidentType: parsed.incidentType,
          delayMinutes: parsed.delayMinutes,
          newETA: parsed.newETA,
          timestamp: Date.now()
        }));
        
        // SHOW POPUP NOTIFICATION (not just inside chat)
        setProactivePopupData({
          title: '🚨 Order Update',
          message: `Your order from ${parsed.restaurant} is delayed ~${parsed.delayMinutes} min. New ETA: ${parsed.newETA || (parsed.delayMinutes + 20)} min.`,
          orderId: parsed.orderId,
          restaurant: parsed.restaurant,
          type: 'delay_alert'
        });
        setShowProactivePopup(true);
        
        // Flash notification on AI button
        setHasProactiveNotification(true);
        
      } catch (e) {
        console.log('Error parsing delay notification:', e);
      }
    };
    
    // Check frequently for delay notifications
    const interval = setInterval(checkForDelayNotifications, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════════
  // LISTEN FOR RESOLUTION MESSAGES FROM SIMULATION
  // When AI solves the problem, send follow-up message to user WITH THINKING DELAY
  // ═══════════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    const checkForResolution = async () => {
      const resolution = localStorage.getItem('snoonu_resolution_notification');
      if (!resolution) return;
      
      try {
        const parsed = JSON.parse(resolution);
        const timeSince = Date.now() - parsed.timestamp;
        
        // Only process recent resolutions (within 30 seconds)
        if (timeSince > 30000) {
          localStorage.removeItem('snoonu_resolution_notification');
          return;
        }
        
        // Clear immediately to prevent duplicate processing
        localStorage.removeItem('snoonu_resolution_notification');
        
        // Create the follow-up message based on resolution type
        let followUpContent = '';
        
        if (parsed.type === 'priority_assigned') {
          followUpContent = `🎉 **Great news ${user?.name || 'friend'}!** I fixed it!\n\n✅ Found you the FASTEST courier: **${parsed.courierName}** (${parsed.vehicleType})\n✅ Your order ${parsed.orderId} is now **TOP PRIORITY**\n✅ New ETA: **${parsed.newETA} minutes** (${parsed.etaSaved} min faster! 🚀)\n\nThey're already on their way! You can track them live on the map 📍\n\nSorry again for the trouble — enjoy your meal! 😊🍔`;
        } else if (parsed.type === 'courier_reassigned') {
          followUpContent = `✅ **Update on ${parsed.orderId}!**\n\nI've reassigned your order to a new courier: **${parsed.courierName}**\n\nThey're closer and faster — your food is on its way! 🏃‍♂️💨`;
        } else if (parsed.type === 'order_cancelled') {
          followUpContent = `✅ **${parsed.orderId} Cancelled Successfully!**\n\nYour refund is being processed now. The courier has been freed up to help other customers faster!\n\nHope to see you again soon! 💙`;
        }
        
        if (followUpContent) {
          // SHOW THINKING ANIMATION before follow-up (makes it look like AI is processing)
          // WAIT 5 SECONDS so judges can see simulation working on solution first!
          setIsLoading(true);
          setThinkingPhrase(0);
          
          // Wait 5-6 seconds - gives judges time to see simulation finding solution
          await new Promise(resolve => setTimeout(resolve, 5000 + Math.random() * 1000));
          
          setIsLoading(false);
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: followUpContent,
            isResolution: true,
            timestamp: Date.now()
          }]);
        }
        
      } catch (e) {
        console.log('Error parsing resolution:', e);
      }
    };
    
    // Check frequently for resolution notifications
    const interval = setInterval(checkForResolution, 1000);
    
    return () => clearInterval(interval);
  }, [user?.name]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // LISTEN FOR VOICE RESOLUTION MESSAGES
  // When voice AI resolves an issue, show the message in chat too
  // ═══════════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    const checkForVoiceResolution = () => {
      const voiceRes = localStorage.getItem('snoonu_voice_resolution');
      if (!voiceRes) return;
      
      try {
        const parsed = JSON.parse(voiceRes);
        const timeSince = Date.now() - parsed.timestamp;
        
        // Only process recent (within 30 seconds)
        if (timeSince > 30000) {
          localStorage.removeItem('snoonu_voice_resolution');
          return;
        }
        
        // Clear immediately to prevent duplicate processing
        localStorage.removeItem('snoonu_voice_resolution');
        
        // Add the message to chat
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: parsed.message,
          isResolution: true,
          timestamp: Date.now()
        }]);
        
        // Close the popup if it's showing
        setShowProactivePopup(false);
        
      } catch (e) {
        console.log('Error parsing voice resolution:', e);
      }
    };
    
    const interval = setInterval(checkForVoiceResolution, 500);
    return () => clearInterval(interval);
  }, []);

  // Product Intelligence - React to what user is viewing (now uses currentContext)
  useEffect(() => {
    const viewingProduct = currentContext?.type === 'product' ? currentContext.data : null;
    
    if (!viewingProduct || !user?.id) {
      setProductHint(null);
      return;
    }

    // Don't show hint for the same product twice
    if (lastProductRef.current?.id === viewingProduct.id) return;
    lastProductRef.current = viewingProduct;

    // Fetch product-specific help after a brief delay (don't interrupt browsing)
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`${API_URL}/ai/product-help`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            product: {
              name: viewingProduct.name,
              category: viewingProduct.category || 'General',
              price: viewingProduct.price
            }
          })
        });
        
        if (res.ok) {
          const data = await res.json();
          setProductHint({
            message: data.message,
            product: viewingProduct
          });
        }
      } catch (err) {
        console.error('Product help failed:', err);
      }
    }, 2000); // Wait 2 seconds before offering help

    return () => clearTimeout(timeout);
  }, [currentContext, user?.id]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchProactiveSuggestion = async () => {
    try {
      const res = await fetch(`${API_URL}/ai/suggest/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setProactiveSuggestion(data);
      }
    } catch (err) {
      console.error('Failed to fetch suggestion:', err);
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim() || !user?.id) return;
    
    // Check for order intent
    const intentDetected = detectOrderIntent(text);
    if (intentDetected) {
      setHasOrderIntent(true);
    }
    
    // Check if user is responding to an order alert (cancel, frustrated, or wait)
    const lowerText = text.toLowerCase();
    const isCancelRequest = lowerText.includes('cancel') || lowerText.includes('don\'t want') || lowerText.includes('refund');
    const isFrustrated = lowerText.includes('frustrat') || lowerText.includes('angry') || lowerText.includes('unacceptable') || 
                         lowerText.includes('ridiculous') || lowerText.includes('terrible') || lowerText.includes('worst') ||
                         lowerText.includes('hurry') || lowerText.includes('urgent') || lowerText.includes('asap') ||
                         lowerText.includes('priority') || lowerText.includes('faster') ||
                         lowerText.includes('leave') || lowerText.includes('not acceptable') || lowerText.includes('fix it') ||
                         lowerText.includes('unbelievable') || lowerText.includes('disappointed') || lowerText.includes('upset');
    const isWaitRequest = lowerText.includes('wait') || lowerText.includes('keep') || lowerText.includes('ok') || lowerText.includes('fine') || lowerText.includes('yes');
    
    // Find if there's a recent order alert in messages
    const recentOrderAlert = messages.slice(-5).find(m => m.isOrderAlert && m.orderData);
    
    // Handle order-related responses and save to memory
    if (recentOrderAlert && (isCancelRequest || isFrustrated || isWaitRequest)) {
      const orderData = recentOrderAlert.orderData;
      const incidentInfo = orderData.incidentType || 'delivery delay';
      const delayMins = orderData.delayMinutes || 'unknown';
      
      // Create detailed memory of the interaction with restaurant info
      const memoryText = isCancelRequest 
        ? `⚠️ Order ${orderData.orderId} from ${orderData.restaurant} cancelled: ${incidentInfo} caused ${delayMins} min delay.`
        : isFrustrated
        ? `🚨 Order ${orderData.orderId} from ${orderData.restaurant}: Customer frustrated about ${incidentInfo} — AI escalated to PRIORITY and assigned fastest courier.`
        : `✓ Order ${orderData.orderId} from ${orderData.restaurant}: User accepted ${delayMins} min delay due to ${incidentInfo}. Gave 5 QR credit.`;
      
      // Save interaction to memory with issue details
      const interactionMemory = {
        id: Date.now(),
        type: isCancelRequest ? 'issue' : isFrustrated ? 'incident' : 'patience',
        text: memoryText,
        editable: true,
        timestamp: Date.now()
      };
      
      // SAVE TO LOCALSTORAGE FIRST (CRITICAL for persistence - judges need to see this!)
      const existingMemories = JSON.parse(localStorage.getItem('snoonu_user_memories') || '[]');
      if (!existingMemories.some(m => m.text === interactionMemory.text)) {
        existingMemories.push(interactionMemory);
        localStorage.setItem('snoonu_user_memories', JSON.stringify(existingMemories));
        console.log('📝 MEMORY SAVED to localStorage:', interactionMemory.text);
      }
      
      // Then update React state
      setUserMemories(prev => {
        if (prev.some(m => m.text === interactionMemory.text)) return prev;
        return [...prev, interactionMemory];
      });
      
      // Also persist to backend (non-blocking)
      fetch(`${API_URL}/users/${user?.id || 'demo'}/memories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memory: interactionMemory })
      }).catch(() => {
        console.log('Backend save failed, but localStorage has the memory');
      });
      
      // Handle CANCELLATION - WITH REALISTIC THINKING DELAY
      if (isCancelRequest) {
        // Show user message first
        const userMsg = { role: 'user', content: text, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setMessage('');
        
        // Show thinking animation (1.5-2.5 seconds)
        setIsLoading(true);
        setThinkingPhrase(0);
        
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
        
        // Now trigger the action and show response
        localStorage.setItem('snoonu_order_action', JSON.stringify({
          type: 'order_cancelled',
          orderId: orderData.orderId,
          timestamp: Date.now()
        }));
        
        setIsLoading(false);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Done! ✅ I've cancelled order **${orderData.orderId}**. Your refund will process shortly.\n\n💡 *The courier is now free to help other customers faster!*`,
          isSystem: true,
          timestamp: Date.now()
        }]);
        return;
      }
      
      // Handle FRUSTRATION → PRIORITY ESCALATION - WITH REALISTIC THINKING DELAY
      if (isFrustrated) {
        // Show user message first
        const userMsg = { role: 'user', content: text, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setMessage('');
        
        // Show thinking animation (2-3 seconds for "processing frustration")
        setIsLoading(true);
        setThinkingPhrase(0);
        
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
        
        // Now trigger the action and show response
        localStorage.setItem('snoonu_order_action', JSON.stringify({
          type: 'customer_frustrated',
          orderId: orderData.orderId,
          restaurant: orderData.restaurant,
          timestamp: Date.now()
        }));
        
        setIsLoading(false);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Oh no, I'm so sorry ${user?.name || 'friend'}! 😰 This is totally our fault — **${orderData.restaurant}** had an unexpected issue and that's NOT okay for you to wait this long!\n\n🚨 **I'm putting your order ${orderData.orderId} as TOP PRIORITY right now!**\n\nGive me 30 seconds... I'm personally finding you the fastest courier we have! 🏃‍♂️💨\n\n*I'll text you back the MOMENT I fix this, I promise!* 😊`,
          isSystem: true,
          awaitingResolution: true,
          orderId: orderData.orderId,
          timestamp: Date.now()
        }]);
        return;
      }
      
      // Handle WAIT/ACCEPT → Credit given, ticket prevented - WITH REALISTIC THINKING DELAY
      // Show user message first
      const userMsg = { role: 'user', content: text, timestamp: Date.now() };
      setMessages(prev => [...prev, userMsg]);
      setMessage('');
      
      // Show thinking animation (1-2 seconds)
      setIsLoading(true);
      setThinkingPhrase(0);
      
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
      
      // Now trigger the action and show response
      localStorage.setItem('snoonu_order_action', JSON.stringify({
        type: 'credit_accepted',
        orderId: orderData.orderId,
        timestamp: Date.now()
      }));
      
      setIsLoading(false);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Thanks for your patience! 💙 I'll keep tracking **${orderData.orderId}** and let you know when it's close.\n\n🎁 Added **5 QR credit** to your account as thanks!`,
        isSystem: true,
        timestamp: Date.now()
      }]);
      return;
    }
    
    const userMessage = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);
    setThinkingPhrase(0);

    try {
      // Build context payload - include what user is currently viewing
      const contextPayload = {
        userId: user.id, 
        message: text,
        currentContext: currentContext ? {
          type: currentContext.type,
          item: currentContext.data ? {
            id: currentContext.data.id,
            name: currentContext.data.name,
            price: currentContext.data.price,
            store: currentContext.data.store || currentContext.data.name,
            category: currentContext.data.category || currentContext.type
          } : null
        } : null,
        conversationHistory: messages.slice(-6) // Send recent context
      };

      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contextPayload)
      });

      if (res.ok) {
        const data = await res.json();
        console.log('📥 FULL API RESPONSE:', JSON.stringify(data, null, 2));
        console.log('📥 data.action:', data.action);
        
        let responseMessage = data.message;
        
        // If backend didn't use context but we have product context and order intent, enhance the response
        if (intentDetected && currentContext?.type === 'product' && !responseMessage.includes(currentContext.data.name)) {
          const product = currentContext.data;
          responseMessage = `Perfect! I see you want to get the **${product.name}** (${product.price} QR). Great choice! Would you like me to add it to your cart right away?\n\n- ${product.name} - ${product.price} QR`;
        }
        
        // EXECUTE CART ACTIONS from backend - CRITICAL FOR CART TO WORK
        if (data.action) {
          console.log('🛒 CART ACTION RECEIVED:', JSON.stringify(data.action));
          
          if (data.action.type === 'add_to_cart' && data.action.items && data.action.items.length > 0) {
            if (typeof onAddToCart === 'function') {
              data.action.items.forEach(item => {
                const cartItem = {
                  id: item.id || `item_${Date.now()}`,
                  name: item.name,
                  price: item.price,
                  originalPrice: item.originalPrice || null,
                  discount: item.discount || null,
                  store: item.restaurant || 'Snoonu',
                  image: '/food-placeholder.jpg',
                  quantity: 1
                };
                console.log('🛒 EXECUTING onAddToCart with:', JSON.stringify(cartItem));
                try {
                  onAddToCart(cartItem);
                  console.log('✅ onAddToCart executed successfully');
                } catch (err) {
                  console.error('❌ onAddToCart failed:', err);
                }
              });
            }
          } else if (data.action.type === 'remove_from_cart') {
            console.log('🗑️ Remove from cart:', data.action.itemName);
            if (typeof onRemoveFromCart === 'function') {
              onRemoveFromCart(data.action.itemName);
            }
          } else if (data.action.type === 'clear_cart') {
            console.log('🗑️ Clear cart triggered');
            if (typeof onClearCart === 'function') {
              onClearCart();
            }
          } else if (data.action.type === 'update_quantity') {
            console.log('🔢 Update quantity:', data.action.itemName, 'to', data.action.quantity);
            if (typeof onUpdateQuantity === 'function') {
              onUpdateQuantity(data.action.itemName, data.action.quantity);
            }
          } else if (data.action.type === 'checkout') {
            console.log('🛒 Checkout triggered by AI');
          }
        }
        
        // Build message object with partner routing if available
        const messageObj = { 
          role: 'assistant', 
          content: responseMessage,
          emotion: data.emotion,
          showCTA: intentDetected || hasOrderIntent,
          cartAction: data.action, // Store action for UI feedback
          timestamp: Date.now()
        };
        
        // Add partner routing data if item unavailable in Snoonu
        if (data.partnerRouting) {
          messageObj.partnerRouting = data.partnerRouting;
        }
        
        setMessages(prev => [...prev, messageObj]);
        
        // Store for voice playback
        setLastAIResponse(responseMessage);
        
        // Update relationship state
        if (data.relationship) {
          updateRelationship(data.relationship);
        }
      } else {
        // Fallback: generate contextual response locally if API fails
        let fallbackResponse = "I'd be happy to help with that!";
        
        if (intentDetected && currentContext?.type === 'product') {
          const product = currentContext.data;
          fallbackResponse = `Perfect choice! I'll add the **${product.name}** (${product.price} QR) to your cart. Would you like me to proceed with checkout, or would you like to continue shopping?`;
        } else if (intentDetected && currentContext?.type === 'restaurant') {
          fallbackResponse = `Great! Let me help you order from **${currentContext.data.name}**. What would you like to have?`;
        }
        
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: fallbackResponse,
          showCTA: intentDetected,
          timestamp: Date.now()
        }]);
      }
    } catch (err) {
      // Smart fallback when API is unavailable
      let fallbackResponse = "I'm having trouble connecting to my brain right now, but I can still help!";
      
      if (intentDetected && currentContext?.type === 'product') {
        const product = currentContext.data;
        fallbackResponse = `I'll help you with that! The **${product.name}** is ${product.price} QR. Would you like me to add it to your cart?\n\n- ${product.name} - ${product.price} QR`;
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: fallbackResponse,
        showCTA: intentDetected,
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(message);
  };


  const handleOpen = () => {
    setIsAnimating(true);
    const hasNotification = hasProactiveNotification && proactivePopupData;
    const notifData = proactivePopupData; // Capture before clearing
    setHasProactiveNotification(false);
    setShowContextGreeting(false);
    setProactivePopupData(null);
    
    // Clear localStorage notifications when opened
    if (hasNotification) {
      localStorage.removeItem('snoonu_order_notifications');
    }
    
    setTimeout(() => {
      setIsOpen(true);
      setIsAnimating(false);
      
      // If there's a pending order notification, AI starts talking about it - SHORT & FRIENDLY
      if (hasNotification && notifData) {
        const delayInfo = notifData?.delayMinutes || 'a few';
        const newETA = notifData?.newETA || 'soon';
        
        setMessages(prev => {
          // Don't add duplicate messages
          const lastMsg = prev[prev.length - 1];
          if (lastMsg?.content?.includes(notifData?.orderId)) return prev;
          
          return [...prev, {
            role: 'assistant',
            content: `Quick heads up! 🚨 Your order **${notifData?.orderId || ''}** is delayed ~${delayInfo} min. New ETA: ${newETA} min.\n\nI'm on it! Want me to cancel or keep waiting?`,
            isSystem: true,
            isOrderAlert: true,
            orderData: notifData
          }];
        });
        return;
      }
      
      // If opened from context greeting, add a contextual message
      if (contextGreeting && currentContext) {
        const firstName = user?.name?.split(' ')[0] || 'there';
        let contextMessage = '';
        
        if (currentContext.type === 'product') {
          contextMessage = `Hi ${firstName}! I see you're looking at **${currentContext.data.name}**. This is a great choice! Would you like me to find similar items, compare prices, or tell you more about it?`;
        } else if (currentContext.type === 'brand') {
          contextMessage = `Hey ${firstName}! Welcome to **${currentContext.data.name}**! I can help you find their best sellers, current deals, or recommend products based on what you usually like. What would you like to explore?`;
        } else if (currentContext.type === 'restaurant') {
          contextMessage = `${firstName}! Great choice with **${currentContext.data.name}**! Based on your history, I'd recommend their popular dishes. Want me to suggest something or help you build your order?`;
        }
        
        if (contextMessage) {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: contextMessage,
            isProactive: true
          }]);
        }
      }
    }, 300);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Don't auto-save on close - let user explicitly start new chat
  };

  const handleQuickAction = (action) => {
    sendMessage(action.message);
  };

  const handleAddSuggestionToCart = (item) => {
    if (onAddToCart) {
      onAddToCart({
        id: Date.now(),
        name: item.name,
        price: item.price,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=100',
        quantity: 1
      });
      // Add confirmation message
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ Added ${item.name} to your cart!`,
        isSystem: true
      }]);
    }
  };

  // Handle voice transcript
  const handleVoiceTranscript = (transcript) => {
    setShowVoiceInterface(false);
    setIsOpen(true);
    sendMessage(transcript);
  };

  // Handle proactive popup action
  const handleProactiveAction = (action) => {
    setShowProactivePopup(false);
    if (proactiveTimerRef.current) clearTimeout(proactiveTimerRef.current);
    handleOpen();
    setTimeout(() => sendMessage(action), 500);
  };

  // Dismiss proactive popup
  const dismissProactivePopup = () => {
    setShowProactivePopup(false);
    if (proactiveTimerRef.current) clearTimeout(proactiveTimerRef.current);
  };

  // Open voice interface
  const openVoiceMode = () => {
    setShowVoiceInterface(true);
  };

  return (
    <>
      {/* Voice Interface - Live Phone Call Style */}
      <VoiceInterface
        isOpen={showVoiceInterface}
        onClose={() => setShowVoiceInterface(false)}
        onSpeakingChange={setIsAISpeaking}
        userName={user?.name}
        userId={user?.id}
        onAddToCart={onAddToCart}
      />

      {/* Product Hint Bubble - When viewing a product */}
      {productHint && !isOpen && (
        <div className="ai-product-hint" onClick={handleOpen}>
          <div className="ai-product-hint-avatar">S</div>
          <div className="ai-product-hint-content">
            <p>{productHint.message}</p>
            <div className="ai-product-hint-cta">
              <MessageCircle size={12} />
              Ask me anything
            </div>
          </div>
          <button className="ai-product-hint-close" onClick={(e) => { e.stopPropagation(); setProductHint(null); }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* The AI Orb - Gemini-Style Premium Design */}
      {/* Contextual AI Greeting Popup */}
      {showContextGreeting && contextGreeting && !isOpen && (
        <div className="ai-context-greeting" onClick={handleOpen}>
          <div className="ai-context-greeting-content">
            <div className="ai-context-avatar">
              <div className="ai-context-avatar-pulse"></div>
              <div className="ai-context-avatar-inner">
                <Sparkles size={20} />
              </div>
            </div>
            <div className="ai-context-message">
              <p>{contextGreeting.text}</p>
              <span className="ai-context-cta">Tap to chat with me →</span>
            </div>
          </div>
          <button className="ai-context-close" onClick={(e) => { e.stopPropagation(); setShowContextGreeting(false); }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Extraordinary AI Button - Galaxy Orb */}
      {!isOpen && (
        <div className="ai-floating-container">
          {/* Prominent notification popup - appears near the orb */}
          {hasProactiveNotification && proactivePopupData && (
            <div className="ai-notification-popup" onClick={handleOpen}>
              <div className="ai-notification-popup-header">
                <span className="ai-notification-icon">🤖</span>
                <span className="ai-notification-title">Snoonu AI Update</span>
                <span className="ai-notification-time">
                  {new Date(proactivePopupData.timestamp || Date.now()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              <div className="ai-notification-popup-body">
                <p>{proactivePopupData.message || proactivePopupData.title || 'You have an order update!'}</p>
              </div>
              <div className="ai-notification-popup-footer">
                <span className="ai-notification-cta">Tap to view details →</span>
              </div>
              <div className="ai-notification-popup-pulse"></div>
            </div>
          )}
          
          <button 
            className={`ai-floating-button ${hasProactiveNotification || showProactivePopup ? 'has-notification' : ''}`}
            onClick={handleOpen}
            aria-label="Open Snoonu AI Assistant"
          >
            {/* Rotating Orbital Rings */}
            <div className="ai-ring"></div>
            
            {/* Floating Particles */}
            <div className="ai-particles">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i} 
                  className="ai-particle"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`,
                    animationDelay: `${i * 0.5}s`,
                    animationDuration: `${2 + Math.random() * 2}s`
                  }}
                />
              ))}
            </div>
            
            {/* Neural Network Pattern */}
            <div className="ai-neural-network">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`ai-neural-node ai-neural-node-${i}`}></div>
              ))}
            </div>
            
            {/* Digital Wave Effect */}
            <div className="ai-digital-wave">
              <div className="ai-wave-line ai-wave-1"></div>
              <div className="ai-wave-line ai-wave-2"></div>
              <div className="ai-wave-line ai-wave-3"></div>
            </div>
            
            {/* Logo */}
            <img src={sLogo} alt="Snoonu AI" className="ai-logo" />
            
            {/* AI Core Indicator */}
            <div className="ai-core-indicator">
              <div className="ai-core-pulse"></div>
              <div className="ai-core-ring"></div>
            </div>
            
            {/* Pulsing Aura */}
            <div className="ai-aura"></div>
            
            {/* Notification Badge */}
            {(hasProactiveNotification || showProactivePopup) && (
              <div className="ai-notification-badge">
                <span className="ai-notification-dot"></span>
                <span className="ai-notification-ping"></span>
              </div>
            )}
          </button>
        </div>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className={`ai-panel ${isFullscreen ? 'fullscreen' : ''}`}>
          <div className="ai-panel-backdrop" onClick={handleClose}></div>
          
          <div className="ai-panel-window">
            {/* Premium Header */}
            <div className="ai-panel-header">
              <div className="ai-panel-header-left">
                <div className="ai-panel-avatar">
                  <img src={sLogo} alt="Snoonu AI" className="ai-avatar-logo" />
                  <div className="ai-avatar-status"></div>
                </div>
                <div className="ai-panel-info">
                  <div className="ai-panel-title-row">
                    <h3>Snoonu AI</h3>
                    <span className="ai-verified-badge">✓</span>
                  </div>
                  <p className="ai-panel-subtitle">
                    {relationship?.trustLevel >= 3 ? 'Your personal assistant' : 
                     relationship?.trustLevel >= 2 ? 'Learning your preferences' : 'Ready to help'}
                  </p>
                </div>
              </div>
              <div className="ai-panel-header-actions">
                <button 
                  className="ai-header-btn ai-new-chat-btn" 
                  onClick={startNewChat}
                  title="New Chat"
                >
                  <Plus size={16} />
                </button>
                <button 
                  className={`ai-header-btn ${showHistory ? 'active' : ''}`} 
                  onClick={() => { setShowHistory(!showHistory); setShowMemoryPanel(false); }}
                  title="Chat History"
                >
                  <History size={16} />
                </button>
                <button 
                  className={`ai-header-btn ${showMemoryPanel ? 'active' : ''}`} 
                  onClick={() => { setShowMemoryPanel(!showMemoryPanel); setShowHistory(false); }} 
                  title="Memory"
                >
                  <Brain size={16} />
                </button>
                <button className="ai-header-btn" onClick={() => setIsFullscreen(!isFullscreen)} title={isFullscreen ? 'Minimize' : 'Expand'}>
                  {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
                <button className="ai-header-btn ai-close-btn" onClick={handleClose}>
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Chat History Panel */}
            {showHistory && (
              <div className="ai-history-panel">
                <div className="ai-history-panel-header">
                  <History size={16} />
                  <span>Previous Conversations</span>
                </div>
                <div className="ai-history-list">
                  {chatHistory.length === 0 ? (
                    <p className="ai-history-empty">No previous chats yet</p>
                  ) : (
                    chatHistory.map((session) => (
                      <div 
                        key={session.id} 
                        className="ai-history-item"
                        onClick={() => loadChatSession(session)}
                      >
                        <div className="ai-history-item-header">
                          <span className="ai-history-date">{session.date}</span>
                          <span className="ai-history-time">{session.time}</span>
                        </div>
                        <p className="ai-history-preview">{session.preview}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Memory Panel - What AI Remembers About User - Enhanced Design */}
            {showMemoryPanel && (
              <div className="ai-memory-panel">
                <div className="ai-memory-panel-header">
                  <div className="ai-memory-header-icon">
                    <Brain size={18} />
                  </div>
                  <div className="ai-memory-header-text">
                    <h4>Your Memory Bank</h4>
                    <span>{userMemories.length} memories • Edit anytime</span>
                  </div>
                </div>
                
                {/* Add New Memory */}
                <div className="ai-memory-add">
                  <input 
                    type="text" 
                    placeholder="Add a preference (e.g., 'I'm allergic to nuts')"
                    className="ai-memory-input"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        const newMemory = {
                          id: Date.now(),
                          type: 'preference',
                          text: e.target.value.trim(),
                          editable: true
                        };
                        setUserMemories(prev => [...prev, newMemory]);
                        e.target.value = '';
                        // Save to backend
                        fetch(`${API_URL}/users/${user?.id}/memories`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(newMemory)
                        }).catch(() => {});
                      }
                    }}
                  />
                  <span className="ai-memory-add-hint">Press Enter to save</span>
                </div>

                <div className="ai-memory-list">
                  {userMemories.length === 0 ? (
                    <div className="ai-memory-empty">
                      <div className="ai-memory-empty-icon">🧠</div>
                      <p>I'm still learning about you! Add preferences above or chat with me to build your memory.</p>
                    </div>
                  ) : (
                    [...userMemories].reverse().map((memory) => (
                      <div key={memory.id} className="ai-memory-item">
                        <div className="ai-memory-icon">
                          {memory.type === 'preference' && '❤️'}
                          {memory.type === 'order' && '🛒'}
                          {memory.type === 'time' && '⏰'}
                          {memory.type === 'family' && '👨‍👩‍👧‍👦'}
                          {memory.type === 'team' && '👥'}
                          {memory.type === 'pattern' && '📊'}
                          {memory.type === 'allergy' && '⚠️'}
                          {memory.type === 'cancel' && '❌'}
                          {memory.type === 'issue' && '🚨'}
                          {memory.type === 'patience' && '💚'}
                          {memory.type === 'incident' && '⚡'}
                          {!['preference', 'order', 'time', 'family', 'team', 'pattern', 'allergy', 'cancel', 'issue', 'patience', 'incident'].includes(memory.type) && '💡'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <span className="ai-memory-type">{memory.type}</span>
                          <span className="ai-memory-text">{memory.text}</span>
                        </div>
                        <button 
                          className="ai-memory-delete"
                          onClick={() => deleteMemory(memory.id)}
                          title="Remove this memory"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <div className="ai-memory-footer">
                  <Sparkles size={12} />
                  <span>Your memories make me smarter! 100% free to use.</span>
                </div>
              </div>
            )}

            {/* Smart Suggestions Bar */}
            <div className="ai-suggestions-bar">
              <div className="ai-suggestions-scroll">
                {QUICK_ACTIONS.map(action => (
                  <button 
                    key={action.id} 
                    className="ai-suggestion-chip"
                    onClick={() => handleQuickAction(action)}
                  >
                    <span className="ai-chip-emoji">{action.label.split(' ')[0]}</span>
                    <span className="ai-chip-text">{action.label.split(' ').slice(1).join(' ')}</span>
                  </button>
                ))}
              </div>
            </div>


            {/* Messages */}
            <div className="ai-messages">
              {messages.length === 0 ? (
                <div className="ai-empty-state-simple">
                  {/* Premium Orb */}
                  <div className="ai-empty-orb-simple">
                    <div className="ai-empty-orb-glow"></div>
                    <div className="ai-empty-orb-core">
                      <img src={sLogo} alt="Snoonu AI" />
                    </div>
                  </div>
                  
                  {/* Greeting */}
                  <h2 className="ai-empty-title-simple">How can I help you today?</h2>
                  
                  {/* Quick Actions */}
                  <div className="ai-empty-actions">
                    <button 
                      className="ai-empty-action-btn"
                      onClick={() => sendMessage("Order my usual lunch")}
                    >
                      <Utensils size={16} />
                      <span>Order my usual</span>
                    </button>
                    <button 
                      className="ai-empty-action-btn"
                      onClick={() => sendMessage("What should I eat today?")}
                    >
                      <Sparkles size={16} />
                      <span>Suggest something</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => {
                    const suggestions = msg.role === 'assistant' && !msg.isSystem ? parseOrderSuggestions(msg.content) : [];
                    return (
                      <div key={idx} className={`ai-message ${msg.role} ${msg.isSystem ? 'system' : ''}`}>
                        {msg.role === 'assistant' && (
                          <div className="ai-message-avatar">
                    <img src={sLogo} alt="AI" />
                  </div>
                        )}
                        <div className="ai-message-content">
                          {msg.isProactive && (
                            <div className="ai-proactive-badge">
                              <Sparkles size={12} />
                              <span>{msg.trigger?.reason || 'Proactive suggestion'}</span>
                            </div>
                          )}
                          {msg.emotion && msg.emotion !== 'neutral' && (
                            <div className="ai-emotion-badge">
                              {msg.emotion === 'tired' && '😴'}
                              {msg.emotion === 'stressed' && '😰'}
                              {msg.emotion === 'happy' && '😊'}
                              {msg.emotion === 'hungry' && '🍽️'}
                              {msg.emotion === 'rushed' && '⚡'}
                              <span>Detected: {msg.emotion}</span>
                            </div>
                          )}
                          <p>{msg.content}</p>
                          <span className="ai-message-time">
                            {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          
                          {/* Suggested Items - Non-pushy, just info */}
                          {suggestions.length > 0 && (
                            <div className="ai-suggestions-card">
                              <div className="ai-suggestions-header">
                                <Utensils size={14} />
                                <span>Options mentioned</span>
                              </div>
                              <div className="ai-suggestions-list">
                                {suggestions.slice(0, 3).map((item, i) => (
                                  <div key={i} className="ai-suggestion-item">
                                    <span className="ai-suggestion-name">{item.name}</span>
                                    <span className="ai-suggestion-price">{item.price} QR</span>
                                    <button 
                                      className="ai-suggestion-add"
                                      onClick={() => handleAddSuggestionToCart(item)}
                                      title="Add to cart"
                                    >
                                      <ShoppingCart size={12} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* Partner Routing - Item available via trusted partner */}
                          {msg.partnerRouting && (
                            <div className="ai-partner-card">
                              <div className="ai-partner-header">
                                <span className="ai-partner-badge">🤝 Trusted Partner</span>
                              </div>
                              <div className="ai-partner-content">
                                <div className="ai-partner-item">
                                  <span className="ai-partner-item-name">{msg.partnerRouting.itemName}</span>
                                  <span className="ai-partner-item-price">{msg.partnerRouting.itemPrice} QR</span>
                                </div>
                                <div className="ai-partner-vendor">
                                  <span>{msg.partnerRouting.vendor.logo}</span>
                                  <span>{msg.partnerRouting.vendor.name}</span>
                                  <span className="ai-partner-rating">⭐ {msg.partnerRouting.vendor.rating}</span>
                                </div>
                                <a 
                                  href={msg.partnerRouting.partnerLink}
                                  className="ai-partner-link"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View Product →
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {isLoading && (
                    <div className="ai-message assistant">
                      <div className="ai-message-avatar">
                    <img src={sLogo} alt="AI" />
                  </div>
                      <div className="ai-message-content">
                        {/* Premium Gemini-Style Thinking Animation */}
                        <div className="ai-thinking-premium">
                          <div className="thinking-orb-container">
                            <div className="thinking-orb">
                              <div className="thinking-orb-core"></div>
                              <div className="thinking-ring thinking-ring-1"></div>
                              <div className="thinking-ring thinking-ring-2"></div>
                              <div className="thinking-ring thinking-ring-3"></div>
                            </div>
                            <div className="thinking-waves">
                              <div className="thinking-wave"></div>
                              <div className="thinking-wave"></div>
                              <div className="thinking-wave"></div>
                            </div>
                          </div>
                          <div className="thinking-text-container">
                            <span className="thinking-text">{THINKING_PHRASES[thinkingPhrase]}</span>
                            <div className="thinking-dots">
                              <span></span><span></span><span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="ai-input-area">
              <button 
                type="button" 
                className={`ai-voice-btn-premium ${isAISpeaking ? 'active' : ''}`}
                onClick={openVoiceMode}
                title="Voice Mode - Talk to AI"
              >
                <div className="voice-btn-waves">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </button>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me anything..."
                disabled={isLoading}
              />
              <button type="submit" className={`ai-send-btn ${message.trim() ? 'active' : ''}`} disabled={isLoading || !message.trim()}>
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
