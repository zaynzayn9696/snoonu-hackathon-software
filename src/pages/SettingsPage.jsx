import { Bell, Globe, Moon, Shield, CreditCard, ChevronRight } from 'lucide-react';
import './UserPages.css';

export default function SettingsPage({ onClose }) {
  return (
    <div className="user-page-overlay" onClick={onClose}>
      <div className="user-page-modal" onClick={e => e.stopPropagation()}>
        <div className="user-page-header">
          <h2>Settings</h2>
          <button className="user-page-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="user-page-content">
          <div className="settings-section">
            <h3>Preferences</h3>
            
            <div className="settings-item">
              <div className="settings-icon"><Bell size={18} /></div>
              <div className="settings-info">
                <span>Notifications</span>
                <p>Manage push notifications</p>
              </div>
              <ChevronRight size={18} />
            </div>

            <div className="settings-item">
              <div className="settings-icon"><Globe size={18} /></div>
              <div className="settings-info">
                <span>Language</span>
                <p>English</p>
              </div>
              <ChevronRight size={18} />
            </div>

            <div className="settings-item">
              <div className="settings-icon"><Moon size={18} /></div>
              <div className="settings-info">
                <span>Dark Mode</span>
                <p>Off</p>
              </div>
              <label className="settings-toggle">
                <input type="checkbox" />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>Account</h3>
            
            <div className="settings-item">
              <div className="settings-icon"><CreditCard size={18} /></div>
              <div className="settings-info">
                <span>Payment Methods</span>
                <p>Manage cards and wallets</p>
              </div>
              <ChevronRight size={18} />
            </div>

            <div className="settings-item">
              <div className="settings-icon"><Shield size={18} /></div>
              <div className="settings-info">
                <span>Privacy & Security</span>
                <p>Password, 2FA, data</p>
              </div>
              <ChevronRight size={18} />
            </div>
          </div>

          <p className="settings-version">Version 2.1.0</p>
        </div>
      </div>
    </div>
  );
}
