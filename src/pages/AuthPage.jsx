import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Phone, Sparkles, X } from 'lucide-react';
import './AuthPage.css';

export default function AuthPage({ onClose, isModal = false }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, register, error } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    let success;
    if (isLogin) {
      success = await login(formData.email, formData.password);
    } else {
      success = await register(formData.name, formData.email, formData.password, formData.phone);
    }
    
    setIsSubmitting(false);
    
    if (success && isModal && onClose) {
      onClose();
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fillDemoCredentials = () => {
    setFormData({
      ...formData,
      email: 'ahmed@email.com',
      password: 'demo123'
    });
  };

  const fillKhalidCredentials = () => {
    setFormData({
      ...formData,
      email: 'khalid@test.qa',
      password: 'demo123'
    });
  };

  return (
    <div className={`auth-page ${isModal ? 'is-modal' : ''}`} onClick={isModal ? onClose : undefined}>
      <div className="auth-background">
        <div className="auth-gradient-1"></div>
        <div className="auth-gradient-2"></div>
      </div>
      
      {isModal && (
        <button className="auth-modal-close" onClick={onClose}>
          <X size={24} />
        </button>
      )}
      
      <div className="auth-container" onClick={e => e.stopPropagation()}>
        <div className="auth-hero">
          <div className="auth-logo">
            <div className="auth-logo-icon">S</div>
            <span className="auth-logo-text">snoonu</span>
          </div>
          
          <div className="auth-hero-content">
            <div className="auth-ai-badge">
              <Sparkles size={16} />
              <span>Powered by Memory AI</span>
            </div>
            <h1>Your Personal<br />Delivery Assistant</h1>
            <p>I remember your preferences, anticipate your needs, and make ordering effortless. The more we interact, the better I know you.</p>
            
            <div className="auth-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">🧠</div>
                <div>
                  <h4>Persistent Memory</h4>
                  <p>I learn and remember your preferences</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">👨‍👩‍👧‍👦</div>
                <div>
                  <h4>Family Aware</h4>
                  <p>Orders that work for everyone</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">⚡</div>
                <div>
                  <h4>Proactive</h4>
                  <p>I suggest before you ask</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="auth-form-container">
          <div className="auth-form-card">
            <div className="auth-tabs">
              <button 
                className={`auth-tab ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button 
                className={`auth-tab ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {!isLogin && (
                <div className="auth-input-group">
                  <User size={20} className="auth-input-icon" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required={!isLogin}
                  />
                </div>
              )}
              
              <div className="auth-input-group">
                <Mail size={20} className="auth-input-icon" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="auth-input-group">
                <Lock size={20} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
                <button 
                  type="button" 
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {!isLogin && (
                <div className="auth-input-group">
                  <Phone size={20} className="auth-input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number (optional)"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              )}

              {error && (
                <div className="auth-error">{error}</div>
              )}

              <button 
                type="submit" 
                className="auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="auth-loading">Processing...</span>
                ) : (
                  isLogin ? 'Sign In' : 'Create Account'
                )}
              </button>
            </form>

            {isLogin && (
              <div className="auth-demo">
                <p>Try demo accounts:</p>
                <div className="auth-demo-buttons">
                  <button onClick={fillDemoCredentials} className="auth-demo-btn">
                    <Sparkles size={16} />
                    Ahmed (Power User)
                  </button>
                  <button onClick={fillKhalidCredentials} className="auth-demo-btn khalid">
                    <Sparkles size={16} />
                    Khalid (Project Manager)
                  </button>
                </div>
                <span className="auth-demo-hint">Both use password: demo123</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
