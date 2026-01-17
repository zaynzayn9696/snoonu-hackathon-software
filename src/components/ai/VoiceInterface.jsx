import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, X, Settings, Phone } from 'lucide-react';
import sLogo from '../../assets/s_logo.png';
import './VoiceInterface.css';

const API_URL = 'http://localhost:3001/api';

export default function VoiceInterface({ 
  isOpen, 
  onClose, 
  onSpeakingChange,
  userName,
  userId,
  onAddToCart,
  onCheckout
}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceGender, setVoiceGender] = useState('female');
  const [showSettings, setShowSettings] = useState(false);
  const [conversationState, setConversationState] = useState('idle'); // idle, listening, processing, speaking
  const [statusText, setStatusText] = useState('Tap to start');
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const silenceTimerRef = useRef(null);
  const streamRef = useRef(null);

  // Load available voices - prioritize natural sounding ones
  useEffect(() => {
    const loadVoices = () => {
      const voices = synthRef.current.getVoices();
      setAvailableVoices(voices);
      
      // Priority order for natural-sounding voices
      const englishVoices = voices.filter(v => v.lang.startsWith('en'));
      
      // Google voices are generally more natural
      const googleFemale = englishVoices.find(v => v.name.includes('Google') && v.name.includes('Female'));
      const googleMale = englishVoices.find(v => v.name.includes('Google') && v.name.includes('Male'));
      
      // Microsoft natural voices (Edge)
      const msNatural = englishVoices.find(v => v.name.includes('Natural') || v.name.includes('Neural'));
      
      // Fallback to common good voices
      const samantha = englishVoices.find(v => v.name.includes('Samantha'));
      const zira = englishVoices.find(v => v.name.includes('Zira'));
      
      const bestFemale = googleFemale || msNatural || samantha || zira || englishVoices[0];
      if (bestFemale) setSelectedVoice(bestFemale);
      
      console.log('Available voices:', voices.map(v => v.name));
    };
    
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
    return () => { speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Update voice on gender change - prioritize natural voices
  useEffect(() => {
    const voices = availableVoices.filter(v => v.lang.startsWith('en'));
    
    if (voiceGender === 'female') {
      // Priority: Google > Natural/Neural > Samantha > Zira > Any
      const voice = voices.find(v => v.name.includes('Google') && v.name.includes('Female')) ||
                    voices.find(v => v.name.includes('Natural') && !v.name.toLowerCase().includes('male')) ||
                    voices.find(v => v.name.includes('Samantha')) ||
                    voices.find(v => v.name.includes('Zira')) ||
                    voices.find(v => !v.name.toLowerCase().includes('male')) ||
                    voices[0];
      if (voice) setSelectedVoice(voice);
    } else {
      // Priority: Google > Natural/Neural > David > Mark > Any
      const voice = voices.find(v => v.name.includes('Google') && v.name.includes('Male')) ||
                    voices.find(v => v.name.includes('Natural') && v.name.toLowerCase().includes('male')) ||
                    voices.find(v => v.name.includes('David')) ||
                    voices.find(v => v.name.includes('Mark')) ||
                    voices[0];
      if (voice) setSelectedVoice(voice);
    }
  }, [voiceGender, availableVoices]);

  // Speak text using TTS - Optimized for natural sound
  const speak = useCallback((text) => {
    if (!text) return;
    synthRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    
    // Natural voice settings - slower rate, natural pitch
    utterance.pitch = voiceGender === 'female' ? 1.0 : 0.95;
    utterance.rate = 0.9; // Slightly slower for more natural speech
    utterance.volume = 1.0;
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      setConversationState('speaking');
      setStatusText('Speaking...');
      onSpeakingChange?.(true);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      onSpeakingChange?.(false);
      // After AI finishes speaking, start listening again for continuous conversation
      setTimeout(() => startListening(), 500);
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
      onSpeakingChange?.(false);
      setConversationState('idle');
      setStatusText('Tap to speak');
    };
    
    synthRef.current.speak(utterance);
  }, [selectedVoice, voiceGender, onSpeakingChange]);

  // Send message to AI and get response
  const sendToAI = useCallback(async (message) => {
    if (!message.trim()) return;
    
    setIsProcessing(true);
    setConversationState('processing');
    setStatusText('Thinking...');
    
    // Check for order-related commands (cancel, frustration)
    const lowerMessage = message.toLowerCase();
    const isCancelRequest = lowerMessage.includes('cancel') || lowerMessage.includes('refund');
    const isFrustrated = lowerMessage.includes('mad') || lowerMessage.includes('angry') || 
                         lowerMessage.includes('frustrated') || lowerMessage.includes('leave') ||
                         lowerMessage.includes('unacceptable') || lowerMessage.includes('terrible') ||
                         lowerMessage.includes('worst') || lowerMessage.includes('ridiculous') ||
                         lowerMessage.includes('happening') || lowerMessage.includes('taking') ||
                         lowerMessage.includes('long') || lowerMessage.includes('waiting');
    const isAskingAboutOrder = lowerMessage.includes('order') || lowerMessage.includes('delivery') ||
                               lowerMessage.includes('where') || lowerMessage.includes('status') ||
                               lowerMessage.includes('problem') || lowerMessage.includes('what') ||
                               lowerMessage.includes('happening') || lowerMessage.includes('going on');
    
    // Check if there's an active order issue (use persistent key, not the notification which gets cleared)
    const activeIssue = localStorage.getItem('snoonu_active_order_issue');
    const hasActiveIssue = activeIssue ? true : false;
    
    // SPECIAL HANDLING: Frustration with active issue
    if (isFrustrated && hasActiveIssue) {
      const parsed = JSON.parse(activeIssue);
      
      // First, acknowledge and say we're working on it
      speak("Oh no, I'm so sorry! This is totally our fault. Hold on, let me fix this for you right now!");
      
      // Send action to simulation
      localStorage.setItem('snoonu_order_action', JSON.stringify({
        type: 'frustrated',
        orderId: parsed.orderId,
        timestamp: Date.now()
      }));
      
      // Wait for resolution then speak the good news
      setTimeout(() => {
        speak("Great news! I found you the fastest courier and put your order as top priority. It's on its way now, arriving much faster! You can still cancel if you change your mind.");
        
        // Send resolution message to chat (so it shows in the chatbot too)
        localStorage.setItem('snoonu_voice_resolution', JSON.stringify({
          type: 'priority_escalation',
          orderId: parsed.orderId,
          message: `🎉 **Great news!** I fixed it!\n\n✅ Found you the FASTEST courier\n✅ Your order ${parsed.orderId} is now **TOP PRIORITY**\n✅ New ETA: ~20 minutes (much faster! 🚀)\n\nThey're already on their way! You can still cancel if you change your mind. 😊`,
          timestamp: Date.now()
        }));
        
        // Mark issue as escalated but NOT removed (user can still cancel)
        localStorage.setItem('snoonu_active_order_issue', JSON.stringify({
          ...parsed,
          escalated: true,
          canCancel: true
        }));
        
        setIsProcessing(false);
        setConversationState('idle');
      }, 5000);
      return;
    }
    
    // SPECIAL HANDLING: Cancel request (works even after priority escalation)
    if (isCancelRequest && hasActiveIssue) {
      const parsed = JSON.parse(activeIssue);
      speak("Got it, I'm cancelling your order right now. Your refund will process shortly.");
      
      localStorage.setItem('snoonu_order_action', JSON.stringify({
        type: 'cancel',
        orderId: parsed.orderId,
        timestamp: Date.now()
      }));
      
      // Send cancel message to chat
      localStorage.setItem('snoonu_voice_resolution', JSON.stringify({
        type: 'cancellation',
        orderId: parsed.orderId,
        message: `Done! ✅ I've cancelled order **${parsed.orderId}**. Your refund will process shortly.\n\n💡 *The courier is now free to help other customers faster!*`,
        timestamp: Date.now()
      }));
      
      // Clear the active issue completely on cancel
      localStorage.removeItem('snoonu_active_order_issue');
      
      setIsProcessing(false);
      setConversationState('idle');
      return;
    }
    
    // SPECIAL HANDLING: Asking about order status/problem
    if (isAskingAboutOrder && hasActiveIssue) {
      const parsed = JSON.parse(activeIssue);
      speak(`Your order from ${parsed.restaurant} is delayed about ${parsed.delayMinutes} minutes due to an issue at the restaurant. I'm monitoring it closely. Would you like me to prioritize it or cancel it?`);
      setIsProcessing(false);
      setConversationState('idle');
      return;
    }
    
    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId,
          message: message,
          voiceMode: true
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        
        // Handle cart actions from AI response - CRITICAL FOR VOICE ORDERING
        if (data.action && data.action.type === 'add_to_cart' && data.action.items && data.action.items.length > 0) {
          console.log('🎤 VOICE CART ACTION:', JSON.stringify(data.action));
          
          if (typeof onAddToCart === 'function') {
            data.action.items.forEach(item => {
              const cartItem = {
                id: item.id || `voice_${Date.now()}`,
                name: item.name,
                price: item.price,
                originalPrice: item.originalPrice || null,
                discount: item.discount || null,
                store: item.restaurant || 'Snoonu',
                image: '/food-placeholder.jpg',
                quantity: 1
              };
              console.log('🎤 VOICE EXECUTING onAddToCart:', JSON.stringify(cartItem));
              try {
                onAddToCart(cartItem);
                console.log('✅ Voice: Cart item added successfully');
              } catch (err) {
                console.error('❌ Voice: onAddToCart failed:', err);
              }
            });
          } else {
            console.error('❌ VOICE CRITICAL: onAddToCart is not a function! Type:', typeof onAddToCart);
          }
        } else if (data.action && data.action.type === 'checkout' && onCheckout) {
          onCheckout();
          console.log('🎤 Voice: Checkout triggered');
        }
        
        // Speak the AI response directly - no text display
        speak(data.message);
      } else {
        speak("Sorry, I couldn't process that. Please try again.");
      }
    } catch (err) {
      console.error('AI request failed:', err);
      speak("I'm having trouble connecting. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }, [userId, speak, onAddToCart, onCheckout]);

  // Interrupt AI - stop speaking and start listening
  const interruptAI = useCallback(() => {
    if (isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      onSpeakingChange?.(false);
      console.log('AI interrupted by user');
    }
  }, [isSpeaking, onSpeakingChange]);

  // Start listening - NO interruption allowed
  const startListening = useCallback(() => {
    // DON'T allow interruption - wait for AI to finish speaking
    if (isSpeaking) {
      console.log('AI is speaking - please wait');
      return;
    }
    if (isProcessing) return;
    
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setConversationState('listening');
      setStatusText('Listening...');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log('Heard:', transcript);
      // Immediately send to AI - no transcript display
      sendToAI(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Recognition error:', event.error);
      if (event.error === 'not-allowed') {
        alert('Please allow microphone access');
      }
      setIsListening(false);
      setConversationState('idle');
      setStatusText('Tap to speak');
    };

    recognition.onend = () => {
      setIsListening(false);
      if (conversationState === 'listening') {
        setConversationState('idle');
        setStatusText('Tap to speak');
      }
    };

    recognitionRef.current = recognition;
    
    try {
      recognition.start();
    } catch (err) {
      console.error('Failed to start recognition:', err);
    }
  }, [isSpeaking, isProcessing, conversationState, sendToAI]);

  // Stop everything
  const stopConversation = useCallback(() => {
    synthRef.current?.cancel();
    recognitionRef.current?.abort();
    setIsListening(false);
    setIsSpeaking(false);
    setIsProcessing(false);
    setConversationState('idle');
    setStatusText('Tap to speak');
    onSpeakingChange?.(false);
  }, [onSpeakingChange]);

  // Toggle conversation
  const toggleConversation = useCallback(() => {
    if (isListening || isSpeaking || isProcessing) {
      stopConversation();
    } else {
      startListening();
    }
  }, [isListening, isSpeaking, isProcessing, startListening, stopConversation]);

  // Cleanup on close
  useEffect(() => {
    if (!isOpen) {
      stopConversation();
    }
  }, [isOpen, stopConversation]);

  // NO auto-greeting - user speaks first
  // useEffect removed - AI only speaks when user talks first

  // Audio setup for voice detection (NO interruption - just for listening after AI finishes)
  useEffect(() => {
    if (!isOpen) return;
    
    // Set up audio stream for voice detection
    const setupAudioStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        const microphone = audioContext.createMediaStreamSource(stream);
        microphone.connect(analyser);
        analyser.fftSize = 256;
        
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        // Just keep stream ready - NO interruption allowed
        // User must wait for AI to finish speaking
        
      } catch (err) {
        console.log('Microphone access not available');
      }
    };
    
    setupAudioStream();
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen, isSpeaking, interruptAI, startListening]);

  if (!isOpen) return null;

  return (
    <div className="voice-interface">
      <div className="voice-backdrop" onClick={onClose} />
      
      <div className="voice-modal voice-modal-compact">
        {/* Header */}
        <div className="voice-header">
          <div className="voice-header-left">
            <div className="voice-avatar">
              <img src={sLogo} alt="Snoonu AI" />
              <div className={`voice-avatar-status ${conversationState}`} />
            </div>
            <div className="voice-header-info">
              <h3>Snoonu AI</h3>
              <span className="voice-status">{statusText}</span>
            </div>
          </div>
          <div className="voice-header-actions">
            <button 
              className={`voice-settings-btn ${showSettings ? 'active' : ''}`}
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings size={18} />
            </button>
            <button className="voice-close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Settings */}
        {showSettings && (
          <div className="voice-settings-panel">
            <div className="voice-setting">
              <label>Voice</label>
              <div className="voice-gender-toggle">
                <button 
                  className={`voice-gender-btn ${voiceGender === 'female' ? 'active' : ''}`}
                  onClick={() => setVoiceGender('female')}
                >
                  👩 Female
                </button>
                <button 
                  className={`voice-gender-btn ${voiceGender === 'male' ? 'active' : ''}`}
                  onClick={() => setVoiceGender('male')}
                >
                  👨 Male
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Area - Just the orb, no text */}
        <div className="voice-main">
          <div 
            className={`voice-orb-live ${conversationState}`}
          >
            {/* Animated rings */}
            <div className="voice-live-ring voice-live-ring-1" />
            <div className="voice-live-ring voice-live-ring-2" />
            <div className="voice-live-ring voice-live-ring-3" />
            
            {/* Core with logo */}
            <div className="voice-live-core">
              <img src={sLogo} alt="S" />
            </div>
            
            {/* Sound waves when active */}
            {(isListening || isSpeaking) && (
              <div className="voice-live-waves">
                <span /><span /><span /><span /><span />
              </div>
            )}
          </div>
          
          {/* Simple instruction */}
          <p className="voice-instruction">
            {conversationState === 'idle' && 'Say something to start'}
            {conversationState === 'listening' && 'Listening... speak now'}
            {conversationState === 'processing' && 'Processing...'}
            {conversationState === 'speaking' && 'Speak to interrupt'}
          </p>
        </div>

        {/* End Call Button */}
        <div className="voice-controls-simple">
          <button 
            className={`voice-end-btn ${conversationState !== 'idle' ? 'active' : ''}`}
            onClick={stopConversation}
          >
            <Phone size={24} />
            <span>End</span>
          </button>
        </div>

        {/* Footer */}
        <div className="voice-footer">
          <span>Voice: {voiceGender === 'female' ? '👩' : '👨'} {voiceGender}</span>
        </div>
      </div>
    </div>
  );
}
