/**
 * CommentManager - Admin can set/edit comments for each reaction category.
 * Uses the regex-based comment parser.
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Save, RotateCcw } from 'lucide-react';
import { parseComments } from '../utils/parsers';
import { getCommentsByCategory, setCommentsForCategory, type Comment } from '../utils/db';
import { useToast } from './Toast';

type Category = 'LOVE' | 'SAD' | 'CARE' | 'WOW' | 'GENERAL';

const CATEGORIES: { id: Category; label: string; emoji: string; color: string }[] = [
  { id: 'LOVE', label: 'Love', emoji: '❤️', color: '#e74c3c' },
  { id: 'SAD', label: 'Sad', emoji: '😢', color: '#3498db' },
  { id: 'CARE', label: 'Care', emoji: '🤗', color: '#2ecc71' },
  { id: 'WOW', label: 'Wow', emoji: '😮', color: '#f39c12' },
  { id: 'GENERAL', label: 'General', emoji: '💬', color: '#9b59b6' },
];

export default function CommentManager() {
  const [activeTab, setActiveTab] = useState<Category>('LOVE');
  const [textareas, setTextareas] = useState<Record<Category, string>>({
    LOVE: '', SAD: '', CARE: '', WOW: '', GENERAL: '',
  });
  const [savedCounts, setSavedCounts] = useState<Record<Category, number>>({
    LOVE: 0, SAD: 0, CARE: 0, WOW: 0, GENERAL: 0,
  });
  const { showToast } = useToast();

  // Load existing comments into textareas
  useEffect(() => {
    const newTextareas = { ...textareas };
    const newCounts = { ...savedCounts };
    for (const cat of CATEGORIES) {
      const comments = getCommentsByCategory(cat.id);
      newTextareas[cat.id] = comments.map((c: Comment) => c.text).join('\n');
      newCounts[cat.id] = comments.length;
    }
    setTextareas(newTextareas);
    setSavedCounts(newCounts);
  }, []);

  const handleSave = (category: Category) => {
    const raw = textareas[category];
    const parsed = parseComments(raw);
    setCommentsForCategory(category, parsed);
    setSavedCounts(prev => ({ ...prev, [category]: parsed.length }));
    showToast(`Saved ${parsed.length} comments for ${category}!`, 'success');
  };

  const handleSaveAll = () => {
    for (const cat of CATEGORIES) {
      const parsed = parseComments(textareas[cat.id]);
      setCommentsForCategory(cat.id, parsed);
      setSavedCounts(prev => ({ ...prev, [cat.id]: parsed.length }));
    }
    showToast('All comment categories saved!', 'success');
  };

  const activeCat = CATEGORIES.find(c => c.id === activeTab)!;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <MessageSquare size={20} style={{ color: 'var(--accent)' }} />
            <h3 className="text-lg font-bold">Comment Settings</h3>
          </div>
          <button
            onClick={handleSaveAll}
            className="btn-primary flex items-center gap-2 text-sm"
            style={{ backgroundColor: 'var(--success)' }}
          >
            <Save size={14} /> Save All
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
              style={{
                backgroundColor: activeTab === cat.id ? cat.color : 'var(--bg-secondary)',
                color: activeTab === cat.id ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${activeTab === cat.id ? cat.color : 'var(--border)'}`,
              }}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              <span className="px-1.5 py-0.5 rounded-full text-xs" style={{
                backgroundColor: activeTab === cat.id ? 'rgba(255,255,255,0.25)' : 'var(--bg-card)',
              }}>
                {savedCounts[cat.id]}
              </span>
            </button>
          ))}
        </div>

        {/* Active Category Editor */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          <label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>
            {activeCat.emoji} {activeCat.label} Comments — One per line. Numbering will be auto-stripped.
          </label>
          <textarea
            value={textareas[activeTab]}
            onChange={e => setTextareas(prev => ({ ...prev, [activeTab]: e.target.value }))}
            placeholder={`Enter ${activeCat.label} comments, one per line...\n\nExamples:\n১. অসাধারণ পোস্ট! ❤️\n২. অনেক ভালো লাগলো 💕\n3. দারুণ শেয়ার 🌟`}
            className="textarea-field mb-3"
            style={{ minHeight: '200px' }}
          />

          <div className="flex gap-3">
            <button
              onClick={() => handleSave(activeTab)}
              className="btn-primary flex items-center gap-2"
            >
              <Save size={16} /> Save {activeCat.label}
            </button>
            <button
              onClick={() => {
                const comments = getCommentsByCategory(activeTab);
                setTextareas(prev => ({ ...prev, [activeTab]: comments.map((c: Comment) => c.text).join('\n') }));
                showToast('Reset to saved version', 'info');
              }}
              className="px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
