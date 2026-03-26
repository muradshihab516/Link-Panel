/**
 * Support Link Box — Main Application Entry
 * Full-stack-style web app built with React, Tailwind, Framer Motion.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Shield, Users, Heart } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/Toast';
import ThemeSwitcher from './components/ThemeSwitcher';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import MemberPanel from './components/MemberPanel';
import LinkBox from './components/LinkBox';
import { seedIfEmpty } from './utils/seed';
import { cleanupOldBatches } from './utils/db';
import { useProgress } from './hooks/useProgress';

// Define screen types
type Screen = 'home' | 'admin-login' | 'admin' | 'member' | 'linkbox';

function AppContent() {
  const [screen, setScreen] = useState<Screen>('home');
  const [linkboxUser, setLinkboxUser] = useState('');
  const [linkboxBatch, setLinkboxBatch] = useState('');
  const { clearSession } = useProgress();

  // Initialize: seed data and run cleanup
  useEffect(() => {
    seedIfEmpty();
    cleanupOldBatches();
  }, []);

  const handleMemberStart = (userName: string, batchId: string) => {
    setLinkboxUser(userName);
    setLinkboxBatch(batchId);
    setScreen('linkbox');
  };

  const handleLinkboxExit = () => {
    clearSession();
    setScreen('member');
  };

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* ---- Top Navigation Bar ---- */}
      <nav
        className="sticky top-0 z-50 backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(0,0,0,0.5)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => { setScreen('home'); }}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Link2 size={18} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold leading-tight">Support Link Box</h1>
              <p className="text-[10px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                Link Management System
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {screen !== 'home' && screen !== 'admin-login' && (
              <button
                onClick={() => setScreen('home')}
                className="px-3 py-2 rounded-xl text-xs font-medium transition-all"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                Home
              </button>
            )}
            <ThemeSwitcher />
          </div>
        </div>
      </nav>

      {/* ---- Main Content Area ---- */}
      <main className="max-w-4xl mx-auto py-6 pb-20">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <HomeScreen
              key="home"
              onAdmin={() => setScreen('admin-login')}
              onMember={() => setScreen('member')}
            />
          )}

          {screen === 'admin-login' && (
            <AdminLogin
              key="admin-login"
              onLogin={() => setScreen('admin')}
              onBack={() => setScreen('home')}
            />
          )}

          {screen === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-4"
            >
              <AdminPanel onLogout={() => setScreen('home')} />
            </motion.div>
          )}

          {screen === 'member' && (
            <motion.div
              key="member"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MemberPanel onStart={handleMemberStart} />
            </motion.div>
          )}

          {screen === 'linkbox' && (
            <motion.div
              key="linkbox"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <LinkBox
                userName={linkboxUser}
                batchId={linkboxBatch}
                onExit={handleLinkboxExit}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ---- Footer ---- */}
      <footer
        className="fixed bottom-0 left-0 right-0 py-3 text-center text-xs"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          color: 'var(--text-secondary)',
        }}
      >
        <p className="flex items-center justify-center gap-1">
          Made with <Heart size={12} style={{ color: 'var(--accent)' }} /> Support Link Box v1.0
        </p>
      </footer>
    </div>
  );
}

/** Home Screen - Landing page with two main actions */
function HomeScreen({
  onAdmin,
  onMember,
}: {
  onAdmin: () => void;
  onMember: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center min-h-[70vh] px-4"
    >
      {/* Hero Section */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-2xl"
        style={{
          background: `linear-gradient(135deg, var(--accent), var(--accent-hover))`,
        }}
      >
        <Link2 size={40} className="text-white" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-3xl sm:text-4xl font-extrabold mb-3 text-center"
      >
        Support Link Box
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center max-w-md mb-10 leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        Manage support links and comments with ease. Copy, comment, and navigate through
        batches in a beautiful, organized workflow.
      </motion.p>

      {/* Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onMember}
          className="card text-left group cursor-pointer"
          style={{ borderColor: 'var(--accent)' }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{
                background: `linear-gradient(135deg, var(--accent), var(--accent-hover))`,
              }}
            >
              <Users size={26} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1">Member Panel</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Start your link box session. Browse links, copy comments, and support posts.
              </p>
            </div>
          </div>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAdmin}
          className="card text-left group cursor-pointer"
        >
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '2px solid var(--border)',
              }}
            >
              <Shield size={26} style={{ color: 'var(--accent)' }} />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-1">Admin Panel</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Manage batches, upload links, configure comments, and app settings.
              </p>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-lg"
      >
        {[
          { emoji: '📦', label: 'Batch System' },
          { emoji: '🎨', label: '5 Themes' },
          { emoji: '📋', label: 'Smart Parser' },
          { emoji: '💾', label: 'Auto Save' },
        ].map((feat, i) => (
          <motion.div
            key={feat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 + i * 0.1 }}
            className="text-center p-3 rounded-xl"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border)',
            }}
          >
            <span className="text-2xl block mb-1">{feat.emoji}</span>
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {feat.label}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

/** Root App with providers */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ThemeProvider>
  );
}
