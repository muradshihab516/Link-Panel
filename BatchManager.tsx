/**
 * BatchManager - Admin can paste raw text, preview parsed links,
 * and save them as a new batch to the database.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Trash2, Eye, Save, Package, Link2,
  CheckCircle, XCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { parseLinks, type ParsedLink } from '../utils/parsers';
import {
  getBatches, createBatch, addLinks, deleteBatch,
  getLinksByBatch, cleanupOldBatches, type Batch
} from '../utils/db';
import { useToast } from './Toast';

export default function BatchManager() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [rawText, setRawText] = useState('');
  const [batchName, setBatchName] = useState('');
  const [preview, setPreview] = useState<ParsedLink[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [expandedBatch, setExpandedBatch] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    refreshBatches();
    // Auto cleanup old batches
    const cleaned = cleanupOldBatches();
    if (cleaned > 0) {
      showToast(`Auto-cleaned ${cleaned} old batch(es)`, 'info');
    }
  }, []);

  const refreshBatches = () => setBatches(getBatches());

  // Parse & preview the raw input
  const handlePreview = () => {
    if (!rawText.trim()) {
      showToast('Please paste some link data first', 'error');
      return;
    }
    const parsed = parseLinks(rawText);
    if (parsed.length === 0) {
      showToast('Could not parse any links. Check format.', 'error');
      return;
    }
    setPreview(parsed);
    setShowPreview(true);
    showToast(`Parsed ${parsed.length} links`, 'info');
  };

  // Save the previewed batch to DB
  const handleSave = () => {
    if (preview.length === 0) return;
    const name = batchName.trim() || `Batch ${new Date().toLocaleDateString()}`;
    const batch = createBatch(name);
    addLinks(batch.id, preview);
    showToast(`Batch "${name}" saved with ${preview.length} links!`, 'success');
    setRawText('');
    setBatchName('');
    setPreview([]);
    setShowPreview(false);
    refreshBatches();
  };

  // Delete a batch
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete batch "${name}"? This cannot be undone.`)) {
      deleteBatch(id);
      showToast(`Deleted: ${name}`, 'info');
      refreshBatches();
    }
  };

  return (
    <div className="space-y-6">
      {/* ---- Upload Section ---- */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Upload size={20} style={{ color: 'var(--accent)' }} />
          <h3 className="text-lg font-bold">Upload New Batch</h3>
        </div>

        <input
          type="text"
          value={batchName}
          onChange={e => setBatchName(e.target.value)}
          placeholder="Batch name (optional)"
          className="input-field mb-3"
        />

        <textarea
          value={rawText}
          onChange={e => setRawText(e.target.value)}
          placeholder={`Paste raw link data here...\n\nExample formats:\n🪷 Receipt No: 57 📌 (নেই — Skipped)\nReceipt No: 58 📌 https://facebook.com/post/123 (LOVE)\n59. https://facebook.com/post/456 (SAD)\n60. https://facebook.com/post/789 (CARE)`}
          className="textarea-field mb-3"
          style={{ minHeight: '160px' }}
        />

        <div className="flex gap-3">
          <button onClick={handlePreview} className="btn-primary flex items-center gap-2">
            <Eye size={16} /> Preview
          </button>
          {showPreview && preview.length > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleSave}
              className="btn-primary flex items-center gap-2"
              style={{ backgroundColor: 'var(--success)' }}
            >
              <Save size={16} /> Save Batch ({preview.length} links)
            </motion.button>
          )}
        </div>
      </div>

      {/* ---- Preview Table ---- */}
      <AnimatePresence>
        {showPreview && preview.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card overflow-hidden"
          >
            <h4 className="text-md font-bold mb-3 flex items-center gap-2">
              <Eye size={16} style={{ color: 'var(--accent)' }} />
              Preview ({preview.length} links)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className="py-2 px-3 text-left font-semibold" style={{ color: 'var(--text-secondary)' }}>#</th>
                    <th className="py-2 px-3 text-left font-semibold" style={{ color: 'var(--text-secondary)' }}>Post</th>
                    <th className="py-2 px-3 text-left font-semibold" style={{ color: 'var(--text-secondary)' }}>Type</th>
                    <th className="py-2 px-3 text-left font-semibold" style={{ color: 'var(--text-secondary)' }}>Status</th>
                    <th className="py-2 px-3 text-left font-semibold" style={{ color: 'var(--text-secondary)' }}>URL</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((link, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td className="py-2 px-3" style={{ color: 'var(--text-secondary)' }}>{i + 1}</td>
                      <td className="py-2 px-3 font-mono">{link.post_number}</td>
                      <td className="py-2 px-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'white',
                            opacity: 0.9,
                          }}
                        >
                          {link.instruction}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        {link.status === 'ACTIVE' ? (
                          <span className="flex items-center gap-1 text-green-400">
                            <CheckCircle size={14} /> Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-yellow-400">
                            <XCircle size={14} /> Skip
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 max-w-[200px] truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {link.url || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Existing Batches ---- */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Package size={20} style={{ color: 'var(--accent)' }} />
          <h3 className="text-lg font-bold">Existing Batches ({batches.length})</h3>
        </div>

        {batches.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            No batches yet. Upload one above!
          </p>
        ) : (
          <div className="space-y-2">
            {batches.map(batch => {
              const links = getLinksByBatch(batch.id);
              const activeCount = links.filter(l => l.status === 'ACTIVE').length;
              const isExpanded = expandedBatch === batch.id;

              return (
                <motion.div
                  key={batch.id}
                  layout
                  className="rounded-xl overflow-hidden"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div className="flex items-center justify-between p-3">
                    <button
                      onClick={() => setExpandedBatch(isExpanded ? null : batch.id)}
                      className="flex items-center gap-3 flex-1 text-left"
                    >
                      <Package size={16} style={{ color: 'var(--accent)' }} />
                      <div>
                        <p className="font-semibold text-sm">{batch.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {links.length} links · {activeCount} active ·{' '}
                          {new Date(batch.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(batch.id, batch.name)}
                      className="p-2 rounded-lg hover:bg-red-500/20 transition-colors text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 pb-3">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                  <th className="py-1.5 px-2 text-left" style={{ color: 'var(--text-secondary)' }}>Post#</th>
                                  <th className="py-1.5 px-2 text-left" style={{ color: 'var(--text-secondary)' }}>Type</th>
                                  <th className="py-1.5 px-2 text-left" style={{ color: 'var(--text-secondary)' }}>Status</th>
                                  <th className="py-1.5 px-2 text-left" style={{ color: 'var(--text-secondary)' }}>URL</th>
                                </tr>
                              </thead>
                              <tbody>
                                {links.map(link => (
                                  <tr key={link.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td className="py-1.5 px-2 font-mono">{link.post_number}</td>
                                    <td className="py-1.5 px-2">
                                      <span className="px-1.5 py-0.5 rounded text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'white' }}>
                                        {link.instruction}
                                      </span>
                                    </td>
                                    <td className="py-1.5 px-2">
                                      <span className={link.status === 'ACTIVE' ? 'text-green-400' : 'text-yellow-400'}>
                                        {link.status === 'ACTIVE' ? '✓' : '⏭'}  {link.status}
                                      </span>
                                    </td>
                                    <td className="py-1.5 px-2 max-w-[150px] truncate" style={{ color: 'var(--text-secondary)' }}>
                                      {link.url ? (
                                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline" style={{ color: 'var(--accent)' }}>
                                          <Link2 size={10} /> Open
                                        </a>
                                      ) : '—'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
