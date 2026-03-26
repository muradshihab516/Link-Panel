/**
 * MemberPanel - Entry screen for members.
 * Enter name -> Select batch -> Start the Link Box.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Package, ArrowRight, Play, RotateCcw } from 'lucide-react';
import { getActiveBatches, type Batch } from '../utils/db';
import { useProgress } from '../hooks/useProgress';
import { useToast } from './Toast';

interface Props {
  onStart: (userName: string, batchId: string) => void;
}

export default function MemberPanel({ onStart }: Props) {
  const [step, setStep] = useState<'name' | 'batch'>('name');
  const [userName, setUserName] = useState('');
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const { progress, clearSession } = useProgress();
  const { showToast } = useToast();

  useEffect(() => {
    setBatches(getActiveBatches());
  }, []);

  // If there's a saved session, show resume option
  const hasSavedSession = progress !== null;

  const handleResume = () => {
    if (progress) {
      onStart(progress.userName, progress.batchId);
    }
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      showToast('Please enter your name', 'error');
      return;
    }
    setStep('batch');
  };

  const handleStart = () => {
    if (!selectedBatch) {
      showToast('Please select a batch', 'error');
      return;
    }
    onStart(userName.trim(), selectedBatch);
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-md"
      >
        {/* Resume Session Card */}
        <AnimatePresence mode="wait">
          {hasSavedSession && step === 'name' && (
            <motion.div
              key="resume"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 rounded-xl"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--accent)',
              }}
            >
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--accent)' }}>
                📋 You have an unfinished session!
              </p>
              <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                User: <strong>{progress?.userName}</strong> · Link #{(progress?.currentIndex || 0) + 1}
              </p>
              <div className="flex gap-2">
                <button onClick={handleResume} className="btn-primary flex items-center gap-2 text-sm flex-1">
                  <Play size={14} /> Resume
                </button>
                <button
                  onClick={() => { clearSession(); showToast('Session cleared', 'info'); }}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <RotateCcw size={14} /> New
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {step === 'name' ? (
            <motion.div
              key="nameStep"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent)', opacity: 0.9 }}
                >
                  <User size={22} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Welcome!</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Enter your name to get started
                  </p>
                </div>
              </div>

              <form onSubmit={handleNameSubmit}>
                <input
                  type="text"
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  placeholder="Your name"
                  className="input-field mb-4"
                  autoFocus
                />
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  Continue <ArrowRight size={16} />
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="batchStep"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent)', opacity: 0.9 }}
                >
                  <Package size={22} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Hi, {userName}! 👋</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Select an active batch
                  </p>
                </div>
              </div>

              {batches.length === 0 ? (
                <div className="text-center py-8">
                  <Package size={40} style={{ color: 'var(--text-secondary)' }} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    No active batches available. <br />Please contact admin.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
                  {batches.map(batch => (
                    <button
                      key={batch.id}
                      onClick={() => setSelectedBatch(batch.id)}
                      className="w-full p-3 rounded-xl text-left transition-all flex items-center gap-3"
                      style={{
                        backgroundColor: selectedBatch === batch.id ? 'var(--accent)' : 'var(--bg-secondary)',
                        color: selectedBatch === batch.id ? 'white' : 'var(--text-primary)',
                        border: `1px solid ${selectedBatch === batch.id ? 'var(--accent)' : 'var(--border)'}`,
                      }}
                    >
                      <Package size={16} />
                      <div>
                        <p className="font-medium text-sm">{batch.name}</p>
                        <p className="text-xs opacity-70">
                          {new Date(batch.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('name')}
                  className="flex-1 px-4 py-2.5 rounded-xl font-medium transition-all"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Back
                </button>
                {batches.length > 0 && (
                  <button
                    onClick={handleStart}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    <Play size={16} /> Start
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
