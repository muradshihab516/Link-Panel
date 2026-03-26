/**
 * LocalStorage-based database layer.
 * Simulates SQLite + Sequelize ORM for client-side operation.
 */

// ---- Types ----
export interface Batch {
  id: string;
  name: string;
  created_at: string;
}

export interface Link {
  id: string;
  batch_id: string;
  post_number: number;
  url: string;
  instruction: string; // LOVE, SAD, CARE, WOW, GENERAL
  status: 'ACTIVE' | 'SKIP';
}

export interface Comment {
  id: string;
  category: 'LOVE' | 'SAD' | 'CARE' | 'WOW' | 'GENERAL';
  text: string;
}

// ---- Keys ----
const BATCHES_KEY = 'slb_batches';
const LINKS_KEY = 'slb_links';
const COMMENTS_KEY = 'slb_comments';
const ADMIN_PASS_KEY = 'slb_admin_pass';

// ---- Helpers ----
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getItem<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setItem<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ---- Batch CRUD ----
export function getBatches(): Batch[] {
  return getItem<Batch>(BATCHES_KEY).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function createBatch(name: string): Batch {
  const batches = getItem<Batch>(BATCHES_KEY);
  const batch: Batch = {
    id: generateId(),
    name,
    created_at: new Date().toISOString(),
  };
  batches.push(batch);
  setItem(BATCHES_KEY, batches);
  return batch;
}

export function deleteBatch(id: string): void {
  const batches = getItem<Batch>(BATCHES_KEY).filter(b => b.id !== id);
  setItem(BATCHES_KEY, batches);
  // Also delete associated links
  const links = getItem<Link>(LINKS_KEY).filter(l => l.batch_id !== id);
  setItem(LINKS_KEY, links);
}

// ---- Link CRUD ----
export function getLinksByBatch(batchId: string): Link[] {
  return getItem<Link>(LINKS_KEY)
    .filter(l => l.batch_id === batchId)
    .sort((a, b) => a.post_number - b.post_number);
}

export function addLinks(batchId: string, links: Omit<Link, 'id' | 'batch_id'>[]): void {
  const existing = getItem<Link>(LINKS_KEY);
  const newLinks = links.map(l => ({
    ...l,
    id: generateId(),
    batch_id: batchId,
  }));
  setItem(LINKS_KEY, [...existing, ...newLinks]);
}

export function deleteLink(id: string): void {
  const links = getItem<Link>(LINKS_KEY).filter(l => l.id !== id);
  setItem(LINKS_KEY, links);
}

// ---- Comment CRUD ----
export function getComments(): Comment[] {
  return getItem<Comment>(COMMENTS_KEY);
}

export function getCommentsByCategory(category: string): Comment[] {
  return getItem<Comment>(COMMENTS_KEY).filter(c => c.category === category);
}

export function setCommentsForCategory(category: Comment['category'], texts: string[]): void {
  const existing = getItem<Comment>(COMMENTS_KEY).filter(c => c.category !== category);
  const newComments: Comment[] = texts.map(text => ({
    id: generateId(),
    category,
    text,
  }));
  setItem(COMMENTS_KEY, [...existing, ...newComments]);
}

// ---- Admin Auth ----
export function getAdminPassword(): string {
  return localStorage.getItem(ADMIN_PASS_KEY) || 'admin123';
}

export function setAdminPassword(pass: string): void {
  localStorage.setItem(ADMIN_PASS_KEY, pass);
}

// ---- Auto Cleanup (7-day rule) ----
export function cleanupOldBatches(): number {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const batches = getItem<Batch>(BATCHES_KEY);
  const oldBatchIds = batches
    .filter(b => b.created_at < sevenDaysAgo)
    .map(b => b.id);

  if (oldBatchIds.length === 0) return 0;

  // Remove old batches
  const remainingBatches = batches.filter(b => !oldBatchIds.includes(b.id));
  setItem(BATCHES_KEY, remainingBatches);

  // Remove associated links
  const links = getItem<Link>(LINKS_KEY).filter(l => !oldBatchIds.includes(l.batch_id));
  setItem(LINKS_KEY, links);

  return oldBatchIds.length;
}

// ---- Get active batches (those with links) ----
export function getActiveBatches(): Batch[] {
  const batches = getBatches();
  const links = getItem<Link>(LINKS_KEY);
  const batchIdsWithLinks = new Set(links.map(l => l.batch_id));
  return batches.filter(b => batchIdsWithLinks.has(b.id));
}
