/**
 * LinkBox - The main link navigation card for members.
 * Shows links one at a time with comment buttons, progress bar, and slide animations.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, SkipForward, ExternalLink,
  Copy, CheckCircle, XCircle, AlertTriangle, Trophy,
  ArrowLeft, Hash
} from 'lucide-react';
import { getLinksByBatch, getCommentsByCategory, type Link } from '../utils/db';
import { pickRandomComments } from '../utils/parsers';
import { useProgress } from '../hooks/useProgress';
import { useToast } from './Toast';

interface Props {
  userName: string;
  batchId: string;
  onExit: () => void;
}

// Instruction type metadata
const INSTRUCTION_META: Record<string, { emoji: string; label: string; color: string }> = {
  LOVE: { emoji: '❤️', label: 'Reaction: LOVE', color: '#e74c3c' },
  SAD: { emoji: '😢', label: 'Reaction: SAD', color: '#3498db' },
  CARE: { emoji: '🤗', label: 'Reaction: CARE', color: '#2ecc71' },
  WOW: { emoji: '😮', label: 'Reaction: WOW', color: '#f39c12' },
  HAHA: { emoji: '😂', label: 'Reaction: HAHA', color: '#e67e22' },
  ANGRY: { emoji: '😡', label: 'Reaction: ANGRY', color: '#c0392b' },
  GENERAL: { emoji: '💬', label: 'Comment', color: '#9b59b6' },
};

// Slide animation variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
};

export default function LinkBox({ userName, batchId, onExit }: Props) {
  const [links, setLinks] = useState<Link[]>([]);
  const [direction, setDirection] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const { progress, startSession, updateIndex } = useProgress();
  const { showToast } = useToast();

  const currentIndex = progress?.currentIndex ?? 0;

  // Load links and initialize session
  useEffect(() => {
    const batchLinks = getLinksByBatch(batchId);
    setLinks(batchLinks);

    // Start or resume session
    if (!progress || progress.batchId !== batchId) {
      startSession(userName, batchId);
    }
  }, [batchId]);

  // Current link
  const currentLink = links[currentIndex];
  const totalLinks = links.length;

  // Get random comments for current link's instruction category
  const randomComments = useMemo(() => {
    if (!currentLink || currentLink.status === 'SKIP') return [];
    const category = currentLink.instruction || 'GENERAL';
    const pool = getCommentsByCategory(category).map(c => c.text);
    // Also add GENERAL comments as fallback
    if (category !== 'GENERAL') {
      const generalPool = getCommentsByCategory('GENERAL').map(c => c.text);
      pool.push(...generalPool);
    }
    return pickRandomComments(pool, 7);
  }, [currentLink?.id, currentIndex]);

  // Navigation handlers
  const goNext = useCallback(() => {
    if (currentIndex < totalLinks - 1) {
      setDirection(1);
      updateIndex(currentIndex + 1);
    } else {
      setFinished(true);
      showToast('🎉 Batch Finished! Great work!', 'success');
    }
  }, [currentIndex, totalLinks, updateIndex]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      updateIndex(currentIndex - 1);
      setFinished(false);
    }
  }, [currentIndex, updateIndex]);

  // Copy comment and open link
  const handleCommentClick = async (comment: string) => {
    try {
      await navigator.clipboard.writeText(comment);
      setCopiedId(comment);
      showToast('📋 Copied to clipboard!', 'success');
      setTimeout(() => setCopiedId(null), 2000);

      // Open the link in new tab
      if (currentLink?.url) {
        window.open(currentLink.url, '_blank');
      }
    } catch {
      // Fallback copy method
      const textarea = document.createElement('textarea');
      textarea.value = comment;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(comment);
      showToast('📋 Copied!', 'success');
      setTimeout(() => setCopiedId(null), 2000);
      if (currentLink?.url) {
        window.open(currentLink.url, '_blank');
      }
    }
  };

  // Progress percentage
  const progressPercent = totalLinks > 0 ? ((currentIndex + 1) / totalLinks) * 100 : 0;

  // Get instruction meta
  const instrMeta = currentLink ? (INSTRUCTION_META[currentLink.instruction] || INSTRUCTION_META['GENERAL']) : INSTRUCTION_META['GENERAL'];

  if (totalLinks === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="card text-center max-w-md w-full">
          <AlertTriangle size={48} className="mx-auto mb-4" style={{ color: 'var(--warning)' }} />
          <h2 className="text-xl font-bold mb-2">No Links Found</h2>
          <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
            This batch doesn't have any links yet.
          </p>
          <button onClick={onExit} className="btn-primary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Finished screen
  if (finished) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card text-center max-w-md w-full"
        >
          <motion.div
            initial={{ rotate: -20, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', damping: 10, stiffness: 200 }}
          >
            <Trophy size={64} className="mx-auto mb-4" style={{ color: 'var(--accent)' }} />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Batch Complete! 🎉</h2>
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
            Great job, <strong>{userName}</strong>!
          </p>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            You've gone through all {totalLinks} links.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={goPrev} className="px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <ChevronLeft size={16} /> Go Back
            </button>
            <button onClick={onExit} className="btn-primary flex items-center gap-2">
              Exit <ArrowLeft size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
          }}
        >
          <ArrowLeft size={14} /> Exit
        </button>
        <div className="text-center">
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Hi, {userName}
          </p>
          <p className="text-sm font-bold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
            <Hash size={14} />
            Link {currentIndex + 1} of {totalLinks}
          </p>
        </div>
        <div className="w-16" />
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div
          className="w-full h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <p className="text-xs mt-1 text-right" style={{ color: 'var(--text-secondary)' }}>
          {Math.round(progressPercent)}% complete
        </p>
      </div>

      {/* Navigation Card with Slide Animation */}
      <div className="relative overflow-hidden" style={{ minHeight: '360px' }}>
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="card"
          >
            {/* Instruction Badge */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span
                  className="px-3 py-1.5 rounded-xl text-sm font-bold flex items-center gap-2"
                  style={{ backgroundColor: instrMeta.color, color: 'white' }}
                >
                  <span className="text-base">{instrMeta.emoji}</span>
                  {instrMeta.label}
                </span>
              </div>
              <span
                className="px-2 py-1 rounded-lg text-xs font-mono"
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
              >
                Post #{currentLink.post_number}
              </span>
            </div>

            {currentLink.status === 'SKIP' ? (
              /* ---- SKIP Card ---- */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <div
                  className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                  style={{ backgroundColor: 'var(--skip-bg)' }}
                >
                  <XCircle size={40} style={{ color: 'var(--warning)' }} />
                </div>
                <h3 className="text-lg font-bold mb-1">Link Unavailable</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  This link was marked as skipped (নেই).
                </p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                  Click Next to continue →
                </p>
              </motion.div>
            ) : (
              /* ---- ACTIVE Card ---- */
              <div>
                {/* Direct link button */}
                <a
                  href={currentLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl mb-4 text-sm font-medium transition-all hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    color: 'var(--accent)',
                  }}
                >
                  <ExternalLink size={14} />
                  <span className="truncate flex-1">{currentLink.url}</span>
                </a>

                {/* Comment Buttons */}
                <p className="text-xs mb-3 font-medium" style={{ color: 'var(--text-secondary)' }}>
                  👇 Tap a comment to copy & open link:
                </p>
                <div className="space-y-2">
                  {randomComments.map((comment, i) => (
                    <motion.button
                      key={`${currentIndex}-${i}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => handleCommentClick(comment)}
                      className="w-full text-left px-4 py-3 rounded-xl text-sm transition-all active:scale-[0.98] flex items-center gap-3"
                      style={{
                        backgroundColor: copiedId === comment ? 'var(--success)' : 'var(--bg-secondary)',
                        border: `1px solid ${copiedId === comment ? 'var(--success)' : 'var(--border)'}`,
                        color: copiedId === comment ? 'white' : 'var(--text-primary)',
                      }}
                    >
                      {copiedId === comment ? (
                        <CheckCircle size={16} className="flex-shrink-0" />
                      ) : (
                        <Copy size={14} className="flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                      )}
                      <span className="flex-1 leading-relaxed">{comment}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-6 gap-3">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all disabled:opacity-30"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
          }}
        >
          <ChevronLeft size={18} /> Prev
        </button>

        {currentLink?.status === 'SKIP' && (
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all"
            style={{
              backgroundColor: 'var(--warning)',
              color: 'white',
            }}
          >
            <SkipForward size={18} /> Skip
          </button>
        )}

        <button
          onClick={goNext}
          className="btn-primary flex items-center gap-2 px-5 py-3"
        >
          Next <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
