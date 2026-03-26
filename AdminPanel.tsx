/**
 * AdminPanel - Tabbed interface for Batch Manager, Comment Settings, and Admin Settings.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, MessageSquare, Settings, LogOut, Key, Save } from 'lucide-react';
import BatchManager from './BatchManager';
import CommentManager from './CommentManager';
import { getAdminPassword, setAdminPassword } from '../utils/db';
import { useToast } from './Toast';

type Tab = 'batches' | 'comments' | 'settings';

interface Props {
  onLogout: () => void;
}

export default function AdminPanel({ onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('batches');

  const tabs: { id: Tab; label: string; icon: typeof Package }[] = [
    { id: 'batches', label: 'Batches', icon: Package },
    { id: 'comments', label: 'Comments', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div>
      {/* Tab Navigation */}
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap"
                style={{
                  backgroundColor: activeTab === tab.id ? 'var(--accent)' : 'var(--bg-card)',
                  color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                  border: `1px solid ${activeTab === tab.id ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            color: '#e74c3c',
          }}
        >
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === 'batches' && <BatchManager />}
        {activeTab === 'comments' && <CommentManager />}
        {activeTab === 'settings' && <AdminSettings />}
      </motion.div>
    </div>
  );
}

/** Admin Settings sub-component */
function AdminSettings() {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const { showToast } = useToast();

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const correct = getAdminPassword();
    if (currentPass !== correct) {
      showToast('Current password is incorrect', 'error');
      return;
    }
    if (newPass.length < 4) {
      showToast('New password must be at least 4 characters', 'error');
      return;
    }
    setAdminPassword(newPass);
    setCurrentPass('');
    setNewPass('');
    showToast('Password updated successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Key size={20} style={{ color: 'var(--accent)' }} />
          <h3 className="text-lg font-bold">Change Admin Password</h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
          <div>
            <label className="text-sm mb-1 block" style={{ color: 'var(--text-secondary)' }}>
              Current Password
            </label>
            <input
              type="password"
              value={currentPass}
              onChange={e => setCurrentPass(e.target.value)}
              className="input-field"
              placeholder="Enter current password"
            />
          </div>
          <div>
            <label className="text-sm mb-1 block" style={{ color: 'var(--text-secondary)' }}>
              New Password
            </label>
            <input
              type="password"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="input-field"
              placeholder="Enter new password"
            />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Save size={16} /> Update Password
          </button>
        </form>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Settings size={20} style={{ color: 'var(--accent)' }} />
          <h3 className="text-lg font-bold">App Information</h3>
        </div>
        <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <p>📦 <strong>Support Link Box</strong> v1.0</p>
          <p>🗄️ Storage: LocalStorage (Client-side)</p>
          <p>🧹 Auto-cleanup: Batches older than 7 days are auto-deleted</p>
          <p>🎨 Themes: 5 built-in themes available</p>
          <p>📱 Responsive: Mobile-first design</p>
        </div>
      </div>
    </div>
  );
}
