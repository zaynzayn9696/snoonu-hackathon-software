import { User, MapPin, Phone, Mail, Edit2, Camera } from 'lucide-react';
import './UserPages.css';

export default function ProfilePage({ user, onClose }) {
  return (
    <div className="user-page-overlay" onClick={onClose}>
      <div className="user-page-modal" onClick={e => e.stopPropagation()}>
        <div className="user-page-header">
          <h2>My Profile</h2>
          <button className="user-page-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="user-page-content">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              {user?.name?.charAt(0) || 'U'}
              <button className="profile-avatar-edit"><Camera size={16} /></button>
            </div>
            <h3>{user?.name || 'User'}</h3>
            <p className="profile-member-since">Member since 2024</p>
          </div>

          <div className="profile-info-section">
            <div className="profile-info-item">
              <Mail size={18} />
              <div>
                <label>Email</label>
                <p>{user?.email || 'Not set'}</p>
              </div>
              <button className="profile-edit-btn"><Edit2 size={14} /></button>
            </div>

            <div className="profile-info-item">
              <Phone size={18} />
              <div>
                <label>Phone</label>
                <p>+974 5XXX XXXX</p>
              </div>
              <button className="profile-edit-btn"><Edit2 size={14} /></button>
            </div>

            <div className="profile-info-item">
              <MapPin size={18} />
              <div>
                <label>Default Address</label>
                <p>West Bay, Doha, Qatar</p>
              </div>
              <button className="profile-edit-btn"><Edit2 size={14} /></button>
            </div>
          </div>

          <button className="profile-save-btn">Save Changes</button>
        </div>
      </div>
    </div>
  );
}
