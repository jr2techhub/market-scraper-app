import { useState } from 'react';
import { User, Mail, Key, Bell, Shield, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './SettingsView.scss';

const SettingsView = () => {
  const { user, updateProfile, changePassword, loading } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [notifications, setNotifications] = useState(() => ({
    errors: true,
    weekly: false,
    product: false,
  }));

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    const result = await updateProfile(profile);
    setProfileMsg(
      result.success
        ? { type: 'success', text: 'Profile saved successfully' }
        : { type: 'error', text: result.error }
    );
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg(null);
    if (pwd.next !== pwd.confirm) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    const result = await changePassword(pwd.current, pwd.next);
    if (result.success) {
      setPwd({ current: '', next: '', confirm: '' });
      setPwdMsg({ type: 'success', text: 'Password updated successfully' });
    } else {
      setPwdMsg({ type: 'error', text: result.error });
    }
  };

  const toggleNotification = (key) =>
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="settings-view">
      <div className="page-header">
        <h1 className="page-title">Account Settings</h1>
        <p className="page-subtitle">Manage your account preferences and security</p>
      </div>

      <div className="settings-grid">
        {/* Profile Section */}
        <div className="settings-card">
          <div className="card-header">
            <User size={20} />
            <h3 className="card-title">Profile Information</h3>
          </div>
          <form className="card-content" onSubmit={handleSaveProfile}>
            {profileMsg && (
              <div className={profileMsg.type === 'success' ? 'success-message' : 'error-message'}>
                {profileMsg.type === 'success' && <CheckCircle2 size={16} />} {profileMsg.text}
              </div>
            )}
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Security Section */}
        <div className="settings-card">
          <div className="card-header">
            <Shield size={20} />
            <h3 className="card-title">Security</h3>
          </div>
          <form className="card-content" onSubmit={handleChangePassword}>
            {pwdMsg && (
              <div className={pwdMsg.type === 'success' ? 'success-message' : 'error-message'}>
                {pwdMsg.text}
              </div>
            )}
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                value={pwd.current}
                onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={pwd.next}
                onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                placeholder="Minimum 6 characters"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={pwd.confirm}
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Notifications Section */}
        <div className="settings-card">
          <div className="card-header">
            <Bell size={20} />
            <h3 className="card-title">Notifications</h3>
          </div>
          <div className="card-content">
            {[
              { key: 'errors', label: 'Scrape failure alerts', },
              { key: 'weekly', label: 'Weekly summary report', icon: Mail },
              { key: 'product', label: 'Product updates', icon: Key },
            ].map(({ key, label }) => (
              <label key={key} className="toggle-row">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={notifications[key]}
                  onChange={() => toggleNotification(key)}
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
