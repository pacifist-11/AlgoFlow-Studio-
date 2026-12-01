/* eslint-disable */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import './index.css';
import { getFullCodeTemplate } from './codeTemplates.js';
import SortSearchVisualizer from './SortSearchVisualizer.jsx';
import GeneralDSVisualizer from './GeneralDSVisualizer.jsx';
import GraphVisualizer from './GraphVisualizer.jsx';
import CodeRunnerModal from './CodeRunnerModal.jsx';
import DPGreedyVisualizer from './DPGreedyVisualizer.jsx';
import PatternsVisualizer from './PatternsVisualizer.jsx';
import DSANotesVisualizer from './DSANotesVisualizer.jsx';
import DSAStudyVisualizer from './DSAStudyVisualizer.jsx';
import DSASumsVisualizer from './DSASumsVisualizer.jsx';
import NumberedCodeViewer from './NumberedCodeViewer.jsx';
import Beginner101Visualizer from './beginners/Beginner101Visualizer.jsx';
import FloatingAiBot from './airag/FloatingAiBot.jsx';
import AiRagMentorStudio from './airag/AiRagMentorStudio.jsx';
import { setScreenContext } from './screenContext.js';
import { checkRestrictedWords, findAllRestrictedWords } from './airag/restrictedWords.js';
import { isLineDebuggerSupported } from './languageUtils.js';
import GoogleConnectModal from './auth/GoogleConnectModal.jsx';
import UserProfileBadge from './auth/UserProfileBadge.jsx';
import { 
  getActiveUser, 
  hasSeenOnboarding, 
  logoutUser, 
  loadUserChatMessages, 
  saveUserChatMessages 
} from './auth/userAuthService.js';

// Allman brace formatter for code display
const toAllman = code => {
  if (!code) return '';
  const lines = code.split('\n');
  const out = [];
  for (const line of lines) {
    const t = line.trimEnd();
    if (t.endsWith('{') && t.trim() !== '{' && !t.trim().startsWith('//') && !t.trim().startsWith('*')) {
      const indent = line.match(/^(\s*)/)[1];
      const body = t.slice(0, -1).trimEnd();
      if (body.trim().length > 0) { out.push(body); out.push(indent + '{'); continue; }
    }
    out.push(line);
  }
  return out.join('\n');
};
import TopicInfoModal from './TopicInfoModal.jsx';

// ─── Safe LocalStorage Helper ────────────────────────────────────────────────
const safeLocalStorage = {
  getItem: (key) => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, val) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, val);
      }
    } catch {}
  },
  removeItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(key);
      }
    } catch {}
  }
};

// ─── Tree Node ───────────────────────────────────────────────────────────────
class TreeNode {
  static idCounter = 0;
  constructor(value) {
    this.id = ++TreeNode.idCounter;
    this.value = value;
    this.keys   = value !== undefined ? [value] : [];
    this.children = [];
    this.left  = null;
    this.right = null;
    this.x = 0; this.y = 0;
    this.height = 1;
    this.leaf   = true;
    this.range  = '';
    this.sum    = 0;
    this._color = null;
    this.bitRep = null;
    this.index  = null;
  }
}

const cloneTree = (node) => {
  if (!node) return null;
  const n = new TreeNode(node.value);
  n.id    = node.id;
  n.left  = cloneTree(node.left);
  n.right = cloneTree(node.right);
  n.x = node.x; n.y = node.y;
  n.height   = node.height;
  n.keys     = node.keys     ? [...node.keys]               : [];
  n.children = node.children ? node.children.map(cloneTree) : [];
  n.leaf   = node.leaf;
  n.range  = node.range;
  n.sum    = node.sum;
  n._color = node._color;
  n.bitRep = node.bitRep;
  n.index  = node.index;
  return n;
};

const highlightLogText = (text) => {
  if (!text) return '';
  const str = String(text);
  const lower = str.toLowerCase();
  
  if (
    lower.includes('root full') ||
    lower.includes('split') ||
    lower.includes('imbalance') ||
    lower.includes('rotate') ||
    lower.includes('rotation') ||
    lower.includes('delete') ||
    lower.includes('deleted') ||
    lower.includes('remove') ||
    lower.includes('removed') ||
    lower.includes('pop') ||
    lower.includes('popped') ||
    lower.includes('mismatch') ||
    lower.includes('⚡')
  ) {
    const regex = /(\b\d+(?:\.\d+)?\b)/g;
    const parts = str.split(regex);
    return (
      <span style={{ color: 'var(--danger, #ef4444)', fontWeight: 'bold' }}>
        {parts.map((p, i) => 
          regex.test(p) ? <span key={i} style={{ color: 'var(--warning, #d97706)' }}>{p}</span> : p
        )}
      </span>
    );
  }
  
  if (
    lower.includes('inserted') ||
    lower.includes('insert(') ||
    lower.includes('insert ') ||
    lower.includes('create node') ||
    lower.includes('success') ||
    lower.includes('match') ||
    lower.includes('completed') ||
    lower.includes('done') ||
    lower.includes('✦') ||
    lower.includes('✓') ||
    lower.includes('✅')
  ) {
    const regex = /(\b\d+(?:\.\d+)?\b)/g;
    const parts = str.split(regex);
    return (
      <span style={{ color: 'var(--success, #10b981)', fontWeight: 'bold' }}>
        {parts.map((p, i) => 
          regex.test(p) ? <span key={i} style={{ color: 'var(--warning, #d97706)' }}>{p}</span> : p
        )}
      </span>
    );
  }

  if (
    lower.includes('going to child') ||
    lower.includes('compare') ||
    lower.includes('comparing') ||
    lower.includes('probe') ||
    lower.includes('probing') ||
    lower.includes('relaxation') ||
    lower.includes('check') ||
    lower.includes('going to') ||
    lower.includes('➜') ||
    lower.includes('↳')
  ) {
    const regex = /(\b\d+(?:\.\d+)?\b)/g;
    const parts = str.split(regex);
    return (
      <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
        {parts.map((p, i) => 
          regex.test(p) ? <span key={i} style={{ color: 'var(--warning, #d97706)', fontWeight: 'bold' }}>{p}</span> : p
        )}
      </span>
    );
  }
  
  const regex = /(\b\d+(?:\.\d+)?\b)/g;
  const parts = str.split(regex);
  return parts.map((p, i) => 
    /^\d+(?:\.\d+)?$/.test(p) ? <strong key={i} style={{ color: 'var(--warning, #d97706)' }}>{p}</strong> : p
  );
};

class Frame {
  constructor(root, logs, highlight, rotation) {
    this.root      = root ? cloneTree(root) : null;
    this.logs      = [...logs];
    this.highlight = highlight;
    this.rotation  = rotation;
  }
}

// ─── B-Tree / B+ Tree Engine ─────────────────────────────────────────────────
class BTreeEngine {
  constructor(m, isBPlus = false, splitStrategy = 'MEDIAN') {
    this.m = m;
    this.isBPlus = isBPlus;
    this.splitStrategy = splitStrategy;
    this.root = new TreeNode();
    this.root.leaf = true;
    this.root.keys = [];
    this.root.value = undefined;
  }

  insert(k, logs, recordFrame) {
    this._insertRecursive(this.root, null, 0, k, logs, recordFrame);
    if (this.root.keys.length === this.m) {
      logs.push({ text: `Root full (max ${this.m-1} keys). Splitting root.`, type: 'rotation' });
      const s = new TreeNode();
      s.leaf = false; s.keys = []; s.value = undefined;
      s.children.push(this.root);
      this.splitChild(s, 0, this.root, logs, recordFrame);
      this.root = s;
      recordFrame(null, 'New Root After Split');
    }
  }

  _insertRecursive(node, parent, idx, k, logs, recordFrame) {
    if (node.leaf) {
      node.keys.push(k);
      node.keys.sort((a, b) => a - b);
      logs.push({ text: `Inserted ${k} into leaf.`, type: 'normal' });
      recordFrame(k, null);
    } else {
      let i = 0;
      while (i < node.keys.length && k > node.keys[i]) i++;
      logs.push({ text: `Going to child[${i}]`, type: 'normal' });
      recordFrame(node.keys[i - 1] || k, null);
      this._insertRecursive(node.children[i], node, i, k, logs, recordFrame);
      if (node.children[i].keys.length === this.m) {
        this.splitChild(node, i, node.children[i], logs, recordFrame);
      }
    }
  }

  splitChild(parent, i, child, logs, recordFrame) {
    let mid = Math.floor(this.m / 2);
    if (this.splitStrategy === 'LEFT_BIASED') {
      mid = Math.floor(this.m / 2) - 1;
    } else if (this.splitStrategy === 'RIGHT_BIASED') {
      mid = Math.floor(this.m / 2) + (this.m % 2 === 0 ? 0 : 1);
    }
    mid = Math.max(1, Math.min(this.m - 2, mid));

    const z = new TreeNode();
    z.leaf = child.leaf; z.keys = []; z.value = undefined;
    if (this.isBPlus && child.leaf) {
      z.keys = child.keys.splice(mid);
      const upKey = z.keys[0];
      parent.keys.splice(i, 0, upKey);
      parent.children.splice(i + 1, 0, z);
      logs.push({ text: `B+ leaf split — copy key ${upKey} up`, type: 'normal' });
    } else {
      z.keys = child.keys.splice(mid + 1);
      if (!child.leaf) z.children = child.children.splice(mid + 1);
      const upKey = child.keys.pop();
      parent.keys.splice(i, 0, upKey);
      parent.children.splice(i + 1, 0, z);
      logs.push({ text: `Split — pushed key ${upKey} up`, type: 'normal' });
    }
    recordFrame(null, 'Node Split');
  }
}

// ─── Red-Black Tree Engine ────────────────────────────────────────────────────
class RBEngine {
  constructor() { this.nodes = []; }
  insert(val, logs, recordFrame) {
    this.nodes.push(val);
    const sorted = [...this.nodes].sort((a,b) => a-b);
    logs.push({ text: `RB-Tree insert ${val} → rebalancing...`, type: 'normal' });
    const root = this._buildBalanced(sorted, 1);
    recordFrame && recordFrame(val, null);
    return root;
  }
  _buildBalanced(arr, depth) {
    if (!arr.length) return null;
    const mid = Math.floor(arr.length / 2);
    const node = new TreeNode(arr[mid]);
    node._color = depth % 2 === 0 ? 'RED' : 'BLACK';
    node.left  = this._buildBalanced(arr.slice(0, mid), depth + 1);
    node.right = this._buildBalanced(arr.slice(mid + 1), depth + 1);
    return node;
  }
}

// ─── AVL / BST helpers ────────────────────────────────────────────────────────
const getHeight   = n => n ? n.height : 0;
const updateHeight = n => { if (n) n.height = Math.max(getHeight(n.left), getHeight(n.right)) + 1; };
const getBalance  = n => n ? getHeight(n.left) - getHeight(n.right) : 0;
const rightRotate = y => { const x=y.left,T2=x.right; x.right=y; y.left=T2; updateHeight(y); updateHeight(x); return x; };
const leftRotate  = x => { const y=x.right,T2=y.left; y.left=x; x.right=T2; updateHeight(x); updateHeight(y); return y; };

// ─── B-Tree / B+ Tree Bounds Calculator ───────────────────────────────────────
const getBTreeBounds = (m, isBPlus, splitStrategy) => {
  const standardMinKeys = Math.ceil(m / 2) - 1;
  const standardMaxKeys = m - 1;
  const standardMinChildren = Math.ceil(m / 2);
  const standardMaxChildren = m;

  let mid = Math.floor(m / 2);
  if (splitStrategy === 'LEFT_BIASED') {
    mid = Math.floor(m / 2) - 1;
  } else if (splitStrategy === 'RIGHT_BIASED') {
    mid = Math.floor(m / 2) + (m % 2 === 0 ? 0 : 1);
  }
  mid = Math.max(1, Math.min(m - 2, mid));

  const leftSplitKeys = mid;
  const rightSplitKeys = m - 1 - mid;
  const splitMinKeys = Math.min(leftSplitKeys, rightSplitKeys);
  const splitMaxKeys = Math.max(leftSplitKeys, rightSplitKeys);

  const leftLeafSplitKeys = mid;
  const rightLeafSplitKeys = m - mid;

  return {
    standardMinKeys,
    standardMaxKeys,
    standardMinChildren,
    standardMaxChildren,
    leftSplitKeys,
    rightSplitKeys,
    splitMinKeys,
    splitMaxKeys,
    leftLeafSplitKeys,
    rightLeafSplitKeys
  };
};

// ─── Segment Tree builder ─────────────────────────────────────────────────────
const buildSegmentTree = (arr) => {
  if (!arr || !arr.length) return null;
  const build = (l, r) => {
    const n = new TreeNode();
    n.range = `[${l}-${r}]`;
    if (l === r) { n.value = arr[l]; n.sum = arr[l]; return n; }
    const mid = Math.floor((l + r) / 2);
    n.left = build(l, mid); n.right = build(mid+1, r);
    n.sum = n.left.sum + n.right.sum; n.value = n.sum;
    return n;
  };
  return build(0, arr.length - 1);
};

// ─── THEMES ──────────────────────────────────────────────────────────────────
const THEMES = {
  'Neon Cyberpunk': {
    '--bg-primary': '#050510',
    '--bg-secondary': '#0d0d22',
    '--accent-primary': '#00e5ff',
    '--accent-secondary': '#d946ef',
    '--text-primary': '#f1f5f9',
    '--text-secondary': '#94a3b8',
    '--glass-bg': 'rgba(13, 15, 34, 0.65)',
    '--glass-border': 'rgba(0, 229, 255, 0.22)',
    '--node-fill-1': '#00b4d8',
    '--node-fill-2': '#9d4edd',
    '--edge-color': 'rgba(0, 229, 255, 0.65)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(0, 229, 255, 0.14), transparent 45%), radial-gradient(circle at 85% 85%, rgba(217, 70, 239, 0.14), transparent 45%), radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.08), transparent 60%)',
    type: 'dark'
  },
  'Cosmic Dark': {
    '--bg-primary': '#0b0f19',
    '--bg-secondary': '#161e31',
    '--accent-primary': '#3b82f6',
    '--accent-secondary': '#f43f5e',
    '--text-primary': '#f8fafc',
    '--text-secondary': '#94a3b8',
    '--glass-bg': 'rgba(22, 30, 49, 0.65)',
    '--glass-border': 'rgba(59, 130, 246, 0.2)',
    '--node-fill-1': '#3b82f6',
    '--node-fill-2': '#8b5cf6',
    '--edge-color': 'rgba(99, 140, 250, 0.6)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(59,130,246,0.15), transparent 40%), radial-gradient(circle at 90% 80%, rgba(244,63,94,0.14), transparent 40%)',
    type: 'dark'
  },
  'Forest Night': {
    '--bg-primary': '#06140b',
    '--bg-secondary': '#0e2415',
    '--accent-primary': '#10b981',
    '--accent-secondary': '#84cc16',
    '--text-primary': '#f0fdf4',
    '--text-secondary': '#86efac',
    '--glass-bg': 'rgba(14, 36, 21, 0.65)',
    '--glass-border': 'rgba(16, 185, 129, 0.22)',
    '--node-fill-1': '#10b981',
    '--node-fill-2': '#15803d',
    '--edge-color': 'rgba(16, 185, 129, 0.6)',
    bodyBg: 'radial-gradient(circle at 20% 30%, rgba(16,185,129,0.14), transparent 40%), radial-gradient(circle at 80% 70%, rgba(132,204,22,0.12), transparent 40%)',
    type: 'dark'
  },
  'Sunset Blaze': {
    '--bg-primary': '#160802',
    '--bg-secondary': '#281105',
    '--accent-primary': '#f97316',
    '--accent-secondary': '#ef4444',
    '--text-primary': '#fff7ed',
    '--text-secondary': '#fdba74',
    '--glass-bg': 'rgba(40, 17, 5, 0.65)',
    '--glass-border': 'rgba(249, 115, 22, 0.22)',
    '--node-fill-1': '#ea580c',
    '--node-fill-2': '#dc2626',
    '--edge-color': 'rgba(249, 115, 22, 0.6)',
    bodyBg: 'radial-gradient(circle at 15% 25%, rgba(249,115,22,0.16), transparent 40%), radial-gradient(circle at 85% 75%, rgba(239,68,68,0.14), transparent 40%)',
    type: 'dark'
  },
  'Midnight Lavender': {
    '--bg-primary': '#0f081d',
    '--bg-secondary': '#1a0e30',
    '--accent-primary': '#a855f7',
    '--accent-secondary': '#ec4899',
    '--text-primary': '#f5f3ff',
    '--text-secondary': '#c084fc',
    '--glass-bg': 'rgba(26, 14, 48, 0.65)',
    '--glass-border': 'rgba(168, 85, 247, 0.22)',
    '--node-fill-1': '#7c3aed',
    '--node-fill-2': '#c084fc',
    '--edge-color': 'rgba(168, 85, 247, 0.6)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(168,85,247,0.16), transparent 40%), radial-gradient(circle at 90% 80%, rgba(236,72,153,0.14), transparent 40%)',
    type: 'dark'
  },
  'Deep Ocean': {
    '--bg-primary': '#02101e',
    '--bg-secondary': '#062037',
    '--accent-primary': '#06b6d4',
    '--accent-secondary': '#3b82f6',
    '--text-primary': '#ecfeff',
    '--text-secondary': '#67e8f9',
    '--glass-bg': 'rgba(6, 32, 55, 0.65)',
    '--glass-border': 'rgba(6, 182, 212, 0.22)',
    '--node-fill-1': '#0891b2',
    '--node-fill-2': '#2563eb',
    '--edge-color': 'rgba(6, 182, 212, 0.6)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(6,182,212,0.16), transparent 45%), radial-gradient(circle at 85% 85%, rgba(59,130,246,0.14), transparent 45%)',
    type: 'dark'
  },
  'Cherry Blossom': {
    '--bg-primary': '#18070e',
    '--bg-secondary': '#2b0f1b',
    '--accent-primary': '#ec4899',
    '--accent-secondary': '#fb7185',
    '--text-primary': '#fdf2f8',
    '--text-secondary': '#f472b6',
    '--glass-bg': 'rgba(43, 15, 27, 0.65)',
    '--glass-border': 'rgba(236, 72, 153, 0.22)',
    '--node-fill-1': '#db2777',
    '--node-fill-2': '#e879f9',
    '--edge-color': 'rgba(236, 72, 153, 0.6)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(236,72,153,0.16), transparent 40%), radial-gradient(circle at 90% 80%, rgba(251,113,133,0.14), transparent 40%)',
    type: 'dark'
  },
  'High Contrast Light': {
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#f1f5f9',
    '--accent-primary': '#2563eb',
    '--accent-secondary': '#92400e',
    '--text-primary': '#000000',
    '--text-secondary': '#1e293b',
    '--warning': '#92400e',
    '--glass-bg': 'rgba(255, 255, 255, 0.95)',
    '--glass-border': 'rgba(37, 99, 235, 0.3)',
    '--node-fill-1': '#2563eb',
    '--node-fill-2': '#0284c7',
    '--edge-color': 'rgba(37, 99, 235, 0.8)',
    bodyBg: 'radial-gradient(circle at 20% 20%, rgba(37,99,235,0.05), transparent 50%), radial-gradient(circle at 80% 80%, rgba(217,119,6,0.05), transparent 50%)',
    type: 'light'
  },
  'Arctic Frost': {
    '--bg-primary': '#f8fafc',
    '--bg-secondary': '#ffffff',
    '--accent-primary': '#0284c7',
    '--accent-secondary': '#2563eb',
    '--text-primary': '#0f172a',
    '--text-secondary': '#334155',
    '--glass-bg': 'rgba(255, 255, 255, 0.88)',
    '--glass-border': 'rgba(2, 132, 199, 0.22)',
    '--node-fill-1': '#0284c7',
    '--node-fill-2': '#2563eb',
    '--edge-color': 'rgba(2, 132, 199, 0.75)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(14,165,233,0.12), transparent 45%), radial-gradient(circle at 85% 85%, rgba(37,99,235,0.12), transparent 45%), radial-gradient(circle at 50% 50%, rgba(99,102,241,0.06), transparent 50%)',
    type: 'light'
  },
  'Pure White Canvas': {
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#f8fafc',
    '--accent-primary': '#4f46e5',
    '--accent-secondary': '#7c3aed',
    '--text-primary': '#0f172a',
    '--text-secondary': '#334155',
    '--glass-bg': 'rgba(255, 255, 255, 0.92)',
    '--glass-border': 'rgba(79, 70, 229, 0.22)',
    '--node-fill-1': '#4f46e5',
    '--node-fill-2': '#7c3aed',
    '--edge-color': 'rgba(79, 70, 229, 0.75)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(99,102,241,0.1), transparent 40%), radial-gradient(circle at 90% 80%, rgba(124,58,237,0.08), transparent 40%)',
    type: 'light'
  },
  'Light Sakura': {
    '--bg-primary': '#fff5f7',
    '--bg-secondary': '#ffffff',
    '--accent-primary': '#db2777',
    '--accent-secondary': '#f43f5e',
    '--text-primary': '#1f2937',
    '--text-secondary': '#4b5563',
    '--glass-bg': 'rgba(255, 255, 255, 0.9)',
    '--glass-border': 'rgba(219, 39, 119, 0.22)',
    '--node-fill-1': '#db2777',
    '--node-fill-2': '#f43f5e',
    '--edge-color': 'rgba(219, 39, 119, 0.75)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(219,39,119,0.12), transparent 45%), radial-gradient(circle at 85% 85%, rgba(244,63,94,0.12), transparent 45%)',
    type: 'light'
  },
  'Sunny Meadow': {
    '--bg-primary': '#fffbeb',
    '--bg-secondary': '#ffffff',
    '--accent-primary': '#d97706',
    '--accent-secondary': '#ca8a04',
    '--text-primary': '#1f2937',
    '--text-secondary': '#4b5563',
    '--glass-bg': 'rgba(255, 255, 255, 0.9)',
    '--glass-border': 'rgba(217, 119, 6, 0.22)',
    '--node-fill-1': '#d97706',
    '--node-fill-2': '#ca8a04',
    '--edge-color': 'rgba(217, 119, 6, 0.75)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(250,204,21,0.14), transparent 45%), radial-gradient(circle at 85% 85%, rgba(217,119,6,0.12), transparent 45%)',
    type: 'light'
  },
  'Minty Fresh': {
    '--bg-primary': '#f0fdf4',
    '--bg-secondary': '#ffffff',
    '--accent-primary': '#059669',
    '--accent-secondary': '#10b981',
    '--text-primary': '#1f2937',
    '--text-secondary': '#374151',
    '--glass-bg': 'rgba(255, 255, 255, 0.9)',
    '--glass-border': 'rgba(5, 150, 105, 0.22)',
    '--node-fill-1': '#059669',
    '--node-fill-2': '#10b981',
    '--edge-color': 'rgba(5, 150, 105, 0.7)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(5,150,105,0.08), transparent 40%), radial-gradient(circle at 90% 80%, rgba(16,185,129,0.06), transparent 40%)',
    type: 'light'
  },
  'Nordic Chalk': {
    '--bg-primary': '#f9fafb',
    '--bg-secondary': '#f3f4f6',
    '--accent-primary': '#0284c7',
    '--accent-secondary': '#f97316',
    '--text-primary': '#111827',
    '--text-secondary': '#4b5563',
    '--glass-bg': 'rgba(249, 250, 251, 0.9)',
    '--glass-border': 'rgba(156, 163, 175, 0.3)',
    '--node-fill-1': '#0284c7',
    '--node-fill-2': '#ea580c',
    '--edge-color': 'rgba(2, 132, 199, 0.7)',
    bodyBg: 'radial-gradient(circle at 20% 20%, rgba(2,132,199,0.06), transparent 40%), radial-gradient(circle at 80% 80%, rgba(249,115,22,0.06), transparent 40%)',
    type: 'light'
  },
  'Warm Paper': {
    '--bg-primary': '#faf8f5',
    '--bg-secondary': '#f2ede4',
    '--accent-primary': '#d97706',
    '--accent-secondary': '#c2410c',
    '--text-primary': '#292524',
    '--text-secondary': '#78350f',
    '--glass-bg': 'rgba(250, 248, 245, 0.92)',
    '--glass-border': 'rgba(217, 119, 6, 0.25)',
    '--node-fill-1': '#d97706',
    '--node-fill-2': '#c2410c',
    '--edge-color': 'rgba(217, 119, 6, 0.7)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(217,119,6,0.08), transparent 40%), radial-gradient(circle at 85% 85%, rgba(194,65,12,0.08), transparent 40%)',
    type: 'light'
  },
  'Lavender Mist': {
    '--bg-primary': '#f7f5ff',
    '--bg-secondary': '#ede9fe',
    '--accent-primary': '#7c3aed',
    '--accent-secondary': '#9333ea',
    '--text-primary': '#1e1b4b',
    '--text-secondary': '#5b21b6',
    '--glass-bg': 'rgba(247, 245, 255, 0.9)',
    '--glass-border': 'rgba(124, 58, 237, 0.25)',
    '--node-fill-1': '#7c3aed',
    '--node-fill-2': '#9333ea',
    '--edge-color': 'rgba(124, 58, 237, 0.7)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(124,58,237,0.1), transparent 40%), radial-gradient(circle at 90% 80%, rgba(147,51,234,0.08), transparent 40%)',
    type: 'light'
  },
  'Breeze Cyan': {
    '--bg-primary': '#f0fdfa',
    '--bg-secondary': '#ccfbf1',
    '--accent-primary': '#0d9488',
    '--accent-secondary': '#0284c7',
    '--text-primary': '#042f2e',
    '--text-secondary': '#115e59',
    '--glass-bg': 'rgba(240, 253, 250, 0.92)',
    '--glass-border': 'rgba(13, 148, 136, 0.25)',
    '--node-fill-1': '#0d9488',
    '--node-fill-2': '#0284c7',
    '--edge-color': 'rgba(13, 148, 136, 0.7)',
    bodyBg: 'radial-gradient(circle at 15% 15%, rgba(13,148,136,0.1), transparent 45%), radial-gradient(circle at 85% 85%, rgba(2,132,199,0.1), transparent 45%)',
    type: 'light'
  },
  'Blush Pearl': {
    '--bg-primary': '#fff8f6',
    '--bg-secondary': '#ffede8',
    '--accent-primary': '#e11d48',
    '--accent-secondary': '#f97316',
    '--text-primary': '#2a0c0e',
    '--text-secondary': '#9f1239',
    '--glass-bg': 'rgba(255, 248, 246, 0.92)',
    '--glass-border': 'rgba(225, 29, 72, 0.25)',
    '--node-fill-1': '#e11d48',
    '--node-fill-2': '#ea580c',
    '--edge-color': 'rgba(225, 29, 72, 0.7)',
    bodyBg: 'radial-gradient(circle at 10% 20%, rgba(225,29,72,0.08), transparent 40%), radial-gradient(circle at 90% 80%, rgba(249,115,22,0.08), transparent 40%)',
    type: 'light'
  }
};

// ─── Enhanced AI ChatBot (Powered by RAG & Gemini) ─────────────────────────
// Ensure dynamic canvas & inner-panel backgrounds for all themes
Object.entries(THEMES).forEach(([name, theme]) => {
  const isLight = theme.type === 'light';
  if (!theme['--panel']) {
    theme['--panel'] = isLight ? '#ffffff' : 'rgba(14, 23, 40, 0.82)';
  }
  if (!theme['--canvas-bg']) {
    theme['--canvas-bg'] = isLight ? '#ffffff' : 'rgba(15, 23, 42, 0.45)';
  }
  if (!theme['--panel-inner-bg']) {
    theme['--panel-inner-bg'] = isLight ? '#f8fafc' : 'rgba(0, 0, 0, 0.25)';
  }
  if (!theme['--panel-code-bg']) {
    theme['--panel-code-bg'] = isLight ? '#f1f5f9' : 'rgba(0, 0, 0, 0.35)';
  }
  if (!theme['--warning']) {
    theme['--warning'] = isLight ? '#b45309' : '#fbbf24';
  }
  if (!theme['--success']) {
    theme['--success'] = isLight ? '#059669' : '#34d399';
  }
  if (!theme['--node-glow']) {
    theme['--node-glow'] = isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 229, 255, 0.6)';
  }
  if (!theme['--card-shadow']) {
    theme['--card-shadow'] = isLight ? '0 10px 30px -5px rgba(0, 0, 0, 0.12), 0 4px 6px -4px rgba(0, 0, 0, 0.08)' : '0 20px 50px rgba(0, 0, 0, 0.5)';
  }
});

const ChatBot = (props) => {
  return <FloatingAiBot {...props} />;
};

// ─── PythonTutor-Style Debugger ───────────────────────────────────────────────
const ptLangMap = { 'C': 'c', 'Java': 'java', 'C++': 'c_cpp', 'Python': '3', 'JS': 'js' };
const loadingQuotes = [
  { text: "\"First, solve the problem. Then, write the code.\"", color: "#3b82f6" },
  { text: "\"Code is like humor. When you have to explain it, it’s bad.\"", color: "#ec4899" },
  { text: "\"The best error message is the one that never shows up.\"", color: "#10b981" },
  { text: "\"Simplicity is the soul of efficiency.\"", color: "#8b5cf6" },
  { text: "\"Make it work, make it right, make it fast.\"", color: "#f59e0b" },
  { text: "\"Any fool can write code that a computer can understand. Good programmers write code that humans can understand.\"", color: "#06b6d4" },
  { text: "\"Experience is the name everyone gives to their mistakes.\"", color: "#ef4444" },
  { text: "\"Sometimes it pays to stay in bed on Monday, rather than spending the rest of the week debugging Monday’s code.\"", color: "#6366f1" },
  { text: "\"Perfection is achieved not when there is nothing more to add, but rather when there is nothing more to take away.\"", color: "#14b8a6" },
  { text: "\"In order to understand recursion, one must first understand recursion.\"", color: "#d946ef" },
  { text: "\"Programming isn't about what you know; it's about what you can figure out.\"", color: "#f43f5e" },
  { text: "\"Testing can only prove the presence of bugs, not their absence.\"", color: "#84cc16" },
  { text: "\"Talk is cheap. Show me the code.\"", color: "#2563eb" },
  { text: "\"Truth can only be found in one place: the code.\"", color: "#9333ea" },
  { text: "\"Before software can be reusable it first has to be usable.\"", color: "#eab308" }
];

const LineDebugger = ({ initialCode, lang: initialLang, fontSize, wordWrap, onBack, openSettings, isChatOpen, setIsChatOpen, chatMessages, setChatMessages, apiKey, setApiKey, model, setModel, onShowUpcomingFeatures, isMobile }) => {
  const [isDebugStarted, setIsDebugStarted] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * loadingQuotes.length));
  const [localCode, setLocalCode] = useState(initialCode || '');
  const [detectedLang, setDetectedLang] = useState(initialLang || 'C');
  const lineNumbersRef = useRef(null);

  useEffect(() => {
    setLocalCode(initialCode || '');
    setIsDebugStarted(false);
  }, [initialCode]);

  useEffect(() => {
    setDetectedLang(initialLang || 'C');
  }, [initialLang]);

  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.target;
      const { selectionStart, selectionEnd, value } = textarea;
      const tabSpaces = '    '; // 4 spaces

      if (selectionStart !== selectionEnd && value.substring(selectionStart, selectionEnd).includes('\n')) {
        const startOfFirstLine = value.lastIndexOf('\n', selectionStart - 1) + 1;
        const endOfLastLine = value.indexOf('\n', selectionEnd);
        const actualEnd = endOfLastLine === -1 ? value.length : endOfLastLine;
        const selectedBlock = value.substring(startOfFirstLine, actualEnd);
        const lines = selectedBlock.split('\n');

        let modifiedBlock;
        if (e.shiftKey) {
          modifiedBlock = lines.map(line => line.replace(/^ {1,4}/, '')).join('\n');
        } else {
          modifiedBlock = lines.map(line => tabSpaces + line).join('\n');
        }

        const updatedCode = value.substring(0, startOfFirstLine) + modifiedBlock + value.substring(actualEnd);
        setLocalCode(updatedCode);

        requestAnimationFrame(() => {
          textarea.selectionStart = startOfFirstLine;
          textarea.selectionEnd = startOfFirstLine + modifiedBlock.length;
        });
        return;
      }

      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
        const linePrefix = value.substring(lineStart, selectionStart);
        const spacesToRemove = linePrefix.match(/^ {1,4}/)?.[0].length || 0;
        if (spacesToRemove > 0) {
          const updatedCode = value.substring(0, lineStart) + value.substring(lineStart + spacesToRemove);
          setLocalCode(updatedCode);
          requestAnimationFrame(() => {
            textarea.selectionStart = textarea.selectionEnd = Math.max(lineStart, selectionStart - spacesToRemove);
          });
        }
        return;
      }

      const updatedCode = value.substring(0, selectionStart) + tabSpaces + value.substring(selectionEnd);
      setLocalCode(updatedCode);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + tabSpaces.length;
      });
    }
  };

const makeCodePythonTutorRunnable = (code, lang) => {
  if (!code) return '';
  let src = code.trim();

  // Helper: Strip comments and compress excess blank lines if code is long
  const sanitizeLength = (str) => {
    if (encodeURIComponent(str).length <= 5400) return str;
    let cleaned = str.replace(/\/\*[\s\S]*?\*\//g, '');
    cleaned = cleaned.split('\n')
      .map(line => {
        if (lang === 'Python') return line.replace(/#.*$/, '');
        return line.replace(/\/\/.*$/, '');
      })
      .filter(line => line.trim().length > 0)
      .join('\n');
    return cleaned;
  };

  if (lang === 'C') {
    // Convert C++ STL headers & using namespace std to pure C
    src = src
      .replace(/#include\s*<vector>/g, '')
      .replace(/#include\s*<queue>/g, '')
      .replace(/#include\s*<stack>/g, '')
      .replace(/#include\s*<algorithm>/g, '')
      .replace(/#include\s*<iostream>/g, '#include <stdio.h>\n#include <stdbool.h>\n#include <stdlib.h>')
      .replace(/using namespace std;/g, '')
      .replace(/std::/g, '');

    if (!src.includes('<stdio.h>')) {
      src = `#include <stdio.h>\n#include <stdbool.h>\n#include <stdlib.h>\n\n${src}`;
    }

    src = src
      .replace(/cout\s*<<\s*arr\[i\]\s*<<\s*" ";/g, 'printf("%d ", arr[i]);')
      .replace(/cout\s*<<\s*"Element found at index: "\s*<<\s*(\w+)\s*<<\s*endl;/g, 'printf("Element found at index: %d\\n", $1);')
      .replace(/cout\s*<<\s*"Element not present in array"\s*<<\s*endl;/g, 'printf("Element not present in array\\n");')
      .replace(/cout\s*<<\s*([^<]+)\s*<<\s*endl;/g, 'printf("%d\\n", $1);')
      .replace(/cout\s*<<\s*([^;]+);/g, 'printf("%s\\n", $1);');

    const hasMain = /\bmain\s*\(/.test(src);
    if (!hasMain) {
      src = `#include <stdio.h>\n#include <stdbool.h>\n#include <stdlib.h>\n\nint main() {\n  ${src.split('\n').join('\n  ')}\n  return 0;\n}`;
    }
  } else if (lang === 'C++') {
    if (!src.includes('<iostream>')) {
      src = `#include <iostream>\nusing namespace std;\n\n${src}`;
    } else if (!src.includes('using namespace std')) {
      src = src.replace('#include <iostream>', '#include <iostream>\nusing namespace std;');
    }
    const hasMain = /\bmain\s*\(/.test(src);
    if (!hasMain) {
      src = `int main() {\n  ${src.split('\n').join('\n  ')}\n  return 0;\n}`;
    }
  } else if (lang === 'Java') {
    const hasClass = /\bclass\s+(\w+)/.test(src);
    const hasMain = /\bvoid\s+main\b/.test(src);

    if (!hasClass) {
      if (hasMain) {
        src = `public class Main {\n${src}\n}`;
      } else {
        src = `public class Main {\n  public static void main(String[] args) {\n    ${src.split('\n').join('\n    ')}\n  }\n}`;
      }
    } else {
      // Find all classes in Java code
      const classRegex = /\b(?:public\s+)?class\s+(\w+)/g;
      let match;
      const classNames = [];
      while ((match = classRegex.exec(src)) !== null) {
        classNames.push(match[1]);
      }

      if (classNames.length === 1) {
        // Single class: rename it to Main if it's not Main
        if (classNames[0] !== 'Main') {
          src = src.replace(new RegExp(`\\bclass\\s+${classNames[0]}\\b`, 'g'), 'class Main');
        }
        if (src.includes('class Main') && !src.includes('public class Main')) {
          src = src.replace(/\bclass\s+Main\b/, 'public class Main');
        }
      } else {
        // Multiple classes (e.g. class HashTable and public class Main):
        // Ensure Main exists. If not, create Main. Make all non-Main classes 'static class' inside Main or non-public
        if (classNames.includes('Main')) {
          // If public class Main already exists, ensure sibling classes are non-public
          src = src.replace(/\bpublic\s+class\s+((?!Main\b)\w+)/g, 'class $1');
          if (!src.includes('public class Main')) {
            src = src.replace(/\bclass\s+Main\b/, 'public class Main');
          }
        } else {
          // No Main class: Pick the class with main() if any, or wrap everything in public class Main
          const mainMethodRegex = /public\s+static\s+void\s+main\s*\(/;
          if (mainMethodRegex.test(src)) {
            // Find which class owns main()
            const parts = src.split(/\bclass\s+/);
            // Rename first class that contains main() to Main
            for (const cn of classNames) {
              const cnRegex = new RegExp(`class\\s+${cn}[^{]*\\{[\\s\\S]*?public\\s+static\\s+void\\s+main`);
              if (cnRegex.test(src)) {
                src = src.replace(new RegExp(`\\bclass\\s+${cn}\\b`), 'public class Main');
                break;
              }
            }
          } else {
            // Wrap sibling classes inside public class Main as static nested classes
            const imports = [];
            const nonImports = [];
            src.split('\n').forEach(line => {
              if (line.trim().startsWith('import ')) imports.push(line);
              else nonImports.push(line);
            });
            const innerCode = nonImports.join('\n').replace(/\bclass\s+(\w+)/g, 'static class $1');
            src = `${imports.join('\n')}\n\npublic class Main {\n${innerCode}\n  public static void main(String[] args) {\n    System.out.println("Execution started");\n  }\n}`;
          }
        }
      }

      // Check if main() method is empty or has only comments
      const mainBodyMatch = src.match(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{([\s\S]*?)\}/);
      if (mainBodyMatch) {
        const mainContent = mainBodyMatch[1].replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
        if (mainContent.length === 0) {
          // Main is empty! Auto-generate execution calls for any declared classes
          const nonMainClass = classNames.find(c => c !== 'Main');
          let injectedDriver = '\n    System.out.println("AlgoFlow: Tracing execution...");\n';
          if (nonMainClass) {
            injectedDriver += `    ${nonMainClass} instance = new ${nonMainClass}(5);\n    System.out.println("Initialized " + instance);\n`;
          }
          src = src.replace(mainBodyMatch[0], `public static void main(String[] args) {${injectedDriver}  }`);
        }
      }
    }
  } else if (lang === 'Python') {
    src = src
      .replace(/import numpy as np/g, '')
      .replace(/import pandas as pd/g, '')
      .replace(/np\.array\(([^)]+)\)/g, '$1')
      .replace(/np\.zeros\(([^)]+)\)/g, '[0]*$1');
  } else if (lang === 'JS') {
    src = src
      .replace(/document\.write\(([^)]+)\)/g, 'console.log($1)')
      .replace(/alert\(([^)]+)\)/g, 'console.log($1)');
  }

  return sanitizeLength(src);
};

  const handleStartDebug = () => {
    let codeToRun = makeCodePythonTutorRunnable(localCode, detectedLang);
    if (codeToRun.length === 0) return;

    setLocalCode(codeToRun);

    if (encodeURIComponent(codeToRun).length > 5500) {
      alert("🙏 We apologize for the inconvenience!\n\nYour code is too long (exceeds PythonTutor's 5,500 byte limit) even after auto-cleaning comments.\n\nPlease reduce size or execute it directly in our Sandboxed Code Runner!");
      return;
    }

    const lastLoadedTime = parseInt(localStorage.getItem('algoflow_pt_last_loaded') || '0', 10);
    const THIRTY_MINUTES_MS = 30 * 60 * 1000;
    const isFirstTimeInWindow = Date.now() - lastLoadedTime > THIRTY_MINUTES_MS;

    try {
      window.history.pushState({ lineDebuggerActive: true }, '', window.location.href);
    } catch (e) {
      console.warn("History pushState failed:", e);
    }

    setIsDebugStarted(true);

    if (isFirstTimeInWindow) {
      // First time after 30+ minutes / fresh visit: show the informative cycling loader
      setIsIframeLoading(true);
      localStorage.setItem('algoflow_pt_last_loaded', Date.now().toString());
      setTimeout(() => setIsIframeLoading(false), 5000);
    } else {
      // Subsequent runs: iframe is cached / warm, do not block with full 8s loader
      setIsIframeLoading(false);
    }
  };

  const handleExitDebug = () => {
    if (window.history.state && window.history.state.lineDebuggerActive) {
      window.history.back();
    } else {
      setIsDebugStarted(false);
      setIsIframeLoading(false);
    }
  };

  const handleHomeClick = () => {
    if (window.history.state && window.history.state.lineDebuggerActive) {
      window.history.back();
    }
    onBack();
  };

  useEffect(() => {
    const handlePopState = () => {
      if (isDebugStarted) {
        setIsDebugStarted(false);
        setIsIframeLoading(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isDebugStarted]);

  useEffect(() => {
    let interval;
    if (isIframeLoading) interval = setInterval(() => setQuoteIndex(p => (p + 1) % loadingQuotes.length), 3000);
    return () => clearInterval(interval);
  }, [isIframeLoading]);

  useEffect(() => {
    if (localCode.length < 10) return;
    const code = localCode;
    if (code.includes('public static void main') || code.includes('System.out.print') || /import\s+java/.test(code) || code.includes('public class ')) setDetectedLang('Java');
    else if (code.includes('#include <stdio.h>') || code.includes('printf(') || code.includes('scanf(')) setDetectedLang('C');
    else if (code.includes('#include <iostream>') || code.includes('cout <<') || code.includes('std::') || code.includes('using namespace std')) setDetectedLang('C++');
    else if (code.includes('#include') || code.includes('int main(')) setDetectedLang('C');
    else if ((/def\s+\w+\(/.test(code) || /print\(/.test(code)) && !code.includes(';') && !code.includes('{')) setDetectedLang('Python');
    else if (code.includes('console.log') || code.includes('document.') || /let\s+\w+/.test(code) || /const\s+\w+/.test(code)) setDetectedLang('JS');
  }, [localCode]);

  const getUnsupportedInfo = () => {
    if (!localCode || localCode.trim().length === 0) return null;
    const byteLen = encodeURIComponent(localCode.trim()).length;
    if (byteLen > 5500) {
      return {
        title: "Code Size Limit Exceeded",
        reason: `Your code size (${byteLen} bytes) exceeds PythonTutor's max limit of 5,500 bytes.`,
        solution: "Remove comments, blank lines, or extra boilerplate code to reduce size below 5,500 bytes."
      };
    }

    if (detectedLang === 'C') {
      if (localCode.includes('<vector>') || localCode.includes('<iostream>') || localCode.includes('using namespace std') || localCode.includes('<queue>') || localCode.includes('<stack>') || localCode.includes('<algorithm>') || localCode.includes('<string>') || localCode.includes('<map>') || localCode.includes('<set>')) {
        return {
          title: "C++ Header in C Language Mode",
          reason: "C++ STL headers (like <vector>, <iostream>, <queue>) are unsupported in standard C compilers (GCC).",
          solution: "Switch to C++ Mode or replace C++ headers with native C structures & <stdio.h>."
        };
      }
      if (localCode.includes('<pthread.h>') || localCode.includes('<unistd.h>') || localCode.includes('<sys/')) {
        return {
          title: "Unsupported POSIX System Header",
          reason: "POSIX multithreading and system headers are blocked in sandboxed cloud tracing.",
          solution: "Use standard single-threaded C code."
        };
      }
    }

    if (detectedLang === 'C++') {
      if (localCode.includes('<thread>') || localCode.includes('<future>') || localCode.includes('<filesystem>') || localCode.includes('<chrono>')) {
        return {
          title: "Unsupported C++ System Header",
          reason: "C++ multithreading, async futures, and filesystem operations cannot be traced in PythonTutor sandboxes.",
          solution: "Use standard single-threaded C++ algorithmic logic."
        };
      }
    }

    if (detectedLang === 'Java') {
      if (localCode.includes('javax.swing') || localCode.includes('java.awt')) {
        return {
          title: "Unsupported Java GUI Package",
          reason: "Java Swing/AWT GUI packages cannot render in terminal trace sandboxes.",
          solution: "Use console output with System.out.println()."
        };
      }
      if (localCode.includes('java.io.File') || localCode.includes('java.net.')) {
        return {
          title: "Blocked Java System I/O",
          reason: "Disk file operations and network sockets are disabled in cloud sandboxes.",
          solution: "Use in-memory data structures."
        };
      }
    }

    if (detectedLang === 'Python') {
      if (localCode.includes('import numpy') || localCode.includes('import pandas') || localCode.includes('import matplotlib') || localCode.includes('import requests') || localCode.includes('import scipy')) {
        return {
          title: "Unsupported External Python Package",
          reason: "Third-party libraries (numpy, pandas, matplotlib, requests) are not installed on PythonTutor core.",
          solution: "Use standard Python data structures (lists, dicts, math, collections)."
        };
      }
    }

    if (detectedLang === 'JS') {
      if (localCode.includes('document.') || localCode.includes('window.') || localCode.includes('fetch(') || localCode.includes('require(')) {
        return {
          title: "Unsupported JavaScript DOM / Node.js API",
          reason: "DOM methods (document, window), fetch(), and Node.js require() are unavailable in PythonTutor JS engine.",
          solution: "Use pure JavaScript ES6 algorithmic code with console.log()."
        };
      }
    }

    return null;
  };

  const unsupportedInfo = getUnsupportedInfo();

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      <header className="header-glass">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <h1 className="title-gradient" style={{ fontSize: '1.55rem', margin: 0 }}>🐞 Line-by-Line Debugger</h1>
            {!isDebugStarted ? (
              <select className="styled-select" value={detectedLang} onChange={(e) => setDetectedLang(e.target.value)} style={{ padding: '4px 24px 4px 8px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, outline: 'none', cursor: 'pointer', height: 'auto', width: 'auto', backgroundPosition: 'right 6px center', backgroundSize: '10px' }}>
                <option value="C">C</option>
                <option value="C++">C++</option>
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="JS">JavaScript</option>
              </select>
            ) : (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '3px 10px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 700,
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.35)',
                color: '#60a5fa'
              }}>
                {detectedLang === 'JS' ? 'JavaScript' : detectedLang}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {isDebugStarted ? 'Interactive Execution Mode' : 'Ready — write code and press Start Debug'}
          </div>
        </div>
        <div className="controls-glass" style={{ gap: '4px', alignItems: 'center' }}>
          {!isDebugStarted ? (
            <>
              <span style={{ fontSize: '0.75rem', color: encodeURIComponent(localCode).length > 5500 ? '#ef4444' : 'var(--text-secondary)', marginRight: '8px' }}>
                {encodeURIComponent(localCode).length} / 5500 bytes
              </span>
              <button className="btn btn-insert" style={{ padding: '0.4rem 1rem' }} onClick={handleStartDebug}>
                ▶ Start Debug
              </button>
            </>
          ) : (
            <button className="btn btn-clear" style={{ padding: '0.4rem 1rem' }} onClick={handleExitDebug}>
              ✏️ Edit Code
            </button>
          )}
          <div style={{ width: '1px', height: '22px', background: 'var(--glass-border)', margin: '0 4px' }} />
          {openSettings && <button className="btn btn-clear" onClick={openSettings}>⚙ Settings</button>}
          <button className="btn btn-clear" onClick={handleHomeClick}>🏠 Home</button>
        </div>
      </header>

      {unsupportedInfo && (
        <div style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.18), rgba(220, 38, 38, 0.25))', borderBottom: '2px solid rgba(239, 68, 68, 0.5)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', flexShrink: 0, boxShadow: '0 4px 15px rgba(239, 68, 68, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ fontSize: '2rem', lineHeight: '1' }}>🙏</div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#dc2626', fontWeight: 'bold', letterSpacing: '0.3px' }}>
                OUR SINCERE APOLOGY FOR THIS INCONVENIENCE — {unsupportedInfo.title.toUpperCase()}
              </h4>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                {unsupportedInfo.reason}
              </div>
              <div style={{ fontSize: '0.84rem', color: '#d97706', marginTop: '4px', fontWeight: '500' }}>
                💡 Recommended Fix: {unsupportedInfo.solution}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
            {detectedLang === 'C' && unsupportedInfo.title.includes('C++') && (
              <button className="btn btn-insert" style={{ fontSize: '0.85rem', padding: '6px 14px', whiteSpace: 'nowrap', boxShadow: '0 0 10px rgba(59,130,246,0.5)' }} onClick={() => setDetectedLang('C++')}>
                Switch to C++ Mode
              </button>
            )}
            <button className="btn btn-clear" style={{ fontSize: '0.85rem', padding: '6px 14px', whiteSpace: 'nowrap', background: 'rgba(16,185,129,0.15)', color: '#059669', border: '1px solid rgba(16,185,129,0.4)', fontWeight: 'bold' }} onClick={() => setIsRunnerOpen(true)}>
              ▶ Run in Sandboxed Code Runner
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', flex: 1, overflow: 'hidden' }}>
        {!isDebugStarted ? (
          <>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRight: isMobile ? 'none' : '2px solid #ddd', background: 'var(--bg-secondary)' }}>
              <div style={{ padding: '6px 12px', borderBottom: '1px solid #ddd', background: 'var(--glass-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>Code Editor</span>
              </div>
              <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                <div ref={lineNumbersRef} style={{ width: '44px', background: 'rgba(0,0,0,0.12)', color: 'var(--text-secondary)', textAlign: 'right', padding: '1rem 6px 2rem 0', fontFamily: 'monospace', fontSize: `${fontSize}px`, lineHeight: '1.6', flexShrink: 0, userSelect: 'none', borderRight: '1px solid var(--glass-border)', overflow: 'hidden' }}>
                  {localCode.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <textarea className="code-textarea" value={localCode} onChange={e => setLocalCode(e.target.value)} onKeyDown={handleEditorKeyDown} onScroll={handleScroll}
                  style={{ flex: 1, padding: '1rem', fontSize: `${fontSize}px`, lineHeight: '1.6', whiteSpace: wordWrap === 'on' ? 'pre-wrap' : 'pre', border: 'none', borderRadius: 0, height: '100%', background: 'transparent', color: 'var(--text-primary)', outline: 'none', resize: 'none', overflow: 'auto' }}
                  placeholder={
                    detectedLang === 'C' ? `Write C code here...\n\nExample:\n\n#include <stdio.h>\n\nint main() {\n  int x = 10;\n  printf("%d\\n", x);\n  return 0;\n}` :
                    detectedLang === 'Java' ? `Write Java code here...\n\nIMPORTANT: Java requires a public class.\nExample:\n\npublic class Main {\n  public static void main(String[] args) {\n    int x = 10;\n    System.out.println(x);\n  }\n}` :
                    detectedLang === 'C++' ? `Write C++ code here...\n\nExample:\n\n#include <iostream>\nusing namespace std;\n\nint main() {\n  int x = 10;\n  cout << x << endl;\n  return 0;\n}` :
                    detectedLang === 'Python' ? `Write Python code here...\n\nExample:\n\nx = 10\nprint(x)` :
                    `Write JS code here...\n\nExample:\n\nlet x = 10;\nconsole.log(x);`
                  }
                  spellCheck={false} />
              </div>
            </div>
            {!isMobile && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#e8ecf0', minWidth: '350px', padding: '2rem', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔍</div>
                <h3 style={{ color: '#334155', margin: '0 0 8px 0', fontSize: '1.2rem', fontWeight: 'bold' }}>Line-by-Line Execution Engine</h3>
                <p style={{ color: '#64748b', fontSize: '0.88rem', textAlign: 'center', maxWidth: '380px', margin: '0 0 1.5rem 0', lineHeight: '1.5' }}>
                  Click <strong>"▶ Start Debug"</strong> above to trace your C/C++/Java/Python/JS code line-by-line!
                </p>

                <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '14px 18px', maxWidth: '420px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', fontWeight: 'bold', fontSize: '0.88rem', marginBottom: '8px' }}>
                    <span>ℹ️</span> Execution Engine Line Color Guidance
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                      <span>🟢 ➔</span>
                      <span>Line that just executed (Green)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', color: '#dc2626', fontWeight: 600 }}>
                      <span>🔴 ➔</span>
                      <span>Next line to execute (Red)</span>
                    </div>
                  </div>
                  <p style={{ color: '#475569', fontSize: '0.8rem', margin: 0, lineHeight: '1.5' }}>
                    We apologize for any inconvenience if a specific complex code snippet cannot be visualised line-by-line due to cloud execution limits (e.g. C++ headers in C mode or 5,500 bytes max limit). You can always copy full C/C++ code or execute it in our <strong>Sandboxed Code Runner</strong>!
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ flex: 1, background: '#fff', position: 'relative', display: 'flex', flexDirection: 'column' }}>
            {isIframeLoading && (
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
                <svg className="bike" viewBox="0 0 48 30" width="80px" height="50px" style={{ color: 'var(--accent-primary)' }}>
                  <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1">
                    <g transform="translate(9.5,19)">
                      <circle className="bike__tire" r="9" strokeDasharray="56.549 56.549" />
                      <g className="bike__spokes-spin" strokeDasharray="31.416 31.416" strokeDashoffset="-23.562">
                        <circle className="bike__spokes" r="5" />
                        <circle className="bike__spokes" r="5" transform="rotate(180,0,0)" />
                      </g>
                    </g>
                    <g transform="translate(24,19)">
                      <g className="bike__pedals-spin" strokeDasharray="25.133 25.133" strokeDashoffset="-21.991" transform="rotate(67.5,0,0)">
                        <circle className="bike__pedals" r="4" />
                        <circle className="bike__pedals" r="4" transform="rotate(180,0,0)" />
                      </g>
                    </g>
                    <g transform="translate(38.5,19)">
                      <circle className="bike__tire" r="9" strokeDasharray="56.549 56.549" />
                      <g className="bike__spokes-spin" strokeDasharray="31.416 31.416" strokeDashoffset="-23.562">
                        <circle className="bike__spokes" r="5" />
                        <circle className="bike__spokes" r="5" transform="rotate(180,0,0)" />
                      </g>
                    </g>
                    <polyline className="bike__seat" points="14 3,18 3" strokeDasharray="5 5" />
                    <polyline className="bike__body" points="16 3,24 19,9.5 19,18 8,34 7,24 19" strokeDasharray="79 79" />
                    <path className="bike__handlebars" d="m30,2h6s1,0,1,1-1,1-1,1" strokeDasharray="10 10" />
                    <polyline className="bike__front" points="32.5 2,38.5 19" strokeDasharray="19 19" />
                  </g>
                </svg>
                <h3 style={{ color: 'var(--text-primary)', marginTop: '1rem', fontFamily: 'inherit' }}>Initializing Execution Engine...</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>Please wait, the cloud server is processing your code.</p>
                <div style={{ marginTop: '1.5rem', fontStyle: 'italic', color: loadingQuotes[quoteIndex].color, fontSize: '0.95rem', fontWeight: 600, maxWidth: '80%', textAlign: 'center', minHeight: '40px', transition: 'opacity 0.3s' }}>
                  {loadingQuotes[quoteIndex].text}
                </div>
              </div>
            )}
            <iframe 
              width="100%" 
              height="100%" 
              frameBorder="0" 
              src={`https://pythontutor.com/iframe-embed.html#code=${encodeURIComponent(localCode)}&cumulative=false&curInstr=0&heapPrimitives=nevernest&origin=opt-frontend.js&py=${ptLangMap[detectedLang] || 'js'}&rawInputLstJSON=%5B%5D&textReferences=false`}
              title="Execution Trace"
              onLoad={() => setIsIframeLoading(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

// Fallback-safe Clipboard Copy Helper
const copyToClipboard = (text) => {
  const fallbackCopy = (txt) => {
    const textArea = document.createElement("textarea");
    textArea.value = txt;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    textArea.style.width = "2em";
    textArea.style.height = "2em";
    textArea.style.padding = "0";
    textArea.style.border = "none";
    textArea.style.outline = "none";
    textArea.style.boxShadow = "none";
    textArea.style.background = "transparent";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 999999);
    try {
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        return Promise.resolve();
      } else {
        return Promise.reject(new Error("execCommand('copy') returned false"));
      }
    } catch (err) {
      document.body.removeChild(textArea);
      return Promise.reject(err);
    }
  };

  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text).catch((err) => {
      console.warn("navigator.clipboard failed, falling back to execCommand:", err);
      return fallbackCopy(text);
    });
  } else {
    return fallbackCopy(text);
  }
};


// ─── Main App ─────────────────────────────────────────────────────────────────
function App() {
  const [welcomeRole] = useState(() => (Math.random() < 0.5 ? 'engineer' : 'coder'));
  const [appMode,       setAppMode]       = useState(null);
  const [setupComplete, setSetupComplete] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);

  useEffect(() => {
    // Dismiss HTML cycle preloader on initial cold start paint
    requestAnimationFrame(() => {
      if (typeof window !== 'undefined' && typeof window.hideAlgoFlowPreloader === 'function') {
        window.hideAlgoFlowPreloader();
      }
    });
  }, []);

  useEffect(() => {
    if (isPageLoading) {
      const timer = setTimeout(() => setIsPageLoading(false), 250);
      return () => clearTimeout(timer);
    }
  }, [isPageLoading]);
  const [treeType,      setTreeType]      = useState('BST');
  const [activeStateWidth, setActiveStateWidth] = useState(260);
  const [showTreeLogPanel, setShowTreeLogPanel] = useState(true);
  const [showCode,          setShowCode]          = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: window-controls-overlay)').matches ||
      window.navigator.standalone === true;
    return standalone || safeLocalStorage.getItem('algoflow_pwa_installed') === 'true';
  });
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [treeLogPosition, setTreeLogPosition] = useState({ x: 20, y: 120 });
  const [isDraggingTreeLog, setIsDraggingTreeLog] = useState(false);
  const [treeLogSize, setTreeLogSize] = useState({ width: 580, height: 300 });
  const [globalDsType,  setGlobalDsType]  = useState('HASH_TABLE');
  const [globalDsVariety, setGlobalDsVariety] = useState('HASH_LINEAR');
  const [globalDsaNotesKey, setGlobalDsaNotesKey] = useState('LESSON_VARIABLES');
  const [globalBeginnerModule, setGlobalBeginnerModule] = useState('btech_branches');
  const [pendingModule, setPendingModule] = useState(null);
  const [fenwickBitMode, setFenwickBitMode] = useState(false);
  const [fenwickOpTab, setFenwickOpTab] = useState('INSERT'); // 'INSERT' | 'PREFIX_SUM' | 'RANGE_SUM' | 'UPDATE'
  const [fenwickQueryIdx, setFenwickQueryIdx] = useState('1');
  const [fenwickRangeL, setFenwickRangeL] = useState('1');
  const [fenwickRangeR, setFenwickRangeR] = useState('1');
  const [fenwickUpdateIdx, setFenwickUpdateIdx] = useState('1');
  const [fenwickUpdateVal, setFenwickUpdateVal] = useState('5');
  const [bTreeOrder,    setBTreeOrder]    = useState(4);
  const [deleteStrategy, setDeleteStrategy] = useState('RIGHT');
  const [splitStrategy,  setSplitStrategy]  = useState('MEDIAN');
  const [showBoundsInfo,  setShowBoundsInfo]  = useState(false);
  const [codeLang,      setCodeLang]      = useState('C');
  const [currentTheme,  setCurrentTheme]  = useState(() => {
    return safeLocalStorage.getItem('algoflow_theme') || 'Neon Cyberpunk';
  });
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  const [mobileTab, setMobileTab] = useState('vis'); // 'vis' | 'code' | 'log'
  const [showMobileOptions, setShowMobileOptions] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    window.showAlgoToast = (msg, type = 'info', duration = 3500) => {
      showToast(msg, type, duration);
    };
    return () => {
      delete window.showAlgoToast;
    };
  }, [showToast]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [globalApiKey,  setGlobalApiKey]  = useState(() => safeLocalStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || '');
  const [globalModel,   setGlobalModel]   = useState(() => {
    const saved = safeLocalStorage.getItem('gemini_model');
    if (!saved || saved.includes('1.5') || saved.includes('2.0')) {
      safeLocalStorage.setItem('gemini_model', 'gemini-3.6-flash');
      return import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.6-flash';
    }
    return saved;
  });

  const [globalSort, setGlobalSort] = useState('Bubble Sort');
  const [globalSearch, setGlobalSearch] = useState('Linear Search');
  const [globalSortSearchTab, setGlobalSortSearchTab] = useState('Sort');
  const [globalGraphAlgo, setGlobalGraphAlgo] = useState('Dijkstra');
  const [globalDpTab, setGlobalDpTab] = useState('LCS');

  const bTreeRef     = useRef(new BTreeEngine(4, false, 'MEDIAN'));
  const bPlusTreeRef = useRef(new BTreeEngine(4, true, 'MEDIAN'));
  const rbEngineRef  = useRef(new RBEngine());

  const [inputValue,     setInputValue]    = useState('');
  const [insertedValues, setInsertedValues]= useState([]);
  const [operationsLog,  setOperationsLog] = useState([]);
  const [showDeletionsInCode, setShowDeletionsInCode] = useState(true);
  const [customCode,     setCustomCode]    = useState('');
  const [homeSearchQuery,setHomeSearchQuery]= useState('');
  const [analysisResult, setAnalysisResult]= useState(null);
  const [animationSpeed, setAnimationSpeed]= useState(400);
  const [showTopicInfo, setShowTopicInfo]  = useState(false);

  const [timeline,    setTimeline]    = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying,   setIsPlaying]   = useState(false);

  const prevStepRef = useRef(0);
  const prevTimelineRef = useRef([]);
  useEffect(() => {
    prevStepRef.current = currentStep;
    prevTimelineRef.current = timeline;
  }, [currentStep, timeline]);

  const containerRef    = useRef(null);
  const logEndRef       = useRef(null);
  const playIntervalRef = useRef(null);

  const [codeHeight, setCodeHeight] = useState(240);
  const [logWidth, setLogWidth] = useState(380);
  const treeLogDragStart = useRef({ x: 0, y: 0 });
  const treeLogPanelStart = useRef({ x: 0, y: 0 });
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeUser, setActiveUser] = useState(() => getActiveUser());
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(() => !hasSeenOnboarding() && !getActiveUser());
  const [chatMessages, setChatMessages] = useState(() => {
    const loaded = loadUserChatMessages(getActiveUser()?.email);
    if (loaded && loaded.length > 0) return loaded;
    return [
      { sender: 'bot', role: 'assistant', text: '👋 Hi! I\'m your AI coding assistant powered by Gemini.\n\nAsk me anything:\n• "Explain binary search"\n• "Fix my code"\n• "Write a bubble sort in Python"\n• "What is AVL tree rotation?"\n\nI\'m here to help!' }
    ];
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUpcomingOpen, setIsUpcomingOpen] = useState(false);
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);
  const [runnerCode, setRunnerCode] = useState('');
  const [runnerLang, setRunnerLang] = useState('Java');
  const [editorFontSize, setEditorFontSize] = useState(14);
  const [editorWordWrap, setEditorWordWrap] = useState('off');
  const [editorScroll,   setEditorScroll]   = useState(0);

  // Copy success/options modal state
  const [copyModalData, setCopyModalData] = useState({ isOpen: false, code: '', language: '' });
  const [activeCodeForChat, setActiveCodeForChat] = useState('');
  const [activeLangForChat, setActiveLangForChat] = useState('C');
  const [themeMode, setThemeMode] = useState('dark');

  const [lastActiveMode, setLastActiveMode] = useState(null);
  const [lastSetupComplete, setLastSetupComplete] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [treeCodeCopied, setTreeCodeCopied] = useState(false);

  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackName, setFeedbackName] = useState(() => getActiveUser()?.name || '');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState(() => getActiveUser()?.email || '');
  const [feedbackCategory, setFeedbackCategory] = useState('UI/UX');
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);
  const [isAdminFeedbackOpen, setIsAdminFeedbackOpen] = useState(false);
  const [feedbackSearchQuery, setFeedbackSearchQuery] = useState('');

  // Sync active user changes with feedback form and chat messages
  useEffect(() => {
    const handleAuth = (e) => {
      const user = e.detail;
      setActiveUser(user);
      if (user && user.email) {
        setFeedbackName(user.name || '');
        setFeedbackEmail(user.email || '');
      }
    };
    window.addEventListener('algoflow_auth_changed', handleAuth);
    return () => window.removeEventListener('algoflow_auth_changed', handleAuth);
  }, []);

  // Save chat messages per user
  useEffect(() => {
    if (chatMessages && chatMessages.length > 0) {
      saveUserChatMessages(activeUser?.email, chatMessages);
    }
  }, [chatMessages, activeUser?.email]);

  // Load chat messages when user changes (login/logout/switch)
  useEffect(() => {
    const loaded = loadUserChatMessages(activeUser?.email);
    if (loaded && loaded.length > 0) {
      setChatMessages(loaded);
    } else {
      setChatMessages([
        { 
          role: 'assistant', 
          sender: 'bot', 
          text: `👋 Hi ${activeUser?.name ? activeUser.name.split(' ')[0] : ''}! I'm your AI coding assistant powered by Gemini.\n\nAsk me anything:\n• "Explain binary search"\n• "Fix my code"\n• "Write a bubble sort in Python"\n• "What is AVL tree rotation?"\n\nI'm here to help!` 
        }
      ]);
    }
    if (activeUser?.email) {
      setFeedbackName(activeUser.name || '');
      setFeedbackEmail(activeUser.email || '');
    }
  }, [activeUser?.email]);

  // ── Authentication, Session and Db State variables ──
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState(() => {
    const savedRole = safeLocalStorage.getItem('userRole');
    const savedTime = safeLocalStorage.getItem('loginTime');
    if (savedRole && savedTime && Date.now() - Number(savedTime) < 3600000) {
      return savedRole;
    }
    return '';
  });

  const [loginEmailInput, setLoginEmailInput] = useState('');
  const [loginStep, setLoginStep] = useState(1); // 1: Email, 2: Password (Admin), 3: OTP (Others)
  const [loginPasswordInput, setLoginPasswordInput] = useState('');
  const [loginOtpInput, setLoginOtpInput] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginWarning, setLoginWarning] = useState('');
  const [fallbackOtp, setFallbackOtp] = useState('');
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [googleClientId, setGoogleClientId] = useState('');

  // ── OTP & Database Admin verification states ──
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [feedbackOtpCode, setFeedbackOtpCode] = useState('');
  const [isFeedbackSendingOtp, setIsFeedbackSendingOtp] = useState(false);
  const [isFeedbackVerifyingOtp, setIsFeedbackVerifyingOtp] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const feedbackScrollRef = useRef(null);

  const triggerFeedbackError = (msg) => {
    setFeedbackError(msg);
    setTimeout(() => {
      if (feedbackScrollRef.current) {
        feedbackScrollRef.current.scrollTop = feedbackScrollRef.current.scrollHeight;
      }
    }, 50);
  };

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    const savedRole = safeLocalStorage.getItem('userRole');
    const savedTime = safeLocalStorage.getItem('loginTime');
    if (savedRole && savedTime && Date.now() - Number(savedTime) < 3600000) {
      return savedRole === 'admin';
    }
    return false;
  });
  const [adminPinInput, setAdminPinInput] = useState(() => {
    const savedRole = safeLocalStorage.getItem('userRole');
    const savedTime = safeLocalStorage.getItem('loginTime');
    if (savedRole && savedTime && Date.now() - Number(savedTime) < 3600000 && savedRole === 'admin') {
      return 'Irctc@11';
    }
    return '';
  });
  const [adminErrorMessage, setAdminErrorMessage] = useState('');
  const [adminFeedbacksList, setAdminFeedbacksList] = useState([]);
  const [adminActiveTab, setAdminActiveTab] = useState('feedbacks'); // 'feedbacks' | 'deactivations' | 'crack_attempts'
  const [adminCrackAttemptsList, setAdminCrackAttemptsList] = useState([]);
  const [crackSearchQuery, setCrackSearchQuery] = useState('');
  const [crackActionLoading, setCrackActionLoading] = useState(false);
  const [adminDeactivationsList, setAdminDeactivationsList] = useState([]);
  const [adminUsersList, setAdminUsersList] = useState([]);
  const [deactivationsSubTab, setDeactivationsSubTab] = useState('requests'); // 'requests' | 'users'
  const [adminDeactivationsStats, setAdminDeactivationsStats] = useState({ total: 0, pending: 0, approved: 0, autoDeleted: 0, cancelled: 0, rejected: 0 });
  const [deactivationSearchQuery, setDeactivationSearchQuery] = useState('');
  const [deactivationActionLoading, setDeactivationActionLoading] = useState(null);
  const [adminSuccessNotice, setAdminSuccessNotice] = useState('');
  const [activeUserInfoPopup, setActiveUserInfoPopup] = useState(null);

  // Helper for computing relative time calculations from now
  const formatRelativeTime = (dateInput) => {
    if (!dateInput) return 'Never';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return 'Invalid date';
    const diffMs = Date.now() - date.getTime();
    if (diffMs < 0) return 'Just now';

    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffSeconds < 45) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    if (diffDays < 14) return `1 week ago (${diffDays} days ago)`;
    if (diffWeeks < 8) return `${diffWeeks} weeks ago (${diffDays} days ago)`;
    if (diffMonths < 12) return `${diffMonths} month${diffMonths === 1 ? '' : 's'} ago (${diffDays} days ago)`;
    return `${diffYears} year${diffYears === 1 ? '' : 's'} ago`;
  };

  // Helper for safe API requests to handle connection errors and invalid/empty responses
  const safeFetchJson = async (url, options = {}) => {
    try {
      const backend = import.meta.env.VITE_BACKEND_URL || process.env.BACKEND_URL || '';
      const cleanBackend = backend.endsWith('/') ? backend.slice(0, -1) : backend;
      const cleanUrl = url.startsWith('/') ? url : `/${url}`;
      const targetUrl = `${cleanBackend}${cleanUrl}`;

      const res = await fetch(targetUrl, options);
      
      const contentType = res.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');
      
      if (!res.ok) {
        let errorMsg = `Server returned status ${res.status}`;
        if (isJson) {
          try {
            const errData = await res.json();
            errorMsg = errData.error || errorMsg;
          } catch (_) {}
        } else {
          try {
            const text = await res.text();
            if (text && text.length < 100) errorMsg = text;
          } catch (_) {}
        }
        throw new Error(errorMsg);
      }
      
      if (!isJson) {
        throw new Error('Server did not return a JSON response.');
      }
      
      try {
        return await res.json();
      } catch (err) {
        throw new Error('Failed to parse response from server.');
      }
    } catch (err) {
      if (err.message && (err.message.startsWith('Server returned') || err.message.startsWith('Server did not') || err.message.startsWith('Failed to parse'))) {
        throw err;
      }
      if (err.message && err.message.includes('Failed to fetch')) {
        throw new Error('Could not connect to the server. Please ensure the backend is running.');
      }
      throw err;
    }
  };

  // ── DB State Saver & Loader ──
  const applyState = (sd) => {
    if (sd.appMode !== undefined) setAppMode(sd.appMode);
    if (sd.treeType !== undefined) setTreeType(sd.treeType);
    if (sd.insertedValues !== undefined) setInsertedValues(sd.insertedValues);
    if (sd.operationsLog !== undefined) setOperationsLog(sd.operationsLog);
    if (sd.customCode !== undefined) setCustomCode(sd.customCode);
    if (sd.codeLang !== undefined) setCodeLang(sd.codeLang);
    if (sd.globalDsType !== undefined) setGlobalDsType(sd.globalDsType);
    if (sd.globalDsVariety !== undefined) setGlobalDsVariety(sd.globalDsVariety);
    if (sd.globalSort !== undefined) setGlobalSort(sd.globalSort);
    if (sd.globalSearch !== undefined) setGlobalSearch(sd.globalSearch);
    if (sd.globalSortSearchTab !== undefined) setGlobalSortSearchTab(sd.globalSortSearchTab);
    if (sd.globalGraphAlgo !== undefined) setGlobalGraphAlgo(sd.globalGraphAlgo);
    if (sd.setupComplete !== undefined) setSetupComplete(sd.setupComplete);
    if (sd.currentTheme !== undefined && THEMES[sd.currentTheme]) setCurrentTheme(sd.currentTheme);
  };

  const loadStateFromLocalStorage = () => {
    try {
      const saved = safeLocalStorage.getItem('algoflow_local_state');
      if (saved) {
        const sd = JSON.parse(saved);
        applyState(sd);
      }
    } catch (err) {
      console.error("Failed to parse local state:", err);
    }
  };

  // ── DB State Saver & Loader ──
  const saveStateToDatabase = async (email, stateData) => {
    // Always persist locally first so it works offline/statically
    safeLocalStorage.setItem('algoflow_local_state', JSON.stringify(stateData));
    if (!email) return;
    try {
      await fetch('/api/user/save-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, state_data: stateData })
      });
    } catch (err) {
      console.warn("Could not auto-save state to database (running in static mode):", err);
    }
  };

  const loadStateFromDatabase = async (email) => {
    try {
      const data = await safeFetchJson(`/api/user/load-state?email=${encodeURIComponent(email)}`);
      if (data && data.success && data.state_data) {
        applyState(data.state_data);
      }
    } catch (err) {
      console.warn("Could not load state from database (running in static mode):", err);
      // Fallback to local storage if API fails
      loadStateFromLocalStorage();
    }
  };

  // On Mount: load state
  useEffect(() => {
    loadStateFromLocalStorage();

    const savedEmail = safeLocalStorage.getItem('userEmail');
    const savedTime = safeLocalStorage.getItem('loginTime');
    if (savedEmail && savedTime && Date.now() - Number(savedTime) < 3600000) {
      loadStateFromDatabase(savedEmail);
    }

    // Automatically show upcoming features on first load
    const shown = safeLocalStorage.getItem('upcoming_features_v1');
    if (!shown) {
      setIsUpcomingOpen(true);
      safeLocalStorage.setItem('upcoming_features_v1', 'true');
    }
  }, []);

  // Fetch Google Client ID on mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/auth/config');
        const contentType = res.headers.get('content-type');
        if (res.ok && contentType && contentType.includes('application/json')) {
          const data = await res.json();
          if (data && data.googleClientId) {
            setGoogleClientId(data.googleClientId);
          }
        }
      } catch (_) {
        // Running in static mode
      }
    };
    fetchConfig();
  }, []);

  // Initialize and Render Google Sign-in Button when step 1 and google are available
  useEffect(() => {
    let checkInterval;
    if (loginStep === 1 && googleClientId) {
      const initButton = () => {
        if (window.google) {
          try {
            window.google.accounts.id.initialize({
              client_id: googleClientId,
              callback: handleGoogleLogin,
            });

            const btnContainer = document.getElementById('google-signin-btn');
            if (btnContainer) {
              window.google.accounts.id.renderButton(
                btnContainer,
                { 
                  theme: 'filled_blue', 
                  size: 'large', 
                  width: btnContainer.offsetWidth || 380,
                  text: 'signin_with',
                  shape: 'rectangular'
                }
              );
            }
            if (checkInterval) clearInterval(checkInterval);
          } catch (err) {
            console.error("Failed to initialize Google login button:", err);
          }
        }
      };

      if (window.google) {
        initButton();
      } else {
        // Poll for window.google to load
        checkInterval = setInterval(initButton, 100);
      }
    }
    return () => {
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [loginStep, googleClientId]);

  // Debounced auto-save effect
  useEffect(() => {
    if (!isLoggedIn || !userEmail) return;
    const stateData = {
      appMode,
      treeType,
      insertedValues,
      operationsLog,
      customCode,
      codeLang,
      globalDsType,
      globalDsVariety,
      globalSort,
      globalSearch,
      globalSortSearchTab,
      globalGraphAlgo,
      setupComplete
    };
    
    const delayDebounce = setTimeout(() => {
      saveStateToDatabase(userEmail, stateData);
    }, 1500);

    return () => clearTimeout(delayDebounce);
  }, [
    isLoggedIn,
    userEmail,
    appMode,
    treeType,
    insertedValues,
    operationsLog,
    customCode,
    codeLang,
    globalDsType,
    globalDsVariety,
    globalSort,
    globalSearch,
    globalSortSearchTab,
    globalGraphAlgo,
    setupComplete
  ]);

  // Login Handlers
  const handleCheckEmail = async () => {
    if (!loginEmailInput.trim()) {
      setLoginError("Please enter your email address.");
      return;
    }
    if (!loginEmailInput.includes('@') || !loginEmailInput.includes('.')) {
      setLoginError("Please enter a valid email address.");
      return;
    }

    setLoginError('');
    setLoginWarning('');
    setFallbackOtp('');
    setLoginLoading(true);

    try {
      const data = await safeFetchJson('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmailInput.trim() })
      });
      
      if (data.warning) {
        setLoginWarning(data.warning);
      }
      if (data.otp) {
        setFallbackOtp(data.otp);
      }
      
      if (data.action === 'password') {
        setLoginStep(2);
      } else {
        setLoginStep(3);
      }
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    setLoginError('');
    setLoginLoading(true);
    try {
      const data = await safeFetchJson('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential })
      });

      localStorage.setItem('userEmail', data.email);
      localStorage.setItem('userRole', data.role);
      localStorage.setItem('loginTime', Date.now().toString());

      setUserEmail(data.email);
      setUserRole(data.role);
      setIsLoggedIn(true);

      if (data.role === 'admin') {
        setIsAdminAuthenticated(true);
        setAdminPinInput('Irctc@11');
      }

      await loadStateFromDatabase(data.email);
    } catch (err) {
      setLoginError(err.message || 'Google authentication failed.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    if (!loginPasswordInput.trim()) {
      setLoginError("Please enter the password.");
      return;
    }

    setLoginError('');
    setLoginLoading(true);

    try {
      const data = await safeFetchJson('/api/auth/login-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmailInput.trim(),
          password: loginPasswordInput.trim()
        })
      });

      localStorage.setItem('userEmail', data.email);
      localStorage.setItem('userRole', data.role);
      localStorage.setItem('loginTime', Date.now().toString());

      setUserEmail(data.email);
      setUserRole(data.role);
      setIsAdminAuthenticated(true);
      setAdminPinInput('Irctc@11');
      setIsLoggedIn(true);

      await loadStateFromDatabase(data.email);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleUserOtpLogin = async () => {
    if (!loginOtpInput.trim()) {
      setLoginError("Please enter the 6-digit verification code.");
      return;
    }

    setLoginError('');
    setLoginLoading(true);

    try {
      const data = await safeFetchJson('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmailInput.trim(),
          otp: loginOtpInput.trim()
        })
      });

      localStorage.setItem('userEmail', data.email);
      localStorage.setItem('userRole', data.role);
      localStorage.setItem('loginTime', Date.now().toString());

      setUserEmail(data.email);
      setUserRole(data.role);
      setIsLoggedIn(true);

      await loadStateFromDatabase(data.email);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoginError('');
    setLoginWarning('');
    setFallbackOtp('');
    setIsResendingOtp(true);
    try {
      const data = await safeFetchJson('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmailInput.trim() })
      });
      if (data.warning) {
        setLoginWarning(data.warning);
      }
      if (data.otp) {
        setFallbackOtp(data.otp);
      }
      alert('A new verification code has been generated.');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setIsResendingOtp(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('loginTime');
    setUserEmail('');
    setUserRole('');
    setIsAdminAuthenticated(false);
    setAdminPinInput('');
    setIsLoggedIn(false);
    setAppMode(null);
    setSetupComplete(false);
    setLoginStep(1);
    setLoginEmailInput('');
    setLoginPasswordInput('');
    setLoginOtpInput('');
    setLoginWarning('');
    setFallbackOtp('');
  };

  // Submit feedback directly
  const submitDirectFeedback = async () => {
    // Strictly enforce verified Google user details if logged in
    const isGoogleUser = activeUser && activeUser.email && !activeUser.isGuest;
    const nameTrimmed = (isGoogleUser ? activeUser.name : feedbackName).trim();
    const emailTrimmed = (isGoogleUser ? activeUser.email : feedbackEmail).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (rating === 0) {
      triggerFeedbackError("Selecting a star rating is compulsory. Please select a rating (1-5 stars).");
      return;
    }
    if (!nameTrimmed) {
      triggerFeedbackError("Please enter your name.");
      return;
    }
    if (!emailTrimmed) {
      triggerFeedbackError("Please enter your email address.");
      return;
    }
    if (!emailRegex.test(emailTrimmed)) {
      triggerFeedbackError("Please enter a valid email address (e.g. name@example.com) so we can update you on your feedback.");
      return;
    }
    if (!feedbackText.trim()) {
      triggerFeedbackError("Please enter some feedback message.");
      return;
    }

    // Check for restricted words/pornstars
    const restrictedInName = findAllRestrictedWords(nameTrimmed);
    const restrictedInEmail = findAllRestrictedWords(emailTrimmed);
    const restrictedInText = findAllRestrictedWords(feedbackText);

    let isRestricted = false;
    let restrictedWord = null;
    let restrictedWordsList = [];
    let restrictedField = null;

    if (restrictedInName.length > 0) {
      isRestricted = true;
      restrictedWordsList = restrictedInName;
      restrictedWord = restrictedInName[0];
      restrictedField = 'name';
    } else if (restrictedInEmail.length > 0) {
      isRestricted = true;
      restrictedWordsList = restrictedInEmail;
      restrictedWord = restrictedInEmail[0];
      restrictedField = 'email';
    } else if (restrictedInText.length > 0) {
      isRestricted = true;
      restrictedWordsList = restrictedInText;
      restrictedWord = restrictedInText[0];
      restrictedField = 'message';
    }

    if (isRestricted) {
      const flaggedDisplay = restrictedWordsList.map(w => `"${w}"`).join(', ');
      triggerFeedbackError(`Inappropriate language detected in your ${restrictedField} (${flaggedDisplay}). Please modify your input and submit again.`);

      // Log restricted attempt in database
      const payload = {
        name: nameTrimmed,
        email: emailTrimmed,
        rating,
        category: feedbackCategory,
        text: feedbackText.trim(),
        restricted_word: restrictedWord,
        restricted_field: restrictedField
      };

      try {
        await safeFetchJson('/api/feedback/submit-direct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        console.log("💾 Restricted attempt logged in database.");
      } catch (err) {
        console.warn("Restricted attempt database logging failed:", err);
      }
      return; // Do NOT advance to success screen
    }

    // Normal clean flow
    setFeedbackError('');
    setIsFeedbackSubmitted(true); // Optimistically show success screen instantly
    
    const payload = {
      name: nameTrimmed,
      email: emailTrimmed,
      rating,
      category: feedbackCategory,
      text: feedbackText.trim()
    };

    // Run API call in the background
    (async () => {
      try {
        await safeFetchJson('/api/feedback/submit-direct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        console.log("💾 Background feedback saved to database successfully.");
      } catch (err) {
        console.warn("Background feedback database submission failed, saving locally:", err);
        // Save locally as fallback
        try {
          const localFeedbacks = JSON.parse(localStorage.getItem('algoflow_feedbacks') || '[]');
          localFeedbacks.push({
            ...payload,
            created_at: new Date().toISOString()
          });
          localStorage.setItem('algoflow_feedbacks', JSON.stringify(localFeedbacks));
        } catch (_) {}
      }
    })();
  };

  // ── Feedback submission — no OTP, direct save to Neon ──
  const sendFeedbackOtp = async () => {
    // Skip OTP entirely — just submit directly
    await submitDirectFeedback();
  };

  const verifyOtpAndSubmit = async () => {
    if (rating === 0) {
      triggerFeedbackError("Selecting a star rating is compulsory. Please select a rating (1-5 stars).");
      return;
    }
    if (!feedbackOtpCode.trim()) {
      triggerFeedbackError("Please enter the 6-digit verification code.");
      return;
    }
    const restrictedInOtpText = findAllRestrictedWords(feedbackText);
    if (restrictedInOtpText.length > 0) {
      const flaggedDisplay = restrictedInOtpText.map(w => `"${w}"`).join(', ');
      triggerFeedbackError(`Inappropriate language detected in your message (${flaggedDisplay}). Please modify your input and submit again.`);
      return;
    }

    setFeedbackError('');
    setIsFeedbackVerifyingOtp(true);
    try {
      await safeFetchJson('/api/feedback/verify-and-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: feedbackEmail.trim(),
          otp: feedbackOtpCode.trim(),
          rating,
          category: feedbackCategory,
          text: feedbackText.trim()
        })
      });
      setIsFeedbackSubmitted(true);
    } catch (err) {
      setFeedbackError(err.message);
    } finally {
      setIsFeedbackVerifyingOtp(false);
    }
  };

  const loginAdminConsole = async () => {
    if (!adminPinInput.trim()) {
      setAdminErrorMessage("Please enter your developer security PIN.");
      return;
    }

    setAdminErrorMessage('');
    try {
      await safeFetchJson('/api/admin/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          pin: adminPinInput.trim(),
          email: activeUser?.email || '',
          name: activeUser?.name || ''
        })
      });
      setIsAdminAuthenticated(true);
      fetchAdminFeedbacks(adminPinInput.trim());
      fetchAdminDeactivations(adminPinInput.trim());
      fetchAdminCrackAttempts(adminPinInput.trim());
    } catch (err) {
      setAdminErrorMessage(err.message);
    }
  };

  const fetchAdminCrackAttempts = async (pinCode) => {
    try {
      const data = await safeFetchJson('/api/admin/verify-pin', {
        method: 'GET',
        headers: { 'Authorization': pinCode }
      });
      if (data && data.attempts) {
        setAdminCrackAttemptsList(Array.isArray(data.attempts) ? data.attempts : []);
      }
    } catch (err) {
      console.error("Failed to fetch crack attempts from Neon:", err);
    }
  };

  const handleDeleteCrackAttempt = async (id = null) => {
    const pin = adminPinInput.trim() || 'Irctc@11';
    const confirmPrompt = id 
      ? "Delete this crack attempt record from history?"
      : "Are you sure you want to clear ALL developer crack attempt logs?";
    if (!window.confirm(confirmPrompt)) return;

    setCrackActionLoading(true);
    try {
      await safeFetchJson(`/api/admin/verify-pin${id ? `?id=${id}` : ''}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': pin,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(id ? { id } : {})
      });
      setAdminSuccessNotice(id ? "Crack attempt log removed." : "All crack attempt logs cleared.");
      fetchAdminCrackAttempts(pin);
    } catch (err) {
      setAdminErrorMessage(err.message);
    } finally {
      setCrackActionLoading(false);
    }
  };

  const fetchAdminFeedbacks = async (pinCode) => {
    try {
      const data = await safeFetchJson('/api/admin/feedbacks', {
        method: 'GET',
        headers: { 'Authorization': pinCode }
      });
      setAdminFeedbacksList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch database feedbacks:", err);
    }
  };

  const fetchAdminDeactivations = async (pinCode) => {
    try {
      const data = await safeFetchJson('/api/admin/deactivations', {
        method: 'GET',
        headers: { 'Authorization': pinCode }
      });
      if (data && data.deactivations) {
        setAdminDeactivationsList(Array.isArray(data.deactivations) ? data.deactivations : []);
        if (data.stats) {
          setAdminDeactivationsStats(data.stats);
        }
      }
      if (data && data.users) {
        setAdminUsersList(Array.isArray(data.users) ? data.users : []);
      }
    } catch (err) {
      console.error("Failed to fetch database deactivations:", err);
    }
  };

  const handleAdminDeactivationAction = async (id, email, action, extraPayload = {}) => {
    let confirmPrompt = '';
    if (action === 'approve') {
      confirmPrompt = `⚡ APPROVE IMMEDIATE DELETION\n\nAre you sure you want to approve immediate deactivation for ${email}?\n\nThis will permanently delete this user account and all credentials from the database immediately!`;
    } else if (action === 'reject') {
      confirmPrompt = `✕ REJECT DEACTIVATION\n\nAre you sure you want to restore ${email} to active status?`;
    } else if (action === 'delete_log') {
      confirmPrompt = `🗑️ DELETE HISTORY LOG\n\nRemove this deactivation entry from the history log?`;
    } else if (action === 'mark_pending') {
      confirmPrompt = `🔄 RESET TO PENDING\n\nReset status for ${email} back to Pending Approval with a 7-day timer?`;
    }
    // Note: 'force_deactivate' runs automatically without blocking confirm prompt!

    if (confirmPrompt && !window.confirm(confirmPrompt)) return;

    setDeactivationActionLoading(id || email);
    try {
      const res = await safeFetchJson('/api/admin/deactivations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': adminPinInput.trim() || 'Irctc@11'
        },
        body: JSON.stringify({ action, id, email, ...extraPayload })
      });
      const msg = res.message || `Action "${action}" completed successfully!`;
      setAdminSuccessNotice(msg);
      setTimeout(() => setAdminSuccessNotice(''), 7000);
      await fetchAdminDeactivations(adminPinInput.trim() || 'Irctc@11');
      if (action === 'force_deactivate') {
        // Automatically switch to requests view so the admin immediately inspects the recorded details
        setDeactivationsSubTab('requests');
      }
    } catch (err) {
      alert(err.message || `Failed to ${action} deactivation.`);
    } finally {
      setDeactivationActionLoading(null);
    }
  };

  const clearAdminFeedbacks = async () => {
    if (!confirm("Are you sure you want to permanently clear all feedback entries from PostgreSQL database?")) {
      return;
    }

    try {
      await safeFetchJson('/api/admin/clear', {
        method: 'DELETE',
        headers: { 'Authorization': adminPinInput.trim() }
      });
      alert("All feedback logs cleared successfully from database!");
      setAdminFeedbacksList([]);
    } catch (err) {
      alert(err.message || "Failed to clear feedbacks.");
      console.error("Failed to clear feedbacks:", err);
    }
  };



  // Secret admin console shortcut: Ctrl + Shift + A
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminFeedbackOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCopyTrigger = (code, lang) => {
    setCopyModalData({ isOpen: true, code, language: lang });
  };

  // Sync theme mode type (dark/light) when theme changes
  useEffect(() => {
    if (THEMES[currentTheme]) {
      setThemeMode(THEMES[currentTheme].type);
    }
  }, [currentTheme]);

  // Sync Tree / Code Validator / Line Debugger changes to chatbot context
  useEffect(() => {
    if (appMode === 'MAIN_VIS') {
      const treeCode = getFullCodeTemplate(codeLang, treeType, showDeletionsInCode ? operationsLog : insertedValues.map(v => ({ op: 'insert', val: v })));
      setActiveCodeForChat(treeCode);
      setActiveLangForChat(codeLang);
    } else if (appMode === 'CODE_VAL_VIS' || appMode === 'LINE_BY_LINE_VIS') {
      setActiveCodeForChat(customCode);
      setActiveLangForChat(codeLang);
    }
  }, [appMode, codeLang, treeType, showDeletionsInCode, operationsLog, insertedValues, customCode]);

  // Synchronize Live Screen State to Centralized Telemetry Bridge
  useEffect(() => {
    if (!appMode) {
      setScreenContext({
        screenTitle: 'Home Dashboard',
        activeAlgo: 'None',
        currentStep: 0,
        totalSteps: 0,
        currentStepMessage: 'Home Dashboard active.',
        recentLogs: [],
        screenDataSummary: 'AlgoFlow Studio Home Dashboard active.',
        lastErrorOrIssue: null
      });
      document.title = 'AlgoFlow Studio - Interactive Algorithm & Data Structure Visualizer';
      return;
    }

    let title = 'Home Dashboard';
    let algo = 'None';
    let dataSum = 'AlgoFlow Studio Home Dashboard active.';

    if (appMode === 'GRAPH_VIS') {
      title = 'Graph Visualizer';
      algo = globalGraphAlgo || 'Graph';
      dataSum = 'Graph algorithms studio active.';
    } else if (appMode === 'SORT_SEARCH_VIS') {
      title = `${globalSortSearchTab || 'Sorting'} Visualizer`;
      algo = globalSortSearchTab === 'Search' ? (globalSearch || 'Binary Search') : (globalSort || 'Quick Sort');
      dataSum = `Sort/Search studio active in ${globalSortSearchTab} mode.`;
    } else if (appMode === 'MAIN_VIS') {
      title = `${treeType || 'BST'} Tree Visualizer`;
      algo = treeType || 'BST';
      dataSum = `Tree visualizer with ${insertedValues.length} inserted nodes.`;
    } else if (appMode === 'GENERAL_DSA_VIS') {
      title = `${globalDsType || 'Data Structure'} Visualizer`;
      algo = globalDsVariety || globalDsType;
      dataSum = `General Data Structures visualizer (${globalDsType}).`;
    } else if (appMode === 'DP_GREEDY_VIS') {
      title = 'Dynamic Programming & Greedy Visualizer';
      algo = globalDpTab || 'DP/Greedy';
      dataSum = `DP/Greedy studio active with tab ${globalDpTab}.`;
    } else if (appMode === 'LINE_BY_LINE_VIS' || appMode === 'CODE_VAL_VIS') {
      title = 'Code Debugger & Runtime Stack Inspector';
      algo = `${codeLang} Code Execution`;
      dataSum = `Active code runner inspector in ${codeLang}.`;
    } else if (appMode === 'BEGINNER_101_VIS') {
      title = 'Beginner 101 Interactive Hub';
      algo = 'B.Tech CS Foundations';
      dataSum = 'Beginner fundamentals and engineering curriculum.';
    } else if (appMode === 'DSA_NOTES_VIS' || appMode === 'DSA_STUDY_VIS' || appMode === 'DSA_SUMS_VIS') {
      title = 'DSA Notes & Interview Problems';
      algo = 'Interview Preparation';
      dataSum = 'Solved problems and conceptual notes.';
    } else if (appMode === 'JAVA_OOP_VIS') {
      title = 'Patterns Visualizer Studio';
      algo = 'Loop Patterns';
      dataSum = 'Loop patterns and shapes visualizer.';
    } else if (appMode === 'AI_RAG_MENTOR_VIS') {
      title = 'AI RAG Mentor Studio';
      algo = 'AI Mentor';
      dataSum = 'Interactive AI Mentor and career guidance studio.';
    } else if (appMode === '404') {
      title = '404 - Page Not Found';
      algo = '404';
      dataSum = 'Requested page or visualizer was not found.';
    }

    setScreenContext({
      screenTitle: title,
      activeAlgo: algo,
      screenDataSummary: dataSum
    });

    if (appMode) {
      document.title = `${title} | AlgoFlow Studio`;
    } else {
      document.title = 'AlgoFlow Studio - Interactive Algorithm & Data Structure Visualizer';
    }
  }, [appMode, treeType, globalDsType, globalDsVariety, globalSort, globalSearch, globalSortSearchTab, globalGraphAlgo, globalDpTab, insertedValues.length, codeLang]);

  // Apply theme
  useEffect(() => {
    const theme = THEMES[currentTheme] || THEMES['Neon Cyberpunk'];
    if (!theme) return;
    const root = document.documentElement;
    root.setAttribute('data-theme-type', theme.type);
    Object.entries(theme).forEach(([k, v]) => {
      if (k !== 'bodyBg' && k !== 'type') {
        root.style.setProperty(k, v);
      }
    });
    root.style.setProperty('--body-bg', theme['--bg-primary']);
    root.style.colorScheme = theme.type;
    document.body.style.backgroundColor = theme['--bg-primary'];
    document.body.style.backgroundImage = theme.bodyBg;
    try {
      localStorage.setItem('algoflow_theme', currentTheme);
    } catch (e) {}
  }, [currentTheme]);

  const handleDragStart = e => {
    e.preventDefault();
    const startY = e.clientY, startH = codeHeight;
    const drag = ev => setCodeHeight(Math.max(100, Math.min(startH + (startY - ev.clientY), window.innerHeight - 200)));
    const end  = () => { document.removeEventListener('mousemove', drag); document.removeEventListener('mouseup', end); };
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', end);
  };

  const handleColDragStart = e => {
    if (e.cancelable) e.preventDefault();
    const isTouch = e.type.startsWith('touch');
    const startX = isTouch ? e.touches[0].clientX : e.clientX;
    const startW = logWidth;
    const drag = ev => {
      const currentX = ev.type.startsWith('touch') ? ev.touches[0].clientX : ev.clientX;
      setLogWidth(Math.max(200, Math.min(startW + (startX - currentX), window.innerWidth - 300)));
    };
    const end  = () => {
      document.removeEventListener('mousemove', drag);
      document.removeEventListener('mouseup', end);
      document.removeEventListener('touchmove', drag);
      document.removeEventListener('touchend', end);
    };
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', end);
    document.addEventListener('touchmove', drag, { passive: false });
    document.addEventListener('touchend', end);
  };

  const handleActiveStateColDragStart = (e) => {
    if (e.cancelable) e.preventDefault();
    const isTouch = e.type.startsWith('touch');
    const startX = isTouch ? e.touches[0].clientX : e.clientX;
    const startWidth = activeStateWidth;
    const drag = (moveEvent) => {
      const currentX = moveEvent.type.startsWith('touch') ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const newWidth = Math.max(120, Math.min(600, startWidth + (currentX - startX)));
      setActiveStateWidth(newWidth);
    };
    const end = () => {
      document.removeEventListener('mousemove', drag);
      document.removeEventListener('mouseup', end);
      document.removeEventListener('touchmove', drag);
      document.removeEventListener('touchend', end);
    };
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', end);
    document.addEventListener('touchmove', drag, { passive: false });
    document.addEventListener('touchend', end);
  };

  const handleTreeLogMouseDown = (e) => {
    const handle = e.target.closest('.log-drag-handle');
    if (handle) {
      setIsDraggingTreeLog(true);
      const isTouch = e.type.startsWith('touch');
      const clientX = isTouch ? e.touches[0].clientX : e.clientX;
      const clientY = isTouch ? e.touches[0].clientY : e.clientY;
      treeLogDragStart.current = { x: clientX, y: clientY };
      treeLogPanelStart.current = { x: treeLogPosition.x, y: treeLogPosition.y };
      if (e.cancelable) e.preventDefault();
    }
  };

  const handleTreeLogResizeMouseDown = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    const isTouch = e.type.startsWith('touch');
    const startX = isTouch ? e.touches[0].clientX : e.clientX;
    const startY = isTouch ? e.touches[0].clientY : e.clientY;
    const startWidth = treeLogSize.width;
    const startHeight = treeLogSize.height;

    const handleMouseMove = (moveEvent) => {
      const currentX = moveEvent.type.startsWith('touch') ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const currentY = moveEvent.type.startsWith('touch') ? moveEvent.touches[0].clientY : moveEvent.clientY;
      const newWidth = Math.max(340, startWidth + (currentX - startX));
      const newHeight = Math.max(180, startHeight + (currentY - startY));
      setTreeLogSize({ width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleMouseMove);
      document.removeEventListener('touchend', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleMouseMove, { passive: false });
    document.addEventListener('touchend', handleMouseUp);
  };

  useEffect(() => {
    if (!isDraggingTreeLog) return;
    const handleMouseMove = (e) => {
      const isTouch = e.type.startsWith('touch');
      const clientX = isTouch ? e.touches[0].clientX : e.clientX;
      const clientY = isTouch ? e.touches[0].clientY : e.clientY;
      const dx = clientX - treeLogDragStart.current.x;
      const dy = clientY - treeLogDragStart.current.y;
      const maxX = Math.max(0, window.innerWidth - treeLogSize.width);
      const maxY = Math.max(0, window.innerHeight - treeLogSize.height);
      setTreeLogPosition({
        x: Math.max(0, Math.min(maxX, treeLogPanelStart.current.x + dx)),
        y: Math.max(0, Math.min(maxY, treeLogPanelStart.current.y + dy))
      });
    };
    const handleMouseUp = () => {
      setIsDraggingTreeLog(false);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleMouseMove, { passive: false });
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDraggingTreeLog, treeLogSize]);

  // Auto-detect language
  useEffect(() => {
    if (!customCode) return;
    if (customCode.includes('#include') || customCode.includes('cout <<')) setCodeLang('C++');
    else if (customCode.includes('public static void main') || customCode.includes('System.out.print')) setCodeLang('Java');
    else if ((customCode.includes('def ') || customCode.includes('print(')) && !customCode.includes(';')) setCodeLang('Python');
    else if (customCode.includes('console.log') || customCode.includes('function ')) setCodeLang('JS');
  }, [customCode]);

  // Drag to scroll functionality on tree visualizer container (works with mouse and touch)
  useEffect(() => {
    const slider = containerRef.current;
    if (!slider) return;
    let isDown = false;
    let startX, startY;
    let scrollLeft, scrollTop;

    const handleStart = (e) => {
      // Don't drag if clicking buttons, select dropdowns, inputs, or interactive tags
      if (e.target.closest('button') || e.target.closest('select') || e.target.closest('input')) return;
      isDown = true;
      slider.style.cursor = 'grabbing';
      const pageX = e.pageX || (e.touches && e.touches[0].pageX);
      const pageY = e.pageY || (e.touches && e.touches[0].pageY);
      startX = pageX - slider.offsetLeft;
      startY = pageY - slider.offsetTop;
      scrollLeft = slider.scrollLeft;
      scrollTop = slider.scrollTop;
    };

    const handleEnd = () => {
      isDown = false;
      slider.style.cursor = 'grab';
    };

    const handleMove = (e) => {
      if (!isDown) return;
      // Only prevent default on touchmove to avoid breaking other controls, and prevent bounce scroll
      if (e.type === 'touchmove') e.preventDefault();
      const pageX = e.pageX || (e.touches && e.touches[0].pageX);
      const pageY = e.pageY || (e.touches && e.touches[0].pageY);
      const x = pageX - slider.offsetLeft;
      const y = pageY - slider.offsetTop;
      const walkX = (x - startX) * 1.5;
      const walkY = (y - startY) * 1.5;
      slider.scrollLeft = scrollLeft - walkX;
      slider.scrollTop = scrollTop - walkY;
    };

    slider.addEventListener('mousedown', handleStart);
    slider.addEventListener('mouseleave', handleEnd);
    slider.addEventListener('mouseup', handleEnd);
    slider.addEventListener('mousemove', handleMove);

    slider.addEventListener('touchstart', handleStart);
    slider.addEventListener('touchend', handleEnd);
    slider.addEventListener('touchmove', handleMove, { passive: false });

    return () => {
      slider.removeEventListener('mousedown', handleStart);
      slider.removeEventListener('mouseleave', handleEnd);
      slider.removeEventListener('mouseup', handleEnd);
      slider.removeEventListener('mousemove', handleMove);

      slider.removeEventListener('touchstart', handleStart);
      slider.removeEventListener('touchend', handleEnd);
      slider.removeEventListener('touchmove', handleMove);
    };
  }, [appMode]);

  // ── Enhanced Code Validator logic moved to top ─────────
  const validateCode = (code, lang) => {
    const errors = [];
    if (!code.trim()) return ['Code is empty.'];
    if (lang === 'Java' && !code.includes('class')) errors.push('Java code must contain a class definition.');
    return errors;
  };

  const extractOutput = (code, lang) => {
    // This is a fallback parser if network execution fails
    const outputs = [];
    const lines = code.split('\n');
    lines.forEach(line => {
      let match;
      if (lang === 'Java') match = line.match(/System\.out\.print(?:ln)?\s*\((.*?)\)\s*;/);
      else if (lang === 'C++') match = line.match(/cout\s*<<\s*(.*?)\s*(?:<<\s*endl\s*)?;/);
      else if (lang === 'Python') match = line.match(/print\s*\((.*?)\)/);
      if (match) {
        let val = match[1].trim().replace(/['"]/g, '');
        outputs.push(val);
      }
    });
    return outputs;
  };


  const enterMode = mode => {
    setIsPageLoading(true);
    window.location.hash = mode;
    setAppMode(mode);
    if (mode === 'LINE_BY_LINE_VIS') {
      setSetupComplete(isLineDebuggerSupported(codeLang));
    } else {
      const isStandalone = ['BEGINNER_101_VIS', 'GENERAL_DSA_VIS', 'SORT_SEARCH_VIS', 'GRAPH_VIS', 'DP_GREEDY_VIS', 'JAVA_OOP_VIS', 'DSA_NOTES_VIS', 'DSA_STUDY_VIS', 'DSA_SUMS_VIS'].includes(mode);
      setSetupComplete(isStandalone);
    }
    setTimeout(() => setIsPageLoading(false), 220);
  };
  const goBack    = () => {
    setIsPageLoading(true);
    window.location.hash = '';
    setAppMode(null);
    setSetupComplete(false);
    setTimeout(() => setIsPageLoading(false), 180);
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').replace(/^\//, '').trim();
      const validModes = ['BEGINNER_101_VIS', 'GENERAL_DSA_VIS', 'SORT_SEARCH_VIS', 'MAIN_VIS', 'GRAPH_VIS', 'DP_GREEDY_VIS', 'JAVA_OOP_VIS', 'DSA_NOTES_VIS', 'DSA_STUDY_VIS', 'DSA_SUMS_VIS', 'LINE_BY_LINE_VIS', 'CODE_VAL_VIS', 'AI_RAG_MENTOR_VIS'];
      if (!hash) {
        setAppMode(null);
      } else if (validModes.includes(hash)) {
        setAppMode(hash);
        if (hash === 'LINE_BY_LINE_VIS') {
          setSetupComplete(isLineDebuggerSupported(codeLang));
        } else {
          const isStandalone = ['BEGINNER_101_VIS', 'GENERAL_DSA_VIS', 'SORT_SEARCH_VIS', 'GRAPH_VIS', 'DP_GREEDY_VIS', 'JAVA_OOP_VIS', 'DSA_NOTES_VIS', 'DSA_STUDY_VIS', 'DSA_SUMS_VIS', 'CODE_VAL_VIS', 'AI_RAG_MENTOR_VIS'].includes(hash);
          if (isStandalone) setSetupComplete(true);
        }
      } else {
        setAppMode('404');
        setSetupComplete(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [codeLang]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      const hasData = insertedValues.length > 0 || customCode.trim().length > 0 || timeline.length > 0;
      if (appMode && hasData) {
        e.preventDefault();
        e.returnValue = 'Refreshing will erase data. Are you sure?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [appMode, insertedValues.length, customCode, timeline.length]);




  const handleCopyTreeCode = () => {
    const rawCode = getFullCodeTemplate(codeLang, treeType, showDeletionsInCode ? operationsLog : insertedValues.map(v => ({ op: 'insert', val: v })));
    copyToClipboard(rawCode).then(() => {
      setTreeCodeCopied(true);
      setTimeout(() => setTreeCodeCopied(false), 2000);
      handleCopyTrigger(rawCode, codeLang);
    }).catch(err => console.error("Clipboard copy failed:", err));
  };

  const handleClear = () => {
    setTimeline([]); setCurrentStep(0); setIsPlaying(false);
    setInsertedValues([]); setOperationsLog([]); setAnalysisResult(null);
    bTreeRef.current = new BTreeEngine(bTreeOrder, false, splitStrategy);
    bPlusTreeRef.current = new BTreeEngine(bTreeOrder, true, splitStrategy);
    rbEngineRef.current = new RBEngine();
  };

  const prevTreeTypeRef = useRef(treeType);

  const rebuildTimeline = (targetTreeType, targetBTreeOrder, targetSplitStrategy) => {
    if (insertedValues.length === 0) {
      setTimeline([]);
      setCurrentStep(0);
      setIsPlaying(false);
      bTreeRef.current = new BTreeEngine(targetBTreeOrder, false, targetSplitStrategy);
      bPlusTreeRef.current = new BTreeEngine(targetBTreeOrder, true, targetSplitStrategy);
      rbEngineRef.current = new RBEngine();
      return;
    }

    const bTree = new BTreeEngine(targetBTreeOrder, false, targetSplitStrategy);
    const bPlusTree = new BTreeEngine(targetBTreeOrder, true, targetSplitStrategy);
    bTreeRef.current = bTree;
    bPlusTreeRef.current = bPlusTree;
    rbEngineRef.current = new RBEngine();

    let frames = [];
    let logs = [];
    let curRoot = null;
    let heapArr = [];
    let segValues = [];
    let fenValues = [];
    let graphValues = [];

    for (const val of insertedValues) {
      if (targetTreeType === 'MIN_HEAP' || targetTreeType === 'MAX_HEAP') {
        const res = simulateHeap(val, heapArr, logs, targetTreeType === 'MAX_HEAP');
        frames.push(...res.frames);
        heapArr = res.finalArr;
        logs = res.frames[res.frames.length - 1].logs;
      } else if (targetTreeType === 'BST' || targetTreeType === 'AVL') {
        const f = simulateBST(curRoot, val, logs);
        frames.push(...f);
        curRoot = f[f.length - 1].root;
        logs = f[f.length - 1].logs;
      } else if (targetTreeType === 'B_TREE' || targetTreeType === 'B_PLUS_TREE') {
        logs.push({ text: `─── ${targetTreeType === 'B_PLUS_TREE' ? 'B+ Tree' : 'B-Tree'} Insert(${val}) ───`, type: 'normal' });
        const rec = (h, r) => {
          const t = targetTreeType === 'B_TREE' ? bTree : bPlusTree;
          frames.push(new Frame(t.root, logs, h, r));
        };
        if (targetTreeType === 'B_TREE') bTree.insert(val, logs, rec);
        else bPlusTree.insert(val, logs, rec);
        rec(val, null);
      } else if (targetTreeType === 'SEGMENT_TREE') {
        const f = simulateSegTree(val, segValues, logs);
        frames.push(...f);
        curRoot = f[f.length - 1].root;
        logs = f[f.length - 1].logs;
        segValues.push(val);
      } else if (targetTreeType === 'FENWICK_TREE') {
        const f = simulateFenwick(val, fenValues, logs);
        frames.push(...f);
        curRoot = f[f.length - 1].root;
        logs = f[f.length - 1].logs;
        fenValues.push(val);
      } else if (targetTreeType === 'RB_TREE') {
        const f = simulateRB(val, logs);
        frames.push(...f);
        logs = f[f.length - 1].logs;
      } else if (targetTreeType === 'BFS_TREE' || targetTreeType === 'DFS_TREE') {
        const f = simulateGraphTree(val, graphValues, logs, targetTreeType === 'BFS_TREE' ? 'BFS' : 'DFS');
        frames.push(...f);
        logs = f[f.length - 1].logs;
        graphValues.push(val);
      }
    }

    setTimeline(frames);
    setCurrentStep(frames.length > 0 ? frames.length - 1 : 0);
    setIsPlaying(false);
  };

  useEffect(() => {
    const isGraph = (t) => t === 'BFS_TREE' || t === 'DFS_TREE';
    const wasGraph = isGraph(prevTreeTypeRef.current);
    const nowGraph = isGraph(treeType);

    if (wasGraph !== nowGraph) {
      handleClear();
    } else {
      rebuildTimeline(treeType, bTreeOrder, splitStrategy);
    }
    prevTreeTypeRef.current = treeType;
  }, [treeType, bTreeOrder, splitStrategy]);

  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setCurrentStep(p => { if (p < timeline.length - 1) return p + 1; setIsPlaying(false); return p; });
      }, animationSpeed);
    } else clearInterval(playIntervalRef.current);
    return () => clearInterval(playIntervalRef.current);
  }, [isPlaying, timeline.length, animationSpeed]);

  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [currentStep]);

  // ── Simulations ─────────────────────────────────────────────────────────
  const simulateBST = (startRoot, val, prevLogs) => {
    const frames = []; const logs = [...prevLogs];
    logs.push({ text: `─── Insert(${val}) ───`, type: 'normal' });
    const rw = { current: cloneTree(startRoot) };
    const rec = (h, r) => frames.push(new Frame(rw.current, logs, h, r));
    let performedRotation = null;

    const ins = (node, v) => {
      if (!node) { logs.push({ text: `✦ Create Node(${v})`, type: 'normal' }); return new TreeNode(v); }
      logs.push({ text: `Compare ${v} vs ${node.value} → ${v < node.value ? 'left' : 'right'}`, type: 'normal' });
      rec(node.value, null);
      if (v < node.value) { node.left  = ins(node.left,  v); rec(node.value, performedRotation); }
      else if (v > node.value) { node.right = ins(node.right, v); rec(node.value, performedRotation); }
      else { logs.push({ text: `Duplicate ${v} skipped.`, type: 'normal' }); return node; }
      updateHeight(node);
      if (treeType === 'AVL') {
        const bf = getBalance(node);
        if (Math.abs(bf) > 1) { logs.push({ text: `⚡ Imbalance at ${node.value} [BF:${bf}]`, type: 'rotation' }); rec(node.value, `Imbalance at ${node.value} (BF:${bf})`); }
        if (bf >  1 && v < node.left.value)  { performedRotation = `LL Case: Single Right Rotation at ${node.value}`; logs.push({ text: `→ ${performedRotation}`, type: 'rotation' }); return rightRotate(node); }
        if (bf < -1 && v > node.right.value) { performedRotation = `RR Case: Single Left Rotation at ${node.value}`; logs.push({ text: `→ ${performedRotation}`, type: 'rotation' }); return leftRotate(node); }
        if (bf >  1 && v > node.left.value)  { 
          performedRotation = `LR Step 1: Left Rotate child (${node.left.value})`; 
          logs.push({ text: `→ LR Case Step 1: Left Rotation on left child (${node.left.value})`, type: 'rotation' }); 
          node.left = leftRotate(node.left); 
          rec(node.left.value, performedRotation);
          performedRotation = `LR Step 2: Right Rotate node (${node.value})`; 
          logs.push({ text: `→ LR Case Step 2: Right Rotation on node (${node.value})`, type: 'rotation' }); 
          return rightRotate(node); 
        }
        if (bf < -1 && v < node.right.value) { 
          performedRotation = `RL Step 1: Right Rotate child (${node.right.value})`; 
          logs.push({ text: `→ RL Case Step 1: Right Rotation on right child (${node.right.value})`, type: 'rotation' }); 
          node.right = rightRotate(node.right); 
          rec(node.right.value, performedRotation);
          performedRotation = `RL Step 2: Left Rotate node (${node.value})`; 
          logs.push({ text: `→ RL Case Step 2: Left Rotation on node (${node.value})`, type: 'rotation' }); 
          return leftRotate(node); 
        }
      }
      return node;
    };
    rw.current = ins(rw.current, val);
    logs.push({ text: `✓ Insert(${val}) done.`, type: 'normal' });
    rec(val, performedRotation ? `✅ Completed ${performedRotation}` : null);
    return frames;
  };

  const simulateSegTree = (val, prevArr, prevLogs) => {
    const logs = [...prevLogs]; 
    const arr = [...prevArr, val];
    const frames = [];
    
    logs.push({ text: `─── Segment Tree Build for [${arr.join(', ')}] ───`, type: 'normal' });
    
    const buildSkeleton = (l, r) => {
      const n = new TreeNode();
      n.range = `[${l}-${r}]`;
      n.sum = "?";
      n._l = l; n._r = r;
      if (l === r) {
        n.value = arr[l];
        return n;
      }
      const mid = Math.floor((l + r) / 2);
      n.left = buildSkeleton(l, mid);
      n.right = buildSkeleton(mid + 1, r);
      n.value = undefined;
      return n;
    };
    
    const rootSkeleton = buildSkeleton(0, arr.length - 1);
    logs.push({ text: `✦ Initialized segment tree ranges (Divide phase)`, type: 'normal' });
    frames.push(new Frame(rootSkeleton, logs, null, "Divide Phase"));
    
    const animatePostOrder = (node) => {
      if (!node) return;
      if (node._l === node._r) {
        node.sum = arr[node._l];
        node.value = node.sum;
        logs.push({ text: `↳ Leaf range ${node.range} set to ${node.sum}`, type: 'normal' });
        frames.push(new Frame(rootSkeleton, logs, node.range, `Leaf ${node.range} = ${node.sum}`));
        return;
      }
      animatePostOrder(node.left);
      animatePostOrder(node.right);
      
      node.sum = (typeof node.left.sum === 'number' ? node.left.sum : 0) + (typeof node.right.sum === 'number' ? node.right.sum : 0);
      node.value = node.sum;
      logs.push({ text: `↳ Merge ${node.range}: left(${node.left.sum}) + right(${node.right.sum}) = ${node.sum}`, type: 'normal' });
      frames.push(new Frame(rootSkeleton, logs, node.range, `Merged ${node.range}`));
    };
    
    animatePostOrder(rootSkeleton);
    logs.push({ text: `✓ Segment tree build complete. Root sum = ${rootSkeleton.sum}`, type: 'normal' });
    frames.push(new Frame(rootSkeleton, logs, null, null));
    return frames;
  };

  const buildFenwickTree = (arr) => {
    if (!arr || !arr.length) return null;
    const n = arr.length;
    const bit = new Array(n + 1).fill(0);
    const nodes = new Array(n + 1).fill(null);
    for (let i = 1; i <= n; i++) {
      bit[i] += arr[i - 1];
      let p = i + (i & -i);
      if (p <= n) bit[p] += bit[i];
    }
    for (let i = 0; i <= n; i++) {
      nodes[i] = new TreeNode(i === 0 ? "BIT" : arr[i - 1]);
      nodes[i].sum = i === 0 ? "BIT Root" : bit[i];
      nodes[i].range = i > 0 ? `[${i - (i & -i) + 1}-${i}]` : '0';
      if (i > 0) nodes[i].bitRep = i.toString(2);
      nodes[i].index = i;
      nodes[i].arrVal = i > 0 ? arr[i - 1] : null;
    }
    for (let i = 1; i <= n; i++) {
      let p = i - (i & -i);
      nodes[p].children.push(nodes[i]);
    }
    return nodes[0];
  };

  const getFenwickTreeState = (arr, bitArray) => {
    const n = arr.length;
    const nodes = new Array(n + 1).fill(null);
    for (let i = 0; i <= n; i++) {
      nodes[i] = new TreeNode(i === 0 ? "BIT" : arr[i - 1]);
      nodes[i].sum = i === 0 ? "BIT Root" : bitArray[i];
      nodes[i].range = i > 0 ? `[${i - (i & -i) + 1}-${i}]` : '0';
      if (i > 0) nodes[i].bitRep = i.toString(2);
      nodes[i].index = i;
      nodes[i].arrVal = i > 0 ? arr[i - 1] : null;
    }
    for (let i = 1; i <= n; i++) {
      let p = i - (i & -i);
      nodes[p].children.push(nodes[i]);
    }
    return nodes[0];
  };

  const simulateFenwick = (val, prevArr, prevLogs) => {
    const logs = [...prevLogs]; 
    const arr = [...prevArr, val];
    const n = arr.length;
    const frames = [];
    
    logs.push({ text: `─── Fenwick Tree Insert(${val}) at A[${n}] ───`, type: 'normal' });
    
    const finalBit = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      finalBit[i] += arr[i - 1];
      let p = i + (i & -i);
      if (p <= n) finalBit[p] += finalBit[i];
    }
    
    const updatedIndices = [];
    let c = n;
    while (c <= n) {
      updatedIndices.push(c);
      c += c & -c;
    }
    
    const currentBit = [...finalBit];
    updatedIndices.forEach(idx => { currentBit[idx] -= val; });
    
    logs.push({ text: `✦ Attach BIT node ${n} (Covers range [${n - (n & -n) + 1}-${n}])`, type: 'normal' });
    frames.push(new Frame(getFenwickTreeState(arr, currentBit), logs, n, `New BIT node ${n}`));
    
    let curr = n;
    while (curr <= n) {
      currentBit[curr] += val;
      const lsb = curr & -curr;
      logs.push({ text: `↳ Update BIT[${curr}] += ${val} (New sum=${currentBit[curr]}) via LSB jump (+${lsb})`, type: 'normal' });
      frames.push(new Frame(getFenwickTreeState(arr, currentBit), logs, curr, `BIT[${curr}] += ${val}`));
      curr += lsb;
    }
    
    logs.push({ text: `✓ Fenwick tree insert complete for value ${val} at index ${n}.`, type: 'normal' });
    frames.push(new Frame(getFenwickTreeState(arr, currentBit), logs, null, null));
    return frames;
  };

  const simulateFenwickQuery = (k, arr, prevLogs) => {
    const logs = [...prevLogs];
    const n = arr.length;
    const frames = [];
    
    if (k < 1 || k > n) {
      logs.push({ text: `⚠️ Index ${k} out of bounds (1..${n}).`, type: 'normal' });
      const currentTree = buildFenwickTree(arr);
      frames.push(new Frame(currentTree, logs, null, 'Out of bounds'));
      return frames;
    }

    const bit = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      bit[i] += arr[i - 1];
      let p = i + (i & -i);
      if (p <= n) bit[p] += bit[i];
    }
    const currentTree = buildFenwickTree(arr);

    logs.push({ text: `─── Prefix Sum Query: query(${k}) for A[1..${k}] ───`, type: 'normal' });
    let sum = 0;
    let curr = k;

    while (curr > 0) {
      const lsb = curr & -curr;
      const rangeStr = `[${curr - lsb + 1}-${curr}]`;
      sum += bit[curr];
      logs.push({ text: `✦ Read BIT[${curr}] = ${bit[curr]} (covers ${rangeStr}, LSB = ${lsb}) ➔ Running sum = ${sum}`, type: 'normal' });
      frames.push(new Frame(currentTree, logs, curr, `BIT[${curr}] = +${bit[curr]} (Sum = ${sum})`));
      curr -= lsb;
      if (curr > 0) {
        logs.push({ text: `↳ Jump to BIT[${curr}] by subtracting LSB (-${lsb})`, type: 'normal' });
      }
    }

    logs.push({ text: `✓ Prefix Sum A[1..${k}] = ${sum}`, type: 'normal' });
    frames.push(new Frame(currentTree, logs, null, `Prefix Sum(1..${k}) = ${sum}`));
    return frames;
  };

  const simulateFenwickRangeQuery = (l, r, arr, prevLogs) => {
    const logs = [...prevLogs];
    const n = arr.length;
    const frames = [];

    if (l < 1 || r > n || l > r) {
      logs.push({ text: `⚠️ Invalid range [${l}, ${r}]. Must satisfy 1 <= L <= R <= ${n}.`, type: 'normal' });
      const currentTree = buildFenwickTree(arr);
      frames.push(new Frame(currentTree, logs, null, 'Invalid range'));
      return frames;
    }

    const bit = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      bit[i] += arr[i - 1];
      let p = i + (i & -i);
      if (p <= n) bit[p] += bit[i];
    }
    const currentTree = buildFenwickTree(arr);

    logs.push({ text: `─── Range Sum Query: rangeSum(${l}, ${r}) = query(${r}) - query(${l - 1}) ───`, type: 'normal' });
    
    // Phase 1: query(r)
    let sumR = 0;
    let curr = r;
    logs.push({ text: `▶ Step 1: Compute query(${r}) [Prefix sum up to index ${r}]`, type: 'normal' });
    while (curr > 0) {
      const lsb = curr & -curr;
      sumR += bit[curr];
      logs.push({ text: `✦ Read BIT[${curr}] = ${bit[curr]} ➔ Running sum(${r}) = ${sumR}`, type: 'normal' });
      frames.push(new Frame(currentTree, logs, curr, `query(${r}): BIT[${curr}] (+${bit[curr]})`));
      curr -= lsb;
    }
    logs.push({ text: `↳ query(${r}) = ${sumR}`, type: 'normal' });

    // Phase 2: query(l - 1)
    let sumL = 0;
    if (l > 1) {
      curr = l - 1;
      logs.push({ text: `▶ Step 2: Compute query(${l - 1}) [Prefix sum up to index ${l - 1}]`, type: 'normal' });
      while (curr > 0) {
        const lsb = curr & -curr;
        sumL += bit[curr];
        logs.push({ text: `✦ Read BIT[${curr}] = ${bit[curr]} ➔ Running sum(${l - 1}) = ${sumL}`, type: 'normal' });
        frames.push(new Frame(currentTree, logs, curr, `query(${l - 1}): BIT[${curr}] (+${bit[curr]})`));
        curr -= lsb;
      }
      logs.push({ text: `↳ query(${l - 1}) = ${sumL}`, type: 'normal' });
    } else {
      logs.push({ text: `▶ Step 2: L=1, so query(0) = 0`, type: 'normal' });
    }

    const rangeSum = sumR - sumL;
    logs.push({ text: `✓ Range Sum A[${l}..${r}] = query(${r}) (${sumR}) - query(${l - 1}) (${sumL}) = ${rangeSum}`, type: 'normal' });
    frames.push(new Frame(currentTree, logs, null, `Range Sum[${l}..${r}] = ${rangeSum}`));
    return frames;
  };

  const simulateFenwickUpdate = (idx, delta, prevArr, prevLogs) => {
    const logs = [...prevLogs];
    const n = prevArr.length;
    const frames = [];

    if (idx < 1 || idx > n) {
      logs.push({ text: `⚠️ Index ${idx} out of bounds (1..${n}).`, type: 'normal' });
      const currentTree = buildFenwickTree(prevArr);
      frames.push(new Frame(currentTree, logs, null, 'Out of bounds'));
      return { frames, newArr: prevArr };
    }

    const newArr = [...prevArr];
    newArr[idx - 1] += delta;

    const bit = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      bit[i] += prevArr[i - 1];
      let p = i + (i & -i);
      if (p <= n) bit[p] += bit[i];
    }

    logs.push({ text: `─── Point Update: A[${idx}] += ${delta} (New A[${idx}] = ${newArr[idx - 1]}) ───`, type: 'normal' });

    let curr = idx;
    while (curr <= n) {
      bit[curr] += delta;
      const lsb = curr & -curr;
      logs.push({ text: `↳ Update BIT[${curr}] += ${delta} (New sum=${bit[curr]}) via LSB jump (+${lsb})`, type: 'normal' });
      frames.push(new Frame(getFenwickTreeState(newArr, bit), logs, curr, `BIT[${curr}] += ${delta}`));
      curr += lsb;
    }

    logs.push({ text: `✓ Updated index ${idx} with delta ${delta}. Fenwick Tree synced.`, type: 'normal' });
    frames.push(new Frame(getFenwickTreeState(newArr, bit), logs, null, null));
    return { frames, newArr };
  };

  const simulateFenwickDelete = (prevArr, prevLogs) => {
    const logs = [...prevLogs];
    const frames = [];
    if (!prevArr || !prevArr.length) {
      return { frames: [], newArr: [] };
    }
    const poppedVal = prevArr[prevArr.length - 1];
    const newArr = prevArr.slice(0, -1);
    const n = newArr.length;

    logs.push({ text: `─── Remove last element A[${prevArr.length}] = ${poppedVal} ───`, type: 'normal' });
    const currentTree = buildFenwickTree(newArr);
    logs.push({ text: `✓ Fenwick tree updated for ${n} element(s).`, type: 'normal' });
    frames.push(new Frame(currentTree, logs, null, `Removed A[${prevArr.length}]`));
    return { frames, newArr };
  };

  const buildHeapTree = (arr) => {
    if (!arr || !arr.length) return null;
    const nodes = arr.map(v => new TreeNode(v));
    for (let i = 0; i < arr.length; i++) {
      let leftIdx = 2 * i + 1;
      let rightIdx = 2 * i + 2;
      if (leftIdx < arr.length) nodes[i].left = nodes[leftIdx];
      if (rightIdx < arr.length) nodes[i].right = nodes[rightIdx];
    }
    return nodes[0];
  };

  const simulateHeap = (val, prevArr, prevLogs, isMax = false) => {
    const frames = [];
    const logs = [...prevLogs];
    const arr = [...prevArr, val];
    const heapTypeName = isMax ? 'Max-Heap' : 'Min-Heap';
    logs.push({ text: `─── ${heapTypeName} Insert(${val}) ───`, type: 'normal' });
    logs.push({ text: `Inserted ${val} at end of array (index ${arr.length - 1})`, type: 'normal' });
    frames.push(new Frame(buildHeapTree(arr), logs, val, null));

    let curr = arr.length - 1;
    while (curr > 0) {
      let parent = Math.floor((curr - 1) / 2);
      logs.push({ text: `Comparing ${arr[curr]} with parent ${arr[parent]}`, type: 'normal' });
      frames.push(new Frame(buildHeapTree(arr), logs, arr[curr], null));

      if ((isMax && arr[curr] > arr[parent]) || (!isMax && arr[curr] < arr[parent])) {
        logs.push({ text: `⚡ Swapping ${arr[curr]} and ${arr[parent]} to maintain ${heapTypeName} property`, type: 'rotation' });
        let temp = arr[curr];
        arr[curr] = arr[parent];
        arr[parent] = temp;
        frames.push(new Frame(buildHeapTree(arr), logs, arr[parent], `Swapped ${arr[curr]} & ${arr[parent]}`));
        curr = parent;
      } else {
        logs.push({ text: `✓ Heap property satisfied.`, type: 'normal' });
        break;
      }
    }
    frames.push(new Frame(buildHeapTree(arr), logs, val, null));
    return { frames, finalArr: arr };
  };

  const simulateHeapDelete = (prevArr, prevLogs, isMax = false) => {
    const frames = [];
    const logs = [...prevLogs];
    if (!prevArr.length) return { frames, finalArr: [] };
    const arr = [...prevArr];
    const heapTypeName = isMax ? 'Max-Heap' : 'Min-Heap';
    const extracted = arr[0];
    logs.push({ text: `─── Extract Root (${extracted}) ───`, type: 'normal' });

    if (arr.length === 1) {
      logs.push({ text: `Extracted ${extracted}. Heap is now empty.`, type: 'normal' });
      frames.push(new Frame(null, logs, null, null));
      return { frames, finalArr: [] };
    }

    const lastVal = arr.pop();
    arr[0] = lastVal;
    logs.push({ text: `Replaced root with last element (${lastVal})`, type: 'normal' });
    frames.push(new Frame(buildHeapTree(arr), logs, lastVal, null));

    let curr = 0;
    while (true) {
      let left = 2 * curr + 1;
      let right = 2 * curr + 2;
      let target = curr;

      if (left < arr.length && ((isMax && arr[left] > arr[target]) || (!isMax && arr[left] < arr[target]))) {
        target = left;
      }
      if (right < arr.length && ((isMax && arr[right] > arr[target]) || (!isMax && arr[right] < arr[target]))) {
        target = right;
      }

      if (target !== curr) {
        logs.push({ text: `⚡ Swapping ${arr[curr]} with ${arr[target]} to bubble down`, type: 'rotation' });
        let temp = arr[curr];
        arr[curr] = arr[target];
        arr[target] = temp;
        frames.push(new Frame(buildHeapTree(arr), logs, arr[target], `Swapped ${arr[curr]} & ${arr[target]}`));
        curr = target;
      } else {
        logs.push({ text: `✓ Heapification complete.`, type: 'normal' });
        break;
      }
    }
    frames.push(new Frame(buildHeapTree(arr), logs, null, null));
    return { frames, finalArr: arr };
  };

  const simulateGraphTree = (newVal, prevValues, prevLogs, type) => {
    const logs = [...prevLogs];
    const vals = [...prevValues, newVal];
    logs.push({ text: `Added input/edge: ${newVal}`, type: 'normal' });
    
    const adj = {};
    let firstNode = null;
    vals.forEach(v => {
      if (typeof v === 'string' && v.includes('-')) {
        const [u, w] = v.split('-');
        const cleanU = u.trim(), cleanW = w.trim();
        if (!firstNode) firstNode = cleanU;
        if (!adj[cleanU]) adj[cleanU] = [];
        if (!adj[cleanW]) adj[cleanW] = [];
        adj[cleanU].push(cleanW);
        adj[cleanW].push(cleanU); // undirected
      } else if (v !== undefined && v !== null) {
        const s = v.toString().trim();
        if (s) {
          if (!firstNode) firstNode = s;
          if (!adj[s]) adj[s] = [];
        }
      }
    });
    
    if (!firstNode) return [new Frame(null, logs, null, null)];
    
    const frames = [];
    const rootNode = new TreeNode(firstNode);
    const visited = new Set([firstNode]);
    const nodeMap = { [firstNode]: rootNode };
    
    logs.push({ text: `✦ Initialize ${type} Spanning Tree root: ${firstNode}`, type: 'normal' });
    frames.push(new Frame(rootNode, logs, firstNode, `Start at root ${firstNode}`));
    
    if (type === 'BFS') {
      let queue = [firstNode];
      while (queue.length > 0) {
        let curr = queue.shift();
        let currNode = nodeMap[curr];
        if (adj[curr]) {
          let nbrs = [...new Set(adj[curr])].sort();
          for (let neighbor of nbrs) {
            if (!visited.has(neighbor)) {
              visited.add(neighbor);
              let child = new TreeNode(neighbor);
              nodeMap[neighbor] = child;
              currNode.children.push(child);
              queue.push(neighbor);
              
              logs.push({ text: `↳ Discovered ${neighbor} from ${curr}`, type: 'normal' });
              frames.push(new Frame(rootNode, logs, neighbor, `BFS edge: ${curr} → ${neighbor}`));
            }
          }
        }
      }
    } else { // DFS
      const dfs = (curr, currNode) => {
        if (!adj[curr]) return;
        let nbrs = [...new Set(adj[curr])].sort();
        for (let neighbor of nbrs) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            let child = new TreeNode(neighbor);
            nodeMap[neighbor] = child;
            currNode.children.push(child);
            
            logs.push({ text: `↳ Explored ${neighbor} from ${curr}`, type: 'normal' });
            frames.push(new Frame(rootNode, logs, neighbor, `DFS path: ${curr} → ${neighbor}`));
            
            dfs(neighbor, child);
          }
        }
      };
      dfs(firstNode, rootNode);
    }
    
    logs.push({ text: `✓ Completed ${type} Spanning Tree construction`, type: 'normal' });
    frames.push(new Frame(rootNode, logs, null, null));
    return frames;
  };

  const simulateRB = (val, prevLogs) => {
    const logs = [...prevLogs];
    logs.push({ text: `─── RB-Tree Insert(${val}) ───`, type: 'normal' });
    const root = rbEngineRef.current.insert(val, logs, null);
    logs.push({ text: `✓ Tree recolored & balanced.`, type: 'normal' });
    return [new Frame(root, logs, val, null)];
  };

  const simulateBSTDelete = (startRoot, val, prevLogs) => {
    const frames = []; const logs = [...prevLogs];
    logs.push({ text: `─── Delete(${val}) ───`, type: 'normal' });
    const rw = { current: cloneTree(startRoot) };
    const rec = (h, r) => frames.push(new Frame(rw.current, logs, h, r));
    let performedRotation = null;

    const minNode = (node) => {
      let current = node;
      while (current.left !== null) current = current.left;
      return current;
    };
    
    const maxNode = (node) => {
      let current = node;
      while (current.right !== null) current = current.right;
      return current;
    };

    const del = (node, v) => {
      if (!node) { logs.push({ text: `Value ${v} not found.`, type: 'normal' }); return null; }
      logs.push({ text: `Compare ${v} vs ${node.value} → ${v < node.value ? 'left' : v > node.value ? 'right' : 'found'}`, type: 'normal' });
      rec(node.value, null);
      if (v < node.value) { node.left = del(node.left, v); rec(node.value, performedRotation); }
      else if (v > node.value) { node.right = del(node.right, v); rec(node.value, performedRotation); }
      else {
        logs.push({ text: `Deleting node ${node.value}`, type: 'normal' });
        if (!node.left && !node.right) { return null; }
        if (!node.left) { return node.right; }
        if (!node.right) { return node.left; }
        
        if (deleteStrategy === 'RIGHT') {
          const temp = minNode(node.right);
          logs.push({ text: `Right Shift: Replacing with inorder successor ${temp.value}`, type: 'normal' });
          node.value = temp.value;
          node.right = del(node.right, temp.value);
        } else {
          const temp = maxNode(node.left);
          logs.push({ text: `Left Shift: Replacing with inorder predecessor ${temp.value}`, type: 'normal' });
          node.value = temp.value;
          node.left = del(node.left, temp.value);
        }
        rec(node.value, performedRotation);
      }
      updateHeight(node);
      if (treeType === 'AVL') {
        const bf = getBalance(node);
        if (Math.abs(bf) > 1) { logs.push({ text: `⚡ Imbalance at ${node.value} [BF:${bf}]`, type: 'rotation' }); rec(node.value, `Imbalance at ${node.value} (BF:${bf})`); }
        if (bf >  1 && getBalance(node.left) >= 0)  { performedRotation = `LL Case: Single Right Rotation at ${node.value}`; logs.push({ text: `→ ${performedRotation}`, type: 'rotation' }); return rightRotate(node); }
        if (bf >  1 && getBalance(node.left) < 0)   { 
          performedRotation = `LR Step 1: Left Rotate child (${node.left.value})`; 
          logs.push({ text: `→ LR Case Step 1: Left Rotation on left child (${node.left.value})`, type: 'rotation' }); 
          node.left = leftRotate(node.left); 
          rec(node.left.value, performedRotation);
          performedRotation = `LR Step 2: Right Rotate node (${node.value})`; 
          logs.push({ text: `→ LR Case Step 2: Right Rotation on node (${node.value})`, type: 'rotation' }); 
          return rightRotate(node); 
        }
        if (bf < -1 && getBalance(node.right) <= 0) { performedRotation = `RR Case: Single Left Rotation at ${node.value}`; logs.push({ text: `→ ${performedRotation}`, type: 'rotation' }); return leftRotate(node); }
        if (bf < -1 && getBalance(node.right) > 0)  { 
          performedRotation = `RL Step 1: Right Rotate child (${node.right.value})`; 
          logs.push({ text: `→ RL Case Step 1: Right Rotation on right child (${node.right.value})`, type: 'rotation' }); 
          node.right = rightRotate(node.right); 
          rec(node.right.value, performedRotation);
          performedRotation = `RL Step 2: Left Rotate node (${node.value})`; 
          logs.push({ text: `→ RL Case Step 2: Left Rotation on node (${node.value})`, type: 'rotation' }); 
          return leftRotate(node); 
        }
      }
      return node;
    };
    rw.current = del(rw.current, val);
    logs.push({ text: `✓ Delete(${val}) done.`, type: 'normal' });
    rec(val, performedRotation ? `✅ Completed ${performedRotation}` : null);
    return frames;
  };

  const handleInsert = () => {
    let val = inputValue.trim();
    if (treeType !== 'BFS_TREE' && treeType !== 'DFS_TREE') {
      val = parseInt(val);
      if (isNaN(val)) return;
    } else if (!val) return;

    const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
    let frames = [];
    let newArr = null;

    if (treeType === 'BST' || treeType === 'AVL') {
      frames = simulateBST(prev.root, val, prev.logs);
    } else if (treeType === 'B_TREE' || treeType === 'B_PLUS_TREE') {
      const logs = [...prev.logs];
      logs.push({ text: `─── ${treeType === 'B_PLUS_TREE' ? 'B+ Tree' : 'B-Tree'} Insert(${val}) ───`, type: 'normal' });
      const rec = (h, r) => { const t = treeType === 'B_TREE' ? bTreeRef.current : bPlusTreeRef.current; frames.push(new Frame(t.root, logs, h, r)); };
      if (treeType === 'B_TREE') bTreeRef.current.insert(val, logs, rec);
      else bPlusTreeRef.current.insert(val, logs, rec);
      rec(val, null);
    } else if (treeType === 'SEGMENT_TREE') {
      frames = simulateSegTree(val, insertedValues, prev.logs);
    } else if (treeType === 'FENWICK_TREE') {
      frames = simulateFenwick(val, insertedValues, prev.logs);
    } else if (treeType === 'MIN_HEAP' || treeType === 'MAX_HEAP') {
      const res = simulateHeap(val, insertedValues, prev.logs, treeType === 'MAX_HEAP');
      frames = res.frames;
      newArr = res.finalArr;
    } else if (treeType === 'RB_TREE') {
      frames = simulateRB(val, prev.logs);
    } else if (treeType === 'BFS_TREE' || treeType === 'DFS_TREE') {
      frames = simulateGraphTree(val, insertedValues, prev.logs, treeType === 'BFS_TREE' ? 'BFS' : 'DFS');
    }

    if (newArr) {
      setInsertedValues(newArr);
    } else {
      setInsertedValues(p => [...p, val]);
    }
    setOperationsLog(p => [...p, { op: 'insert', val }]);
    setTimeline(p => [...p, ...frames]);
    setInputValue('');
    setIsPlaying(true);
  };

  const handleDelete = () => {
    if (treeType === 'MIN_HEAP' || treeType === 'MAX_HEAP') {
      const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
      const res = simulateHeapDelete(insertedValues, prev.logs, treeType === 'MAX_HEAP');
      if (!res.frames.length) return;
      setInsertedValues(res.finalArr);
      setOperationsLog(p => [...p, { op: 'delete', val: 'root' }]);
      setTimeline(p => [...p, ...res.frames]);
      setInputValue('');
      setIsPlaying(true);
      return;
    }

    if (treeType === 'FENWICK_TREE') {
      const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
      const res = simulateFenwickDelete(insertedValues, prev.logs);
      if (!res.frames.length) return;
      setInsertedValues(res.newArr);
      setOperationsLog(p => [...p, { op: 'delete', val: 'last' }]);
      setTimeline(p => [...p, ...res.frames]);
      setInputValue('');
      setIsPlaying(true);
      return;
    }

    const val = parseInt(inputValue);
    if (isNaN(val)) return;
    const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
    let frames = [];

    if (treeType === 'BST' || treeType === 'AVL') {
      frames = simulateBSTDelete(prev.root, val, prev.logs);
    } else {
      showToast('Deletion is currently supported for BST, AVL, Heap, and Fenwick trees.', 'error');
      return;
    }

    setInsertedValues(p => p.filter(v => v !== val));
    setOperationsLog(p => [...p, { op: 'delete', val }]);
    setTimeline(p => [...p, ...frames]);
    setInputValue('');
    setIsPlaying(true);
  };

  const handleFenwickQuery = (targetK) => {
    const k = targetK !== undefined ? parseInt(targetK) : parseInt(fenwickQueryIdx || inputValue);
    if (isNaN(k) || k < 1 || k > insertedValues.length) {
      showToast(`Please enter a valid index between 1 and ${insertedValues.length}.`, 'error');
      return;
    }
    const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
    const frames = simulateFenwickQuery(k, insertedValues, prev.logs);
    setTimeline(p => [...p, ...frames]);
    setIsPlaying(true);
  };

  const handleFenwickRangeQuery = (customL, customR) => {
    const l = customL !== undefined ? parseInt(customL) : parseInt(fenwickRangeL);
    const r = customR !== undefined ? parseInt(customR) : parseInt(fenwickRangeR);
    if (isNaN(l) || isNaN(r) || l < 1 || r > insertedValues.length || l > r) {
      showToast(`Please enter valid indices with 1 <= L <= R <= ${insertedValues.length}.`, 'error');
      return;
    }
    const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
    const frames = simulateFenwickRangeQuery(l, r, insertedValues, prev.logs);
    setTimeline(p => [...p, ...frames]);
    setIsPlaying(true);
  };

  const handleFenwickUpdate = (customIdx, customDelta) => {
    const idx = customIdx !== undefined ? parseInt(customIdx) : parseInt(fenwickUpdateIdx);
    const delta = customDelta !== undefined ? parseInt(customDelta) : parseInt(fenwickUpdateVal);
    if (isNaN(idx) || isNaN(delta) || idx < 1 || idx > insertedValues.length) {
      showToast(`Please enter a valid index (1..${insertedValues.length}) and delta value.`, 'error');
      return;
    }
    const prev = timeline.length > 0 ? timeline[timeline.length - 1] : new Frame(null, [], null, null);
    const { frames, newArr } = simulateFenwickUpdate(idx, delta, insertedValues, prev.logs);
    setInsertedValues(newArr);
    setOperationsLog(p => [...p, { op: 'update', idx, val: delta }]);
    setTimeline(p => [...p, ...frames]);
    setIsPlaying(true);
  };

  const analyzeCode = (jumpToEnd = false) => {
    if (!customCode.trim()) { setAnalysisResult({ type: 'error', message: 'Please paste some code first.' }); return; }
    setAnalysisResult({ type: 'loading', message: '⏳ Analyzing & compiling...' });
    setTimeout(() => {
      const errors = validateCode(customCode, codeLang);
      let nums = [];
      const re = /(?:insert|Node|push|append)\s*\([^)]*?(-?\d+)\s*\)/g; let m;
      while ((m = re.exec(customCode)) !== null) nums.push(parseInt(m[1]));
      if (!nums.length) { const am = customCode.match(/[\[{]\s*((?:-?\d+\s*,\s*)*-?\d+)\s*[\]}]/); if (am) nums = am[1].split(',').map(n => parseInt(n.trim())); }
      if (errors.length) {
        setAnalysisResult({ type: 'error', message: `Found ${errors.length} issue(s):\n${errors.join('\n')}` });
      } else {
        setAnalysisResult({ type: 'success', message: `✅ Syntax OK for ${codeLang}\n${nums.length ? `\n🌳 Detected ${nums.length} insertion(s) — visualizing!` : '\nNo tree insertions detected.'}` });
        if (nums.length) { 
          let frames=[],logs=[],arr=[],curRoot=null; bTreeRef.current=new BTreeEngine(bTreeOrder,false,splitStrategy); bPlusTreeRef.current=new BTreeEngine(bTreeOrder,true,splitStrategy); rbEngineRef.current=new RBEngine(); 
          let heapArr = [];
          for(const val of nums){if(isNaN(val))continue;if(treeType==='MIN_HEAP'||treeType==='MAX_HEAP'){const res=simulateHeap(val,heapArr,logs,treeType==='MAX_HEAP');frames.push(...res.frames);heapArr=res.finalArr;logs=res.frames[res.frames.length-1].logs;}else{arr.push(val);if(treeType==='BST'||treeType==='AVL'){const f=simulateBST(curRoot,val,logs);frames.push(...f);curRoot=f[f.length-1].root;logs=f[f.length-1].logs;}else if(treeType==='B_TREE'||treeType==='B_PLUS_TREE'){logs.push({text:`Insert(${val})`,type:'normal'});const rec=(h,r)=>{const t=treeType==='B_TREE'?bTreeRef.current:bPlusTreeRef.current;frames.push(new Frame(t.root,logs,h,r));};if(treeType==='B_TREE')bTreeRef.current.insert(val,logs,rec);else bPlusTreeRef.current.insert(val,logs,rec);rec(val,null);}else if(treeType==='SEGMENT_TREE'){const f=simulateSegTree(val,arr.slice(0,-1),logs);frames.push(...f);curRoot=f[f.length-1].root;logs=f[f.length-1].logs;}else if(treeType==='FENWICK_TREE'){const f=simulateFenwick(val,arr.slice(0,-1),logs);frames.push(...f);curRoot=f[f.length-1].root;logs=f[f.length-1].logs;}else if(treeType==='RB_TREE'){const f=simulateRB(val,logs);frames.push(...f);logs=f[f.length-1].logs;}}}
          setInsertedValues(treeType==='MIN_HEAP'||treeType==='MAX_HEAP'?heapArr:arr);setTimeline(frames);
          if (jumpToEnd === true) {
             setCurrentStep(frames.length - 1);
             setIsPlaying(false);
          } else {
             setCurrentStep(0);
             setIsPlaying(true); 
          }
        }
      }
    }, 600);
  };

  // ── Layout & SVG ──────────────────────────────────────────────────────
  const NODE_R = 28;

  const getNodeDimensions = (node) => {
    if (!node) return { w: 56, h: 56 };
    const isBT = node.keys?.length > 0 && !node.range && node.value === undefined;
    const isSeg = !!node.range;
    if (isBT) {
      const kw = Math.max(70, node.keys.length * 42 + 20);
      return { w: kw, h: 38 };
    }
    if (treeType === 'FENWICK_TREE') {
      if (node.index === 0) return { w: 100, h: 48 };
      const showBits = fenwickBitMode && node.bitRep;
      return { w: 92, h: showBits ? 72 : 60 };
    }
    if (isSeg) {
      return { w: 80, h: 54 };
    }
    return { w: 56, h: 56 };
  };

  const getChildNodes = (node) => {
    if (!node) return [];
    if (treeType === 'BFS_TREE' || treeType === 'DFS_TREE' || treeType === 'B_TREE' || treeType === 'B_PLUS_TREE' || treeType === 'FENWICK_TREE') {
      return (node.children || []).filter(Boolean);
    }
    if (node.children && node.children.length > 0) {
      return node.children.filter(Boolean);
    }
    return [node.left, node.right].filter(Boolean);
  };

  const computeLayout = (rootNode) => {
    if (!rootNode) return;
    const containerW = containerRef.current ? Math.max(containerRef.current.clientWidth - 40, 700) : 900;
    
    // 1. HEAP TREE LAYOUT
    if (treeType === 'MIN_HEAP' || treeType === 'MAX_HEAP') {
      const queue = [rootNode];
      const nodes = [];
      while (queue.length > 0) {
        const curr = queue.shift();
        nodes.push(curr);
        if (curr.left) queue.push(curr.left);
        if (curr.right) queue.push(curr.right);
      }
      const n = nodes.length;
      const levels = Math.floor(Math.log2(n)) + 1;
      const maxNodesAtBottom = Math.pow(2, levels - 1);
      const minStep = 68;
      const reqW = Math.max(containerW, maxNodesAtBottom * minStep + 80);
      
      const paddingY = 60;
      const paddingX = 40;
      const usableWidth = reqW - 2 * paddingX;
      
      for (let i = 0; i < n; i++) {
        const level = Math.floor(Math.log2(i + 1));
        const levelNodes = Math.pow(2, level);
        const levelIndex = i - (levelNodes - 1);
        
        nodes[i].y = paddingY + level * 88;
        nodes[i].x = paddingX + (usableWidth / levelNodes) * (levelIndex + 0.5);
      }
      return;
    }

    // 2. B-TREE, B+ TREE, BFS, DFS SPANNING TREES (Dynamic Partition Layout to preserve layout style)
    if (treeType === 'B_TREE' || treeType === 'B_PLUS_TREE' || treeType === 'BFS_TREE' || treeType === 'DFS_TREE') {
      const getTreeDepthAndWidth = (node) => {
        let maxDepth = 0;
        const levelCounts = {};
        const traverse = (n, d) => {
          if (!n) return;
          maxDepth = Math.max(maxDepth, d);
          levelCounts[d] = (levelCounts[d] || 0) + 1;
          const kids = getChildNodes(n);
          kids.forEach(c => traverse(c, d + 1));
        };
        traverse(node, 0);
        const maxW = Math.max(...Object.values(levelCounts), 1);
        return { depth: maxDepth, maxW };
      };
      
      const { maxW } = getTreeDepthAndWidth(rootNode);
      const isBT = treeType === 'B_TREE' || treeType === 'B_PLUS_TREE';
      const nodeStep = isBT ? 140 : 80;
      const reqW = Math.max(containerW, maxW * nodeStep + 80);
      
      const layout = (n, d, l, r) => {
        if (!n) return;
        n.x = (l + r) / 2;
        n.y = d * 95 + 60;
        const kids = getChildNodes(n);
        if (kids.length > 0) {
          const sp = r - l;
          const st = sp / kids.length;
          kids.forEach((c, i) => layout(c, d + 1, l + i * st, l + (i + 1) * st));
        }
      };
      layout(rootNode, 0, 40, reqW - 40);
      return;
    }

    // 3. FENWICK TREE (Hierarchical N-ary layout with subtree width-based spacing)
    if (treeType === 'FENWICK_TREE') {
      const getSubtreeWidth = (node) => {
        if (!node) return 0;
        const kids = getChildNodes(node);
        if (kids.length === 0) {
          node._width = 1;
          return 1;
        }
        let total = 0;
        kids.forEach(c => {
          total += getSubtreeWidth(c);
        });
        node._width = Math.max(1, total);
        return node._width;
      };
      
      getSubtreeWidth(rootNode);
      
      const nodeSpacing = fenwickBitMode ? 104 : 92;
      const totalUnits = rootNode._width || 1;
      const reqW = Math.max(containerW, totalUnits * nodeSpacing + 120);
      const startX = Math.max(50, (reqW - totalUnits * nodeSpacing) / 2);
      
      const positionNodes = (node, depth, leftBoundary) => {
        if (!node) return;
        const kids = getChildNodes(node);
        node.y = depth * 92 + 60;
        
        if (kids.length === 0) {
          node.x = leftBoundary + (nodeSpacing / 2);
        } else {
          let currentLeft = leftBoundary;
          kids.forEach(child => {
            positionNodes(child, depth + 1, currentLeft);
            currentLeft += child._width * nodeSpacing;
          });
          node.x = (kids[0].x + kids[kids.length - 1].x) / 2;
        }
      };
      
      positionNodes(rootNode, 0, startX);
      return;
    }

    // 4. BINARY SEARCH, AVL, RED-BLACK, SEGMENT TREES (Dynamic In-order based spacious layout)
    let ctr = 0;
    const idx = n => {
      if (!n) return;
      idx(n.left);
      n._xi = ctr++;
      idx(n.right);
    };
    idx(rootNode);

    const sep = Math.max(58, Math.min(80, (containerW - 60) / Math.max(ctr, 1)));
    const sx = Math.max(45, (containerW - (ctr - 1) * sep) / 2);

    const pos = (n, d) => {
      if (!n) return;
      n.x = sx + (n._xi || 0) * sep;
      n.y = d * 88 + 60;
      pos(n.left, d + 1);
      pos(n.right, d + 1);
    };
    pos(rootNode, 0);
  };

  const getTraversals = (rootNode) => {
    const pre = [], inO = [], post = [];
    const traverse = (node) => {
      if (!node) return;
      if (node.value !== undefined) {
        pre.push(node.value);
        traverse(node.left);
        inO.push(node.value);
        traverse(node.right);
        post.push(node.value);
      }
    };
    traverse(rootNode);
    return { preorder: pre.join(' · '), inorder: inO.join(' · '), postorder: post.join(' · ') };
  };

  const renderTreeSVG = (rootNode, highlightedNode) => {
    if (!rootNode) return null;
    computeLayout(rootNode);
    const theme = THEMES[currentTheme] || THEMES['Neon Cyberpunk'];
    const c1 = theme['--node-fill-1'] || '#3b82f6';
    const c2 = theme['--node-fill-2'] || '#8b5cf6';

    const assignStableKeys = (root) => {
      const keysMap = new Map();
      const occurrences = {};
      let idCounter = 0;
      
      const traverse = (n) => {
        if (!n) return;
        const id = idCounter++;
        let key = `fallback-${id}`;
        
        if (n.keys && n.keys.length > 0) {
          key = `key-${n.keys.join(',')}`;
        } else if (n.range) {
          key = `range-${n.range}`;
        } else if (n.index !== null && n.index !== undefined) {
          key = `index-${n.index}`;
        } else if (n.value !== undefined && n.value !== null) {
          const valStr = String(n.value);
          occurrences[valStr] = (occurrences[valStr] || 0) + 1;
          const count = occurrences[valStr] - 1;
          key = `val-${valStr}-${count}`;
        }
        
        keysMap.set(n, key);
        
        const kids = getChildNodes(n);
        kids.forEach(traverse);
      };
      
      traverse(root);
      return keysMap;
    };

    const collectPositions = (node) => {
      const posMap = {};
      if (!node) return posMap;
      const keysMap = assignStableKeys(node);
      keysMap.forEach((key, n) => {
        posMap[key] = { x: n.x, y: n.y };
      });
      return posMap;
    };

    const transitionArrows = [];
    const timelineChanged = prevTimelineRef.current !== timeline;
    const isConsecutive = Math.abs(currentStep - prevStepRef.current) === 1 && !timelineChanged;

    if (isConsecutive && prevStepRef.current >= 0 && prevStepRef.current < timeline.length && timeline[prevStepRef.current]) {
      const prevRoot = timeline[prevStepRef.current].root;
      const prevPositions = collectPositions(prevRoot);
      const currentPositions = collectPositions(rootNode);
      const seenTransitions = new Set();
      Object.entries(currentPositions).forEach(([id, newPos]) => {
        const oldPos = prevPositions[id];
        if (oldPos && (oldPos.x !== newPos.x || oldPos.y !== newPos.y)) {
          const key = `${oldPos.x},${oldPos.y}->${newPos.x},${newPos.y}`;
          if (!seenTransitions.has(key)) {
            seenTransitions.add(key);
            transitionArrows.push({ x1: oldPos.x, y1: oldPos.y, x2: newPos.x, y2: newPos.y });
          }
        }
      });
    }

    const stableKeysMap = assignStableKeys(rootNode);
    const allNodes = [], allEdges = [];
    const collect = node => {
      if (!node) return;
      const currentKey = stableKeysMap.get(node);
      const kids = getChildNodes(node);
      kids.forEach(child => { 
        const childKey = stableKeysMap.get(child);
        const edgeKey = currentKey < childKey ? `e-${currentKey}-${childKey}` : `e-${childKey}-${currentKey}`;
        allEdges.push({ id: edgeKey, x1: node.x, y1: node.y, x2: child.x, y2: child.y, parentNode: node, childNode: child }); 
        collect(child); 
      });
      let isHL = false;
      if (treeType === 'FENWICK_TREE') {
        isHL = (
          highlightedNode === node.index ||
          highlightedNode === node.range ||
          highlightedNode === `BIT[${node.index}]` ||
          highlightedNode === `idx-${node.index}` ||
          (Array.isArray(highlightedNode) && highlightedNode.includes(node.index))
        );
      } else {
        isHL = highlightedNode === node.value || (node.keys?.includes(highlightedNode)) || (highlightedNode && highlightedNode === node.range) || (highlightedNode && highlightedNode === node.index);
      }
      allNodes.push({ node, key: currentKey, isHL });
    };
    collect(rootNode);

    if (!allNodes.length) return null;
    const maxRight = Math.max(...allNodes.map(n => n.node.x + getNodeDimensions(n.node).w / 2));
    const maxBottom = Math.max(...allNodes.map(n => n.node.y + getNodeDimensions(n.node).h / 2));
    const containerW = containerRef.current ? Math.max(containerRef.current.clientWidth - 40, isMobile ? 380 : 700) : (isMobile ? 400 : 900);
    
    const svgW = Math.max(containerW, maxRight + (isMobile ? 120 : 60));
    const svgH = Math.max(isMobile ? 460 : 300, maxBottom + (isMobile ? 140 : 60));

    return (
      <svg width={svgW} height={svgH} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id="ng"  x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={c1}/><stop offset="100%" stopColor={c2}/></linearGradient>
          <linearGradient id="nhl" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#d97706"/></linearGradient>
          <linearGradient id="rbr" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#ef4444"/><stop offset="100%" stopColor="#b91c1c"/></linearGradient>
          <linearGradient id="rbb" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#374151"/><stop offset="100%" stopColor="#111827"/></linearGradient>
          <linearGradient id="sg"  x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0ea5e9"/><stop offset="100%" stopColor="#6366f1"/></linearGradient>
          <marker id="arrow-cw" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
            <path d="M 1 1 L 7 4 L 1 7 Z" fill="#ef4444" />
          </marker>
          <marker id="arrow-ccw" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
            <path d="M 1 1 L 7 4 L 1 7 Z" fill="#3b82f6" />
          </marker>
          <marker id="transition-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 1 1 L 7 4 L 1 7 Z" fill="var(--accent-secondary)" />
          </marker>
          <style>{`
            @keyframes flowDashCw { to { stroke-dashoffset: -14; } }
            @keyframes flowDashCcw { to { stroke-dashoffset: 14; } }
          `}</style>
        </defs>
        <g>{allEdges.map(e => {
          const parentNode = e.parentNode;
          const childNode = e.childNode;
          
          let x1_val = e.x1, y1_val = e.y1;
          let x2_val = e.x2, y2_val = e.y2;
          
          if (parentNode && childNode) {
            const pDim = getNodeDimensions(parentNode);
            const cDim = getNodeDimensions(childNode);
            const dx = e.x2 - e.x1;
            const dy = e.y2 - e.y1;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            if (parentNode.keys?.length > 0 || parentNode.range || treeType === 'FENWICK_TREE') {
              y1_val = e.y1 + pDim.h / 2;
              x1_val = e.x1;
            } else {
              x1_val = e.x1 + (dx / dist) * NODE_R;
              y1_val = e.y1 + (dy / dist) * NODE_R;
            }
            
            if (childNode.keys?.length > 0 || childNode.range || treeType === 'FENWICK_TREE') {
              y2_val = e.y2 - cDim.h / 2;
              x2_val = e.x2;
            } else {
              x2_val = e.x2 - (dx / dist) * NODE_R;
              y2_val = e.y2 - (dy / dist) * NODE_R;
            }
          }

          return (
            <line 
              key={e.id} 
              x1={x1_val} 
              y1={y1_val} 
              x2={x2_val} 
              y2={y2_val} 
              stroke="var(--edge-color, rgba(99,140,250,0.45))" 
              strokeWidth="2" 
              strokeLinecap="round" 
            />
          );
        })}</g>
        {/* Curved animated transition arrows for shifting nodes */}
        <g>
          {transitionArrows.map((arrow, idx) => {
            const dx = arrow.x2 - arrow.x1;
            const dy = arrow.y2 - arrow.y1;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 5) return null;
            const rStart = 16;
            const rEnd = 22;
            const x1_adj = arrow.x1 + (dx / len) * rStart;
            const y1_adj = arrow.y1 + (dy / len) * rStart;
            const x2_adj = arrow.x2 - (dx / len) * rEnd;
            const y2_adj = arrow.y2 - (dy / len) * rEnd;
            const px = -dy / len;
            const py = dx / len;
            const offset = 22;
            const cx = (x1_adj + x2_adj) / 2 + px * offset;
            const cy = (y1_adj + y2_adj) / 2 + py * offset;
            const pathD = `M ${x1_adj} ${y1_adj} Q ${cx} ${cy} ${x2_adj} ${y2_adj}`;
            return (
              <g key={`trans-${idx}`}>
                <path d={pathD} fill="none" stroke="var(--accent-secondary)" strokeWidth="4" opacity="0.25" strokeLinecap="round" />
                <path d={pathD} fill="none" stroke="var(--accent-secondary)" strokeWidth="2" strokeLinecap="round" strokeDasharray="6 4" markerEnd="url(#transition-arrow)" style={{ animation: 'flowDashCw 0.8s infinite linear', opacity: 0.85 }} />
              </g>
            );
          })}
        </g>
        <g>
          {allNodes.map(({ node, key, isHL }) => {
            const isBT  = node.keys?.length > 0 && !node.range && node.value === undefined;
            const isSeg = !!node.range && treeType !== 'FENWICK_TREE';
            const fill  = isHL ? 'url(#nhl)' : node._color === 'RED' ? 'url(#rbr)' : node._color === 'BLACK' ? 'url(#rbb)' : (isSeg || treeType === 'FENWICK_TREE') ? 'url(#sg)' : 'url(#ng)';
            const glow  = isHL ? 'rgba(245,158,11,0.55)' : (themeMode === 'light' ? 'rgba(0,0,0,0.14)' : 'rgba(99,102,241,0.4)');

            if (isBT) {
              const kw = Math.max(70, node.keys.length * 42 + 20);
              return <g key={key} transform={`translate(${node.x}, ${node.y})`}>
                <rect x={-kw/2} y={-19} width={kw} height={38} rx={12} fill={fill} stroke={isHL?'rgba(245,158,11,0.9)':'rgba(255,255,255,0.2)'} strokeWidth="2" style={{filter:`drop-shadow(0 3px 12px ${glow})`}}/>
                {node.keys.slice(0,-1).map((_,ki)=><line key={ki} x1={-kw/2+(ki+1)*(kw/node.keys.length)} y1={-14} x2={-kw/2+(ki+1)*(kw/node.keys.length)} y2={14} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>)}
                <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.9))' }}>{node.keys.join(' | ')}</text>
              </g>;
            }
            if (treeType === 'FENWICK_TREE') {
              const isRoot = node.index === 0;
              const showBits = fenwickBitMode && node.bitRep;
              const rw = isRoot ? 100 : 92;
              const rh = isRoot ? 48 : (showBits ? 72 : 60);
              const ry = -rh / 2;
              const rx = -rw / 2;

              if (isRoot) {
                return (
                  <g key={key} transform={`translate(${node.x}, ${node.y})`}>
                    <rect 
                      x={rx} 
                      y={ry} 
                      width={rw} 
                      height={rh} 
                      rx={14} 
                      fill={isHL ? 'url(#nhl)' : 'url(#ng)'} 
                      stroke={isHL ? 'rgba(245,158,11,0.95)' : 'rgba(255,255,255,0.25)'} 
                      strokeWidth="2" 
                      style={{ filter: `drop-shadow(0 4px 14px ${glow})` }} 
                    />
                    <text x={0} y={-6} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.9))' }}>
                      BIT Root
                    </text>
                    <text x={0} y={10} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="rgba(255,255,255,0.8)" fontFamily="monospace" fontWeight="700">
                      Index 0
                    </text>
                  </g>
                );
              }

              return (
                <g key={key} transform={`translate(${node.x}, ${node.y})`}>
                  <rect 
                    x={rx} 
                    y={ry} 
                    width={rw} 
                    height={rh} 
                    rx={12} 
                    fill={fill} 
                    stroke={isHL ? 'rgba(245,158,11,0.95)' : 'rgba(255,255,255,0.2)'} 
                    strokeWidth={isHL ? '2.5' : '1.5'} 
                    style={{ filter: `drop-shadow(0 4px 14px ${glow})` }} 
                  />
                  <text x={0} y={showBits ? -22 : -16} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="var(--accent-primary, #38bdf8)" fontFamily="monospace">
                    BIT[{node.index}]
                  </text>
                  <text x={0} y={showBits ? -7 : -1} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.95))' }}>
                    {node.sum}
                  </text>
                  <text x={0} y={showBits ? 8 : 14} textAnchor="middle" dominantBaseline="central" fontSize="9.5" fill="rgba(255,255,255,0.85)" fontFamily="monospace" fontWeight="700">
                    Range: {node.range}
                  </text>
                  {showBits && (
                    <text x={0} y={23} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="bold" fill="var(--warning, #b45309)" fontFamily="monospace">
                      ({node.bitRep})₂ · LSB:{node.index & -node.index}
                    </text>
                  )}
                </g>
              );
            }
            if (isSeg) {
              const rh = 54;
              const ry = -27;
              return <g key={key} transform={`translate(${node.x}, ${node.y})`}>
                <rect x={-40} y={ry} width={80} height={rh} rx={12} fill={fill} stroke={isHL?'rgba(245,158,11,0.9)':'rgba(255,255,255,0.2)'} strokeWidth="2" style={{filter:`drop-shadow(0 3px 12px ${glow})`}}/>
                <text x={0} y={-8} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="900" fill="#ffffff" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.9))' }}>{node.sum}</text>
                <text x={0} y={12} textAnchor="middle" dominantBaseline="central" fontSize="9" fill="rgba(255,255,255,0.85)" fontFamily="monospace" fontWeight="700">{node.range}</text>
              </g>;
            }

            const isTargetRotated = frame.rotation && (() => {
              const match = frame.rotation.match(/(?:at|\(|child \()\s*(-?\d+)\s*\)?/);
              return match && parseInt(match[1]) === node.value;
            })();
            const isRightRot = isTargetRotated && frame.rotation.includes("Right Rotate");
            const isLeftRot = isTargetRotated && frame.rotation.includes("Left Rotate");

            return <g key={key} transform={`translate(${node.x}, ${node.y})`}>
              <circle cx={0} cy={0} r={isHL ? NODE_R * 1.12 : NODE_R} fill={fill} stroke={isHL?'rgba(245,158,11,0.85)':'rgba(255,255,255,0.18)'} strokeWidth="1.5" style={{filter:`drop-shadow(0 3px 14px ${glow})`, transition: 'r 0.3s ease'}}/>
              <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize={String(node.value??'').length > 3 ? '12' : String(node.value??'').length > 2 ? '14' : '17'} fontWeight="900" fill="#ffffff" fontFamily="sans-serif" style={{ pointerEvents: 'none', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.95))' }}>{String(node.value??'')}</text>
              {treeType==='AVL'&&<text x={0} y={-NODE_R-7} textAnchor="middle" fontSize="10" fill="var(--accent-secondary, #7c3aed)" fontWeight="700" fontFamily="monospace">BF:{getBalance(node)}</text>}
              {treeType==='RB_TREE'&&node._color&&<circle cx={NODE_R-7} cy={-NODE_R+7} r={5} fill={node._color==='RED'?'#ef4444':'#1f2937'} stroke="white" strokeWidth="1"/>}
              {isRightRot && (
                <g>
                  <path d="M -35 -12 A 38 38 0 0 1 35 -2" fill="none" stroke="#ef4444" strokeWidth="3.5" markerEnd="url(#arrow-cw)" strokeLinecap="round" strokeDasharray="8 6" style={{ animation: 'flowDashCw 0.6s infinite linear' }} />
                  <text x={42} y={-18} fill="#ef4444" fontSize="13" fontWeight="900" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))' }}>↻ Right Rotate</text>
                </g>
              )}
              {isLeftRot && (
                <g>
                  <path d="M 35 -12 A 38 38 0 0 0 -35 -2" fill="none" stroke="#3b82f6" strokeWidth="3.5" markerEnd="url(#arrow-ccw)" strokeLinecap="round" strokeDasharray="8 6" style={{ animation: 'flowDashCcw 0.6s infinite linear' }} />
                  <text x={-42} y={-18} textAnchor="end" fill="#3b82f6" fontSize="13" fontWeight="900" fontFamily="sans-serif" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))' }}>↺ Left Rotate</text>
                </g>
              )}
            </g>;
          })}
        </g>
      </svg>
    );
  };

  // ── Settings Modal ─────────────────────────────────────────────────────
  const isStandaloneRunning = typeof window !== 'undefined' && (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    window.navigator.standalone === true
  );

  const handleDirectInstall = async () => {
    if (isStandaloneRunning || isPwaInstalled) {
      showToast('✓ AlgoFlow Studio is already installed on your device!', 'success');
      return;
    }
    const promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.deferredPrompt : null);
    if (promptEvent) {
      try {
        promptEvent.prompt();
        const { outcome } = await promptEvent.userChoice;
        if (outcome === 'accepted') {
          setDeferredPrompt(null);
          if (typeof window !== 'undefined') window.deferredPrompt = null;
          setIsInstallable(false);
          setIsPwaInstalled(true);
          setShowInstallGuide(false);
          safeLocalStorage.setItem('algoflow_pwa_installed', 'true');
          showToast('✓ AlgoFlow Studio installed!', 'success');
        }
      } catch (err) {
        console.warn('Install error:', err);
        setShowInstallGuide(true);
      }
    } else {
      setShowInstallGuide(prev => !prev);
    }
  };

  const renderSettingsModal = () => {
    const filteredThemes = Object.entries(THEMES).filter(([_, th]) => th.type === themeMode);

    return (
      <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
        <div className="modal-content" style={{ maxWidth: '480px', maxHeight: '85vh', overflowY: 'auto', padding: '2rem' }} onClick={e => e.stopPropagation()}>
          <h2 className="title-gradient" style={{ fontSize: '1.8rem', marginBottom: '0.8rem' }}>⚙ Settings</h2>

          {/* ── Connected Account Section (with Logout) ── */}
          <div style={{
            marginBottom: '1.2rem',
            padding: '12px 14px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--glass-border)'
          }}>
            <label style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
              👤 Connected Account
            </label>
            {activeUser && !activeUser.isGuest ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {activeUser.picture ? (
                      <img 
                        src={activeUser.picture} 
                        alt={activeUser.name} 
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                        onError={e => e.target.style.display = 'none'}
                      />
                    ) : (
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {activeUser.initial || 'U'}
                      </div>
                    )}
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{activeUser.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#0284c7' }}>✉ {activeUser.email}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '2px 8px', borderRadius: '8px', fontWeight: 'bold' }}>
                    ✓ Google Verified
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to log out from this email?')) {
                      logoutUser();
                      setFeedbackName('');
                      setFeedbackEmail('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#f87171',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.22)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)'}
                >
                  <span>🚪</span>
                  <span>Log out from this email</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Not connected with Google (Guest Mode)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    setIsConnectModalOpen(true);
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  🔗 Connect Google
                </button>
              </div>
            )}
          </div>

          <div className="select-group" style={{ marginBottom: '0.6rem' }}>
            <label style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>🌓 Theme Mode</label>
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button 
                onClick={() => {
                  setThemeMode('dark');
                  if (THEMES[currentTheme]?.type !== 'dark') {
                    setCurrentTheme('Neon Cyberpunk');
                  }
                }}
                style={{
                  flex: 1, padding: '0.55rem', borderRadius: '10px', 
                  border: `2px solid ${themeMode === 'dark' ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                  background: themeMode === 'dark' ? 'rgba(59,130,246,0.15)' : 'var(--glass-bg)',
                  color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s', fontSize: '0.9rem'
                }}
              >
                🌙 Dark Mode
              </button>
              <button 
                onClick={() => {
                  setThemeMode('light');
                  if (THEMES[currentTheme]?.type !== 'light') {
                    setCurrentTheme('High Contrast Light');
                  }
                }}
                style={{
                  flex: 1, padding: '0.55rem', borderRadius: '10px', 
                  border: `2px solid ${themeMode === 'light' ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                  background: themeMode === 'light' ? 'rgba(59,130,246,0.15)' : 'var(--glass-bg)',
                  color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s', fontSize: '0.9rem'
                }}
              >
                ☀️ Light Mode
              </button>
            </div>
          </div>

          <div className="select-group" style={{ marginBottom: '0.6rem' }}>
            <label style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>🎨 Select Theme</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '4px' }}>
              {filteredThemes.map(([name, th]) => (
                <button key={name} onClick={() => setCurrentTheme(name)}
                  style={{ padding: '0.5rem 0.65rem', borderRadius: '10px', border: `2px solid ${currentTheme === name ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: currentTheme === name ? 'rgba(59,130,246,0.12)' : 'var(--glass-bg)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.82rem', fontWeight: currentTheme === name ? 700 : 400, transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px', textAlign: 'left' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: th['--accent-primary'], flexShrink: 0, boxShadow: `0 0 5px ${th['--accent-primary']}` }} />
                  <span>{name}</span>
                  {currentTheme === name && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--accent-primary)' }}>✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="select-group" style={{ marginBottom: '0.6rem' }}>
            <label style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>📝 Editor Font Size</label>
            <select className="styled-select" value={editorFontSize} onChange={e => setEditorFontSize(Number(e.target.value))} style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
              <option value={12}>Small (12px)</option>
              <option value={14}>Medium (14px)</option>
              <option value={16}>Large (16px)</option>
              <option value={18}>Extra Large (18px)</option>
              <option value={20}>Double XL (20px)</option>
              <option value={22}>Huge (22px)</option>
              <option value={24}>Colossal (24px)</option>
              <option value={28}>Giant (28px)</option>
              <option value={32}>Extreme (32px)</option>
              <option value={36}>Mega (36px)</option>
              <option value={40}>Hyper (40px)</option>
            </select>
          </div>

          <div className="select-group" style={{ marginBottom: '0.6rem' }}>
            <label style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>↩ Editor Word Wrap</label>
            <select className="styled-select" value={editorWordWrap} onChange={e => setEditorWordWrap(e.target.value)} style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
              <option value="off">Off (Horizontal Scroll)</option>
              <option value="on">On (Wrap to Viewport)</option>
            </select>
          </div>

          <div className="select-group" style={{ marginBottom: '0.6rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.8rem' }}>
            <label style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>
              📥 Install Application (PWA)
            </label>
            {(isStandaloneRunning || isPwaInstalled) ? (
              <div style={{
                padding: '0.75rem 0.9rem', borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.35)',
                color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', flexDirection: 'column', gap: '4px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#10b981', fontSize: '1.1rem' }}>✓</span>
                  <span>
                    {isStandaloneRunning
                      ? 'App is running in Native App Mode'
                      : 'AlgoFlow Studio is already installed on your device'}
                  </span>
                </div>
                {!isStandaloneRunning && (
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 400, paddingLeft: '24px' }}>
                    Open it from your Home Screen or App Drawer for full-screen native mode.
                  </div>
                )}
              </div>
            ) : (
              <div>
                <button 
                  type="button"
                  onClick={handleDirectInstall}
                  style={{
                    width: '100%', padding: '0.75rem', borderRadius: '10px', 
                    border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s', fontSize: '0.9rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    boxShadow: '0 4px 14px rgba(16,185,129,0.3)'
                  }}
                >
                  <span>📲</span>
                  <span>Install AlgoFlow Studio App</span>
                </button>
                {showInstallGuide ? (
                  <div style={{
                    marginTop: '10px', padding: '10px 12px', borderRadius: '10px',
                    background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)',
                    color: 'var(--text-primary)', fontSize: '0.78rem', lineHeight: 1.5
                  }}>
                    <div style={{ fontWeight: 700, marginBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>📲 How to Install on Your Device</span>
                      <button
                        type="button"
                        onClick={() => setShowInstallGuide(false)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem', padding: '0 4px' }}
                        aria-label="Close install guide"
                      >
                        ✕
                      </button>
                    </div>
                    {typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream ? (
                      <div>1. Tap the Safari <strong>Share</strong> icon (⎋)<br />2. Tap <strong>Add to Home Screen</strong> ➕<br />3. Tap <strong>Add</strong> in the top-right</div>
                    ) : typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent) ? (
                      <div>Tap the browser’s <strong>menu (⋮ or ≡)</strong> and select <strong>Install app</strong>, <strong>Apps</strong>, or <strong>Add to Home screen</strong>.</div>
                    ) : (
                      <div>Click the <strong>App / Install icon (⊞+ or ⊕)</strong> on the right side of the address bar, or open browser menu <strong>(⋯ / ⋮) → Apps → Install this site as an app</strong>.</div>
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px', textAlign: 'center' }}>
                    Install directly for fast desktop/phone access, offline support &amp; native performance
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Developer Console Link in Settings - Only visible for Admin or with ?admin=true */}
          {(activeUser?.role === 'admin' || new URLSearchParams(window.location.search).get('dev') === 'true' || new URLSearchParams(window.location.search).get('admin') === 'true') && (
            <div style={{ marginTop: '0.8rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.8rem' }}>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  setIsAdminFeedbackOpen(true);
                }}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '10px',
                  background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  color: 'var(--accent-primary, #38bdf8)',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.16)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.08)'}
              >
                <span>🛠️</span>
                <span>Open Developer &amp; Deactivations Console</span>
              </button>
            </div>
          )}

          <button className="btn btn-start" style={{ marginTop: '0.75rem', padding: '0.75rem' }} onClick={() => setIsSettingsOpen(false)}>Save &amp; Close</button>
        </div>
      </div>
    );
  };

  const renderUpcomingFeaturesModal = () => {
    return (
      <div className="modal-overlay" onClick={() => setIsUpcomingOpen(false)}>
        <div className="modal-content" style={{ maxWidth: '460px', padding: '2.2rem 2rem', borderRadius: '18px', background: 'rgba(15, 23, 42, 0.95)', border: '1.5px solid rgba(139, 92, 246, 0.35)', boxShadow: '0 20px 50px rgba(0,0,0,0.65)', backdropFilter: 'blur(16px)' }} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.2rem' }}>
            <span style={{ fontSize: '2rem', filter: 'drop-shadow(0 0 8px rgba(139,92,246,0.6))' }}>🚀</span>
            <h2 className="title-gradient" style={{ fontSize: '1.8rem', margin: 0, fontWeight: 'bold' }}>Upcoming Features</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5', fontWeight: 500 }}>
            We are working on adding several powerful upgrades to AlgoFlow-Studio. Here is the upcoming list:
          </p>
          <ul style={{ 
            listStyle: 'none', 
            padding: 0, 
            margin: '0 0 2rem 0', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '1rem' 
          }}>
            {[
              { title: 'Code Validator and Runner', desc: 'Compile, validate, and execute your code inside the visualizer canvas with dynamic test cases.' },
              { title: 'AI Assistant Bot', desc: 'Ask questions, dry run algorithms, and get code reviews from our built-in AI helper.' },
              { title: 'Run Code in Every Module', desc: 'Launch terminal execution containers for all search, sorting, tree, graph, and linear structures.' }
            ].map((f, i) => (
              <li key={i} style={{ 
                background: 'rgba(255, 255, 255, 0.03)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '12px', 
                padding: '0.9rem 1.2rem',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
                textAlign: 'left'
              }}>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '1.1rem', marginTop: '2px' }}>✦</span>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 700 }}>{f.title}</h4>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.45' }}>{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          <button 
            className="btn btn-start" 
            style={{ width: '100%', padding: '0.8rem', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 'bold', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', border: 'none', color: '#fff', cursor: 'pointer' }} 
            onClick={() => setIsUpcomingOpen(false)}
          >
            Got it!
          </button>
        </div>
      </div>
    );
  };

  // ── Screens with State Preservation ──────────────────────────────────────────────────────────────
  const [mountedModes, setMountedModes] = useState({});

  useEffect(() => {
    if (appMode) {
      setMountedModes(prev => ({ ...prev, [appMode]: true }));
    }
  }, [appMode]);

  useEffect(() => {
    if (appMode) {
      setLastActiveMode(appMode);
      setLastSetupComplete(setupComplete);
    }
  }, [appMode, setupComplete]);

  useEffect(() => {
    if (isStandaloneRunning) {
      safeLocalStorage.setItem('algoflow_pwa_installed', 'true');
      setIsPwaInstalled(true);
    } else if (typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
      navigator.getInstalledRelatedApps().then((apps) => {
        if (apps && apps.length > 0) {
          safeLocalStorage.setItem('algoflow_pwa_installed', 'true');
          setIsPwaInstalled(true);
        }
      }).catch(() => {});
    }

    if (window.deferredPrompt) {
      setDeferredPrompt(window.deferredPrompt);
      setIsInstallable(true);
      setIsPwaInstalled(false);
      setShowInstallGuide(false);
    }

    const handler = (e) => {
      e.preventDefault();
      window.deferredPrompt = e;
      setDeferredPrompt(e);
      setIsInstallable(true);
      setIsPwaInstalled(false);
      setShowInstallGuide(false);
      safeLocalStorage.removeItem('algoflow_pwa_installed');
      window.dispatchEvent(new CustomEvent('algoflow_pwa_installable', { detail: e }));
    };
    window.addEventListener('beforeinstallprompt', handler);

    const earlyInstallableHandler = (ev) => {
      const promptEv = ev?.detail || window.deferredPrompt;
      if (promptEv) {
        setDeferredPrompt(promptEv);
        setIsInstallable(true);
        setIsPwaInstalled(false);
        setShowInstallGuide(false);
      }
    };
    window.addEventListener('algoflow_pwa_installable', earlyInstallableHandler);
    
    const installedHandler = () => {
      window.deferredPrompt = null;
      setDeferredPrompt(null);
      setIsInstallable(false);
      setIsPwaInstalled(true);
      setShowInstallGuide(false);
      safeLocalStorage.setItem('algoflow_pwa_installed', 'true');
      window.dispatchEvent(new CustomEvent('algoflow_pwa_installed'));
      showToast('✓ AlgoFlow Studio installed on your device!', 'success');
    };
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('algoflow_pwa_installable', earlyInstallableHandler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, [isStandaloneRunning, showToast]);

  const frame = timeline[currentStep] || new Frame(null, [], null);
  const progress = timeline.length > 1 ? (currentStep / (timeline.length - 1)) * 100 : 0;



  return (
    <>
      {/* Home Screen */}
      <div style={{ display: !appMode ? 'block' : 'none', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 50, display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <UserProfileBadge 
            onOpenConnectModal={() => setIsConnectModalOpen(true)} 
            onOpenSettings={() => setIsSettingsOpen(true)} 
          />
        </div>
        <div className="home-container">
          {!appMode && lastActiveMode && (
            <div className="resume-banner" style={{
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1.5px solid var(--glass-border)',
              borderRadius: '12px',
              padding: '0.8rem 1.2rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 8px 32px 0 rgba(139, 92, 246, 0.1)',
              animation: 'fadeIn 0.5s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.3rem' }}>⚡</span>
                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 700 }}>Pick Up Where You Left Off</h4>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                    You were recently exploring <strong>{
                      lastActiveMode === 'BEGINNER_101_VIS' ? 'Beginner 101' :
                      lastActiveMode === 'GENERAL_DSA_VIS' ? 'General DSA' :
                      lastActiveMode === 'SORT_SEARCH_VIS' ? 'Sort & Search' :
                      lastActiveMode === 'MAIN_VIS' ? 'Tree Visualizer' :
                      lastActiveMode === 'GRAPH_VIS' ? 'Graph Visualizer' :
                      lastActiveMode === 'DP_GREEDY_VIS' ? 'DP & Greedy' :
                      lastActiveMode === 'JAVA_OOP_VIS' ? 'Patterns' :
                      lastActiveMode === 'DSA_STUDY_VIS' ? 'DSA Study & Theory' :
                      lastActiveMode === 'DSA_SUMS_VIS' ? 'DSA Practice Sums Arena' :
                      lastActiveMode === 'DSA_NOTES_VIS' ? 'DSA Study & Solved Sums' :
                      lastActiveMode === 'LINE_BY_LINE_VIS' ? 'Line Debugger' :
                      'Code Validator'
                    }</strong>.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button className="btn btn-start" style={{ padding: '0.45rem 1.1rem', fontSize: '0.85rem', margin: 0 }} onClick={() => {
                  setAppMode(lastActiveMode);
                  setSetupComplete(lastSetupComplete);
                  window.location.hash = lastActiveMode;
                }}>Continue Learning →</button>
                <button className="btn btn-clear" style={{ padding: '0.45rem 0.8rem', fontSize: '0.85rem', margin: 0 }} onClick={() => {
                  setLastActiveMode(null);
                  setLastSetupComplete(false);
                }}>Dismiss</button>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <h1 className="title-gradient" style={{ fontSize: '3rem', marginBottom: '0.4rem' }}>AlgoFlow-Studio</h1>
            <p style={{ margin: '0 0 1.8rem 0', color: 'var(--accent-primary)', fontSize: '1.1rem', fontWeight: 600, letterSpacing: '0.04em' }}>
              AlgoFlow always welcomes uu {welcomeRole} ✨
            </p>
            <div style={{ 
              maxWidth: '500px', 
              margin: '0 auto 2.5rem auto', 
              position: 'relative',
              borderRadius: '24px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: `1.5px solid ${isSearchFocused ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
              boxShadow: isSearchFocused 
                ? '0 0 15px rgba(139, 92, 246, 0.4), 0 8px 32px 0 rgba(0,0,0,0.3)' 
                : '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              padding: '0.2rem 1.2rem'
            }}>
              <span style={{ fontSize: '1.1rem', marginRight: '8px', opacity: 0.6 }}>🔍</span>
              <input 
                type="text" 
                value={homeSearchQuery} 
                onChange={e => setHomeSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Search algorithms, data structures, debuggers..."
                style={{ 
                  flex: 1, 
                  padding: '0.8rem 0', 
                  background: 'transparent', 
                  border: 'none', 
                  color: 'var(--text-primary)', 
                  fontSize: '1rem', 
                  outline: 'none' 
                }} 
              />
              {homeSearchQuery.trim() !== '' && (
                <button 
                  onClick={() => setHomeSearchQuery('')}
                  style={{ 
                    background: 'transparent', 
                    border: 'none', 
                    color: 'var(--text-secondary)', 
                    cursor: 'pointer', 
                    fontSize: '1.2rem', 
                    marginLeft: '8px',
                    padding: 0,
                    outline: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <div className="home-grid">
            {homeSearchQuery.trim() === '' ? (
              [
                { id: 'BEGINNER_101_VIS', icon: '🌱', title: 'Beginner 101', desc: 'B.Tech Branch Roadmaps, Language Picker, Variables, Arrays & Why Sorting Matters.' },
                { id: 'GENERAL_DSA_VIS', icon: '📦', title: 'General DSA Visualizer', desc: 'Explore foundational data structures: Stacks, Queues, Linked Lists, and Hash Tables.' },
                { id: 'SORT_SEARCH_VIS', icon: '📊', title: 'Sort & Search Visualizer', desc: 'Visualize array sorting and searching algorithms with dynamic GSAP animations.' },
                { id: 'MAIN_VIS', icon: '🚀', title: 'Tree Visualizer Studio', desc: 'Build BST / AVL / Heaps / B-Tree / Segment trees step-by-step with live code generation.' },
                { id: 'GRAPH_VIS', icon: '🕸️', title: 'Graph Visualizer Studio', desc: 'Construct customized weighted graphs. Animate BFS, DFS, Dijkstra, and Greedy best-first traversals.' },
                { id: 'DP_GREEDY_VIS', icon: '🧠', title: 'DP & Greedy Visualizer', desc: 'Visualize LCS, LIS, Knapsack, and Coin Change DP vs. Greedy side-by-side.' },
                { id: 'JAVA_OOP_VIS', icon: '✨', title: 'Patterns Visualizer Studio', desc: 'Animate and compile 10 different loop patterns (Pyramids, Diamond, Pascal, Floyd, Butterfly) in 5 languages.' },
                { id: 'DSA_NOTES_VIS', icon: '📚', title: 'DSA Study & Solved Sums Studio', desc: 'Comprehensive foundational theory, 6 advanced algorithm modules, and interactive LeetCode/CodeChef solved sums with step-by-step trace & SVG visualizers.' },
                { id: 'LINE_BY_LINE_VIS', icon: '🐞', title: 'Line-by-Line Debugger', desc: 'PythonTutor-style execution tracing. Step through code, track variables, frames, and output.' },
                { id: 'CODE_VAL_VIS', icon: '💻', title: 'Code Validator & Runner', desc: 'Write or paste code in 5 languages. Enhanced syntax validation, error detection, and native cloud execution.' }
              ].map(card => (
                <div key={card.id} className="option-card" onClick={() => enterMode(card.id)} onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.05, duration: 0.2 })} onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, duration: 0.2 })}>
                  <div className="option-icon">{card.icon}</div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              ))
            ) : (
              [
                { id: 'BST', mode: 'MAIN_VIS', title: 'Binary Search Tree', icon: '🌳', desc: 'Tree Visualizer' },
                { id: 'AVL', mode: 'MAIN_VIS', title: 'AVL Tree', icon: '⚖️', desc: 'Tree Visualizer' },
                { id: 'MIN_HEAP', mode: 'MAIN_VIS', title: 'Min-Heap', icon: '🔽', desc: 'Tree Visualizer' },
                { id: 'MAX_HEAP', mode: 'MAIN_VIS', title: 'Max-Heap', icon: '🔼', desc: 'Tree Visualizer' },
                { id: 'RB_TREE', mode: 'MAIN_VIS', title: 'Red-Black Tree', icon: '🔴', desc: 'Tree Visualizer' },
                { id: 'B_TREE', mode: 'MAIN_VIS', title: 'B-Tree', icon: '🌲', desc: 'Tree Visualizer' },
                { id: 'B_PLUS_TREE', mode: 'MAIN_VIS', title: 'B+ Tree', icon: '🍃', desc: 'Tree Visualizer' },
                { id: 'SEGMENT_TREE', mode: 'MAIN_VIS', title: 'Segment Tree', icon: '📏', desc: 'Tree Visualizer' },
                { id: 'FENWICK_TREE', mode: 'MAIN_VIS', title: 'Fenwick Tree', icon: '🧮', desc: 'Tree Visualizer' },
                { id: 'LL_SINGLY', mode: 'GENERAL_DSA_VIS', title: 'Singly Linked List', icon: '🔗', desc: 'General DSA', type: 'LINKED_LIST', variety: 'LL_SINGLY' },
                { id: 'LL_DOUBLY', mode: 'GENERAL_DSA_VIS', title: 'Doubly Linked List', icon: '⛓️', desc: 'General DSA', type: 'LINKED_LIST', variety: 'LL_DOUBLY' },
                { id: 'LL_CIRCULAR', mode: 'GENERAL_DSA_VIS', title: 'Circular Linked List', icon: '🔄', desc: 'General DSA', type: 'LINKED_LIST', variety: 'LL_CIRCULAR' },
                { id: 'STACK_ARRAY', mode: 'GENERAL_DSA_VIS', title: 'Stack (Array)', icon: '🥞', desc: 'General DSA', type: 'STACK', variety: 'STACK_ARRAY' },
                { id: 'STACK_LL', mode: 'GENERAL_DSA_VIS', title: 'Stack (Linked List)', icon: '📚', desc: 'General DSA', type: 'STACK', variety: 'STACK_LL' },
                { id: 'QUEUE_SIMPLE', mode: 'GENERAL_DSA_VIS', title: 'Queue (Simple)', icon: '🚶‍♂️', desc: 'General DSA', type: 'QUEUE', variety: 'QUEUE_SIMPLE' },
                { id: 'QUEUE_CIRCULAR', mode: 'GENERAL_DSA_VIS', title: 'Circular Queue', icon: '🎡', desc: 'General DSA', type: 'QUEUE', variety: 'QUEUE_CIRCULAR' },
                { id: 'QUEUE_DEQUE', mode: 'GENERAL_DSA_VIS', title: 'Deque', icon: '↔️', desc: 'General DSA', type: 'QUEUE', variety: 'QUEUE_DEQUE' },
                { id: 'HASH_LINEAR', mode: 'GENERAL_DSA_VIS', title: 'Hash Table (Linear Probing)', icon: '#️⃣', desc: 'General DSA', type: 'HASH_TABLE', variety: 'HASH_LINEAR' },
                { id: 'HASH_QUADRATIC', mode: 'GENERAL_DSA_VIS', title: 'Hash Table (Quadratic Probing)', icon: '2️⃣', desc: 'General DSA', type: 'HASH_TABLE', variety: 'HASH_QUADRATIC' },
                { id: 'HASH_MULTIPLICATION', mode: 'GENERAL_DSA_VIS', title: 'Hash Table (Multiplication Hashing)', icon: '✖️', desc: 'General DSA', type: 'HASH_TABLE', variety: 'HASH_MULTIPLICATION' },
                { id: 'HASH_FOLDING', mode: 'GENERAL_DSA_VIS', title: 'Hash Table (Folding Method)', icon: '📁', desc: 'General DSA', type: 'HASH_TABLE', variety: 'HASH_FOLDING' },
                { id: 'HASH_CHAINING', mode: 'GENERAL_DSA_VIS', title: 'Hash Table (Separate Chaining)', icon: '⛓️‍💥', desc: 'General DSA', type: 'HASH_TABLE', variety: 'HASH_CHAINING' },
                { id: 'DIJKSTRA_GRAPH', mode: 'GRAPH_VIS', title: 'Dijkstra Algorithm', icon: '🛣️', desc: 'Graph Visualizer', algo: 'Dijkstra' },
                { id: 'BFS_GRAPH', mode: 'GRAPH_VIS', title: 'Breadth-First Search (BFS)', icon: '🌐', desc: 'Graph Visualizer', algo: 'BFS' },
                { id: 'DFS_GRAPH', mode: 'GRAPH_VIS', title: 'Depth-First Search (DFS)', icon: '🕵️', desc: 'Graph Visualizer', algo: 'DFS' },
                { id: 'GREEDY_GRAPH', mode: 'GRAPH_VIS', title: 'Greedy Best-First Search', icon: '🤑', desc: 'Graph Visualizer', algo: 'Greedy' },
                { id: 'PRIM_GRAPH', mode: 'GRAPH_VIS', title: "Prim's MST Algorithm", icon: '🌲', desc: 'Graph Visualizer', algo: 'Prim' },
                { id: 'BELLMAN_GRAPH', mode: 'GRAPH_VIS', title: 'Bellman-Ford Algorithm', icon: '📉', desc: 'Graph Visualizer', algo: 'Bellman-Ford' },
                { id: 'FLOYD_GRAPH', mode: 'GRAPH_VIS', title: 'Floyd-Warshall Algorithm', icon: '🕸️', desc: 'Graph Visualizer', algo: 'Floyd-Warshall' },
                { id: 'KAHN_GRAPH', mode: 'GRAPH_VIS', title: "Kahn's Algorithm (Topological Sort)", icon: '📐', desc: 'Graph Visualizer', algo: 'Kahn' },
                { id: 'EDMONDS_KARP_GRAPH', mode: 'GRAPH_VIS', title: 'Edmonds-Karp Max-Flow & Min-Cut (CO4)', icon: '🌊', desc: 'Network Flow & Capacity Visualizer', algo: 'Edmonds-Karp' },
                { id: 'BUBBLE_SORT', mode: 'SORT_SEARCH_VIS', title: 'Bubble Sort', icon: '🫧', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Bubble Sort' },
                { id: 'SELECTION_SORT', mode: 'SORT_SEARCH_VIS', title: 'Selection Sort', icon: '🎯', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Selection Sort' },
                { id: 'INSERTION_SORT', mode: 'SORT_SEARCH_VIS', title: 'Insertion Sort', icon: '📥', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Insertion Sort' },
                { id: 'MERGE_SORT', mode: 'SORT_SEARCH_VIS', title: 'Merge Sort', icon: '🧩', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Merge Sort' },
                { id: 'HEAP_SORT', mode: 'SORT_SEARCH_VIS', title: 'Heap Sort', icon: '🌲', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Heap Sort' },
                { id: 'SHELL_SORT', mode: 'SORT_SEARCH_VIS', title: 'Shell Sort', icon: '🐚', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Shell Sort' },
                { id: 'COCKTAIL_SORT', mode: 'SORT_SEARCH_VIS', title: 'Cocktail Shaker Sort', icon: '🍹', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Cocktail Shaker Sort' },
                { id: 'QUICK_SORT', mode: 'SORT_SEARCH_VIS', title: 'Quick Sort', icon: '⚡', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Quick Sort' },
                { id: 'RADIX_SORT', mode: 'SORT_SEARCH_VIS', title: 'Radix Sort', icon: '🔢', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Radix Sort' },
                { id: 'COUNTING_SORT', mode: 'SORT_SEARCH_VIS', title: 'Counting Sort', icon: '🧮', desc: 'Sort & Search Visualizer', tab: 'Sort', algo: 'Counting Sort' },
                { id: 'LINEAR_SEARCH', mode: 'SORT_SEARCH_VIS', title: 'Linear Search', icon: '🔍', desc: 'Sort & Search Visualizer', tab: 'Search', algo: 'Linear Search' },
                { id: 'BINARY_SEARCH', mode: 'SORT_SEARCH_VIS', title: 'Binary Search', icon: '🎯', desc: 'Sort & Search Visualizer', tab: 'Search', algo: 'Binary Search' },
                { id: 'DP_LCS', mode: 'DP_GREEDY_VIS', title: 'Longest Common Subsequence (LCS)', icon: '🧬', desc: 'DP & Greedy Visualizer', tab: 'LCS' },
                { id: 'DP_LIS', mode: 'DP_GREEDY_VIS', title: 'Longest Increasing Subsequence (LIS)', icon: '📈', desc: 'DP & Greedy Visualizer', tab: 'LIS' },
                { id: 'DP_KNAPSACK', mode: 'DP_GREEDY_VIS', title: 'Knapsack (0/1 & Fractional)', icon: '🎒', desc: 'DP & Greedy Visualizer', tab: 'Knapsack' },
                { id: 'DP_COIN_CHANGE', mode: 'DP_GREEDY_VIS', title: 'Coin Change (Greedy vs DP)', icon: '🪙', desc: 'DP & Greedy Visualizer', tab: 'CoinChange' },
                { id: 'PATTERNS_LOOP', mode: 'JAVA_OOP_VIS', title: 'Patterns & Loop Studio (Pyramid, Pascal, Floyd)', icon: '✨', desc: 'Patterns Visualizer Studio', tab: 'Patterns' },
                { id: 'MOD1_ENGINE_SYSTEM', mode: 'DSA_NOTES_VIS', title: 'Text Analytics Engine Architecture', icon: '🏛️', desc: 'Advanced Algorithm Concept' },
                { id: 'MOD1_QUERY_FAMILY_MAP', mode: 'DSA_NOTES_VIS', title: 'Query Class to Algorithm Mapping', icon: '🗺️', desc: 'Advanced Algorithm Concept' },
                { id: 'MOD1_ZERO_UTIL_CONSTRAINT', mode: 'DSA_NOTES_VIS', title: 'Zero Utility Library Constraint', icon: '⛔', desc: 'Advanced Algorithm Concept' },
                { id: 'MOD2_KMP', mode: 'DSA_NOTES_VIS', title: 'Knuth-Morris-Pratt (KMP) Pattern Search', icon: '🔍', desc: 'Advanced String Algorithms' },
                { id: 'MOD2_Z_FUNC', mode: 'DSA_NOTES_VIS', title: 'Z-Function String Matching', icon: '⚡', desc: 'Advanced String Algorithms' },
                { id: 'MOD2_RABIN_KARP', mode: 'DSA_NOTES_VIS', title: 'Rabin-Karp Rolling Hash & Double Hashing', icon: '🔑', desc: 'Advanced String Algorithms' },
                { id: 'MOD3_EDIT_DISTANCE', mode: 'DSA_NOTES_VIS', title: 'Edit Distance (Wagner-Fischer & Damerau)', icon: '📝', desc: 'Advanced Dynamic Programming' },
                { id: 'MOD3_BITMASK_DP', mode: 'DSA_NOTES_VIS', title: 'Bitmask DP (Travelling Salesman Problem)', icon: '🎛️', desc: 'Advanced Dynamic Programming' },
                { id: 'MOD4_DINIC', mode: 'DSA_NOTES_VIS', title: 'Dinic Max-Flow Algorithm (Level Graphs)', icon: '🌊', desc: 'Network Flow Algorithms' },
                { id: 'MOD5_APPROXIMATION', mode: 'DSA_NOTES_VIS', title: 'Approximation Algorithms & Vertex-Cover 2-Approx', icon: '🎯', desc: 'NP-Completeness & Approximation' },
                { id: 'MOD6_MILLER_RABIN', mode: 'DSA_NOTES_VIS', title: 'Miller-Rabin Primality Test', icon: '🎲', desc: 'Randomised & Parallel Algorithms' },
                { id: 'DSA_NOTES_VIS', mode: 'DSA_NOTES_VIS', title: 'DSA Study & Solved Sums Studio (Comprehensive Theory, 6 Advanced Modules & Interactive Sums)', icon: '📚', desc: 'Complete DSA Theory, SVG Stepper & Live Code Demos' },
                { id: 'BTECH_ROADMAP', mode: 'BEGINNER_101_VIS', initialSubModule: 'btech_branches', title: 'B.Tech Branch Roadmaps & Language Picker', icon: '🎓', desc: 'Which language to pick for CSE, ECE, EEE, Mech, Civil, AI/ML, Cyber Security & more' },
                { id: 'LANG_CAREER', mode: 'BEGINNER_101_VIS', initialSubModule: 'career', title: 'Language Career Guide', icon: '🎯', desc: 'Jobs, fields, and applications per programming language' },
                { id: 'VEHICLE_SPEEDWAY', mode: 'BEGINNER_101_VIS', initialSubModule: 'vehicle_complexity', title: '🏎️ Big-O Complexity Speedway (Why DSA Matters)', icon: '🏎️', desc: 'Interactive vehicle race, demystifying ops, N & log N inside Why DSA Matters' },
                { id: 'COLLEGE_VS_INDUSTRY', mode: 'BEGINNER_101_VIS', initialSubModule: 'college_vs_industry', title: '🏢 College vs Company Projects (Industry Reality Guide)', icon: '🏢', desc: 'How college teaches coding vs how tech giants build at scale, production architecture & resume level-up' },
                { id: 'AI_RAG_MENTOR', mode: 'AI_RAG_MENTOR_VIS', title: '✨ AlgoFlow AI RAG Mentor Studio', icon: '✨', desc: 'Ask career roadmaps, branch advice, languages & DSA questions to AI' }
              ].filter(c => c.title.toLowerCase().includes(homeSearchQuery.toLowerCase()) || c.desc.toLowerCase().includes(homeSearchQuery.toLowerCase())).map(card => (
                <div key={card.id} className="option-card" onClick={() => setPendingModule(card)} onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.05, duration: 0.2 })} onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, duration: 0.2 })}>
                  <div className="option-icon">{card.icon}</div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* AI RAG Mentor Studio Visualizer */}
      <div style={{ display: appMode === 'AI_RAG_MENTOR_VIS' ? 'block' : 'none' }}>
        <div style={{ padding: '16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="btn btn-clear" onClick={goBack} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            ← 🏠 Home
          </button>
          <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>✨ AI RAG Mentor Studio</span>
        </div>
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
          <AiRagMentorStudio codeLang={codeLang} customCode={customCode} apiKey={globalApiKey} model={globalModel} />
        </div>
      </div>

      {/* Beginner 101 Visualizer */}
      <div style={{ display: appMode === 'BEGINNER_101_VIS' ? 'block' : 'none' }}>
        <div style={{ padding: '16px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="btn btn-clear" onClick={goBack} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            ← 🏠 Home
          </button>
          <span style={{ fontWeight: 'bold', color: '#38bdf8' }}>🌱 Beginner 101</span>
        </div>
        <Beginner101Visualizer 
          codeLang={codeLang} 
          setCodeLang={setCodeLang} 
          initialModule={globalBeginnerModule}
          fontSize={editorFontSize} 
 
          onOpenDebugger={(code, lang) => {
            if (code) setCustomCode(code);
            if (lang) setCodeLang(lang);
            setAppMode('LINE_BY_LINE_VIS');
            window.location.hash = 'LINE_BY_LINE_VIS';
            setSetupComplete(true);
          }}
        />
      </div>

      {/* Sort Search Visualizer */}
      <div style={{ display: appMode === 'SORT_SEARCH_VIS' ? 'block' : 'none' }}>
        <SortSearchVisualizer 
          isActive={appMode === 'SORT_SEARCH_VIS'}
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          initialTab={globalSortSearchTab} 
          initialSort={globalSort} 
          initialSearch={globalSearch} 
          onCopyCode={handleCopyTrigger}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
        />
      </div>

      {/* General DSA Visualizer */}
      <div style={{ display: appMode === 'GENERAL_DSA_VIS' ? 'block' : 'none' }}>
        <GeneralDSVisualizer 
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          initialType={globalDsType} 
          initialVariety={globalDsVariety} 
          onCopyCode={handleCopyTrigger}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
        />
      </div>

      {/* Graph Visualizer Studio */}
      <div style={{ display: appMode === 'GRAPH_VIS' ? 'block' : 'none' }}>
        <GraphVisualizer 
          isActive={appMode === 'GRAPH_VIS'}
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          initialAlgo={globalGraphAlgo} 
          onCopyCode={handleCopyTrigger}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
        />
      </div>

      {/* DP & Greedy Visualizer Studio */}
      <div style={{ display: appMode === 'DP_GREEDY_VIS' ? 'block' : 'none' }}>
        <DPGreedyVisualizer 
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          initialTab={globalDpTab || 'LCS'} 
          onCopyCode={handleCopyTrigger}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
        />
      </div>

      {/* Patterns Visualizer Studio */}
      <div style={{ display: appMode === 'JAVA_OOP_VIS' ? 'block' : 'none' }}>
        <PatternsVisualizer 
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          onCopyCode={handleCopyTrigger}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
        />
      </div>

      {/* DSA Notes & Solved Problems Studio */}
      <div style={{ display: appMode === 'DSA_NOTES_VIS' ? 'block' : 'none' }}>
        <DSANotesVisualizer 
          onBack={goBack} 
          openSettings={() => setIsSettingsOpen(true)} 
          fontSize={editorFontSize} 

          wordWrap={editorWordWrap}
          onShowUpcomingFeatures={() => setIsUpcomingOpen(true)}
          initialTopicKey={globalDsaNotesKey}
          initialLang={codeLang}
          onOpenDebugger={(code, lang) => {
            setCustomCode(code);
            if (lang) setCodeLang(lang);
            setAppMode('LINE_BY_LINE_VIS');
            window.location.hash = 'LINE_BY_LINE_VIS';
            setSetupComplete(true);
          }}
          onCodeChange={(code, lang) => {
            setActiveCodeForChat(code);
            setActiveLangForChat(lang);
          }}
        />
      </div>

      {/* DSA Theory & Study Studio (Fallback) */}
      <div style={{ display: appMode === 'DSA_STUDY_VIS' ? 'block' : 'none' }}>
        <DSAStudyVisualizer 
          onBack={goBack} 
          onOpenDebugger={(code, lang) => {
            setCustomCode(code);
            if (lang) setCodeLang(lang);
            setAppMode('LINE_BY_LINE_VIS');
            window.location.hash = 'LINE_BY_LINE_VIS';
            setSetupComplete(true);
          }}
        />
      </div>

      {/* DSA Practice Sums Arena (Fallback) */}
      <div style={{ display: appMode === 'DSA_SUMS_VIS' ? 'block' : 'none' }}>
        <DSASumsVisualizer 
          onBack={goBack} 
          onOpenDebugger={(code, lang) => {
            setCustomCode(code);
            if (lang) setCodeLang(lang);
            setAppMode('LINE_BY_LINE_VIS');
            window.location.hash = 'LINE_BY_LINE_VIS';
            setSetupComplete(true);
          }}
        />
      </div>

      {/* Pending Module (Language Setup via Search) */}
      {pendingModule && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <h2 className="title-gradient">Setup: {pendingModule.title}</h2>
            <div className="select-group">
              <label style={{ fontWeight: 600 }}>Select Programming Language</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginTop: '10px' }}>
                {['JS', 'Python', 'C++', 'Java'].map(lang => (
                  <button key={lang} onClick={() => setCodeLang(lang)}
                    style={{ padding: '0.8rem', borderRadius: '10px', border: `2px solid ${codeLang === lang ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: codeLang === lang ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: codeLang === lang ? 'var(--accent-primary)' : 'var(--text-primary)', cursor: 'pointer', fontWeight: codeLang === lang ? 800 : 400, fontSize: '1rem', transition: 'all 0.2s', textAlign: 'center' }}>
                    {lang === 'JS' ? 'JavaScript' : lang}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-start" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => {
              setIsPageLoading(true);
              setTimeout(() => {
                window.location.hash = pendingModule.mode;
                if (pendingModule.mode === 'MAIN_VIS') setTreeType(pendingModule.id);
                if (pendingModule.mode === 'GENERAL_DSA_VIS') {
                  setGlobalDsType(pendingModule.type);
                  setGlobalDsVariety(pendingModule.variety);
                }
                if (pendingModule.mode === 'SORT_SEARCH_VIS') {
                  setGlobalSortSearchTab(pendingModule.tab);
                  if (pendingModule.tab === 'Sort') {
                    setGlobalSort(pendingModule.algo);
                  } else {
                    setGlobalSearch(pendingModule.algo);
                  }
                }
                if (pendingModule.mode === 'GRAPH_VIS') {
                  setGlobalGraphAlgo(pendingModule.algo);
                }
                if (pendingModule.mode === 'DP_GREEDY_VIS') {
                  setGlobalDpTab(pendingModule.tab);
                }
                if (pendingModule.mode === 'DSA_NOTES_VIS') {
                  setGlobalDsaNotesKey(pendingModule.id);
                }
                if (pendingModule.initialSubModule) {
                  setGlobalBeginnerModule(pendingModule.initialSubModule);
                }
                setAppMode(pendingModule.mode);
                setSetupComplete(true);
                setPendingModule(null);
                setHomeSearchQuery('');
                setIsPageLoading(false);
              }, 100);
            }}>Launch Visualizer</button>
            <button className="btn btn-clear" style={{ marginTop: '0.75rem', width: '100%' }} onClick={() => setPendingModule(null)}>← Cancel</button>
          </div>
        </div>
      )}

      {/* Setup Modals (Improved UI) */}
      {!setupComplete && appMode === 'CODE_VAL_VIS' && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <h2 className="title-gradient">Setup Code Environment</h2>
            <div className="select-group">
              <label style={{ fontWeight: 600 }}>Select Programming Language</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginTop: '10px' }}>
                {['JS', 'Python', 'C++', 'Java'].map(lang => (
                  <button key={lang} onClick={() => setCodeLang(lang)}
                    style={{ padding: '0.8rem', borderRadius: '10px', border: `2px solid ${codeLang === lang ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: codeLang === lang ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: codeLang === lang ? 'var(--accent-primary)' : 'var(--text-primary)', cursor: 'pointer', fontWeight: codeLang === lang ? 800 : 400, fontSize: '1rem', transition: 'all 0.2s', textAlign: 'center' }}>
                    {lang === 'JS' ? 'JavaScript' : lang}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-start" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setSetupComplete(true)}>Open Editor</button>
            <button className="btn btn-clear" style={{ marginTop: '0.75rem', width: '100%' }} onClick={goBack}>← Back</button>
          </div>
        </div>
      )}

      {!setupComplete && appMode === 'LINE_BY_LINE_VIS' && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <h2 className="title-gradient">Setup Debugger</h2>
            <div className="select-group">
              <label style={{ fontWeight: 600 }}>Select Programming Language</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem', marginTop: '12px' }}>
                {[
                  { id: 'C', icon: '⚙️', name: 'C' },
                  { id: 'C++', icon: '⚡', name: 'C++' },
                  { id: 'Java', icon: '☕', name: 'Java' },
                  { id: 'Python', icon: '🐍', name: 'Python' },
                  { id: 'JS', icon: '🟨', name: 'JavaScript' }
                ].map((item) => (
                  <button key={item.id} onClick={() => setCodeLang(item.id)}
                    onMouseEnter={e => gsap.to(e.currentTarget, { scale: 1.05, duration: 0.2 })}
                    onMouseLeave={e => gsap.to(e.currentTarget, { scale: 1, duration: 0.2 })}
                    style={{ 
                      padding: '1rem 0.8rem', borderRadius: '14px', 
                      border: `2px solid ${codeLang === item.id ? 'var(--accent-primary)' : 'var(--glass-border)'}`, 
                      background: codeLang === item.id ? 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(139,92,246,0.2))' : 'rgba(255,255,255,0.02)', 
                      color: codeLang === item.id ? 'var(--accent-primary)' : 'var(--text-primary)', 
                      cursor: 'pointer', fontWeight: codeLang === item.id ? 800 : 500, fontSize: '1rem', 
                      transition: 'all 0.2s', textAlign: 'center',
                      boxShadow: codeLang === item.id ? '0 0 15px rgba(59,130,246,0.2)' : 'none',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px'
                    }}>
                    <span style={{ fontSize: '1.8rem' }}>
                      {item.icon}
                    </span>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-start" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setSetupComplete(true)}>Open Debugger</button>
            <button className="btn btn-clear" style={{ marginTop: '0.75rem', width: '100%' }} onClick={goBack}>← Back</button>
          </div>
        </div>
      )}

      {!setupComplete && appMode === 'MAIN_VIS' && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <h2 className="title-gradient">Select Data Structure</h2>
            <div className="select-group" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem', marginTop: '10px' }}>
                {[
                  { id: 'BST', name: 'Binary Search Tree' },
                  { id: 'AVL', name: 'AVL Tree' },
                  { id: 'MIN_HEAP', name: 'Min-Heap' },
                  { id: 'MAX_HEAP', name: 'Max-Heap' },
                  { id: 'RB_TREE', name: 'Red-Black Tree' },
                  { id: 'B_TREE', name: 'B-Tree' },
                  { id: 'B_PLUS_TREE', name: 'B+ Tree' },
                  { id: 'SEGMENT_TREE', name: 'Segment Tree' },
                  { id: 'FENWICK_TREE', name: 'Fenwick Tree' },
                ].map(type => (
                  <button key={type.id} onClick={() => setTreeType(type.id)}
                    style={{ padding: '0.7rem', borderRadius: '10px', border: `2px solid ${treeType === type.id ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: treeType === type.id ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: treeType === type.id ? 'var(--accent-primary)' : 'var(--text-primary)', cursor: 'pointer', fontWeight: treeType === type.id ? 800 : 400, fontSize: '0.9rem', transition: 'all 0.2s', textAlign: 'center' }}>
                    {type.name}
                  </button>
                ))}
              </div>
            </div>

            {(treeType === 'B_TREE' || treeType === 'B_PLUS_TREE') && (
              <>
                <div className="select-group">
                  <label style={{ fontWeight: 600 }}>B-Tree Order (Max Children)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '0.4rem', marginTop: '8px' }}>
                    {[3, 4, 5, 6, 7, 8, 9, 10].map(o => (
                      <button key={o} onClick={() => setBTreeOrder(o)}
                        style={{ padding: '0.5rem 0', borderRadius: '8px', border: `2px solid ${bTreeOrder === o ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: bTreeOrder === o ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: bTreeOrder === o ? 'var(--accent-primary)' : 'var(--text-primary)', cursor: 'pointer', fontWeight: bTreeOrder === o ? 800 : 400, fontSize: '0.9rem', transition: 'all 0.2s', textAlign: 'center' }}>
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="select-group" style={{ marginTop: '1.2rem' }}>
                  <label style={{ fontWeight: 600 }}>Splitting Strategy</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', marginTop: '8px' }}>
                    {[
                      { id: 'MEDIAN', name: 'Median' },
                      { id: 'LEFT_BIASED', name: 'Left-Biased' },
                      { id: 'RIGHT_BIASED', name: 'Right-Biased' }
                    ].map(strategy => (
                      <button key={strategy.id} onClick={() => setSplitStrategy(strategy.id)}
                        style={{ padding: '0.55rem 0', borderRadius: '8px', border: `2px solid ${splitStrategy === strategy.id ? 'var(--accent-primary)' : 'var(--glass-border)'}`, background: splitStrategy === strategy.id ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: splitStrategy === strategy.id ? 'var(--accent-primary)' : 'var(--text-primary)', cursor: 'pointer', fontWeight: splitStrategy === strategy.id ? 800 : 400, fontSize: '0.85rem', transition: 'all 0.2s', textAlign: 'center' }}>
                        {strategy.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button className="btn btn-start" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => setSetupComplete(true)}>Launch Visualizer</button>
            <button className="btn btn-clear" style={{ marginTop: '0.75rem', width: '100%' }} onClick={goBack}>← Back</button>
          </div>
        </div>
      )}

      {/* Custom 404 Page */}
      {appMode === '404' && (
        <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', background: 'radial-gradient(circle at center, rgba(96, 165, 250, 0.08) 0%, transparent 70%)' }}>
          <div style={{ maxWidth: '580px', width: '100%', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '24px', padding: '2.5rem 2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(16px)' }}>
            <div style={{ fontSize: '4.8rem', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.05em', background: 'linear-gradient(135deg, #60a5fa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.8rem' }}>
              404
            </div>
            <h2 style={{ fontSize: '1.6rem', color: 'var(--text-primary)', marginBottom: '0.8rem' }}>Page or Visualizer Not Found</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.8rem' }}>
              The algorithm path or hash you requested does not exist or has been relocated. Choose a visualizer below or return to the main studio.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '2rem' }}>
              {[
                { id: 'SORT_SEARCH_VIS', label: '📊 Sort & Search' },
                { id: 'MAIN_VIS', label: '🌳 Trees' },
                { id: 'GRAPH_VIS', label: '🕸️ Graphs' },
                { id: 'DP_GREEDY_VIS', label: '🧠 DP & Greedy' },
                { id: 'CODE_VAL_VIS', label: '💻 Code Runner' },
                { id: 'BEGINNER_101_VIS', label: '🌱 Beginner 101' },
                { id: 'DSA_NOTES_VIS', label: '📚 DSA Notes' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    window.location.hash = item.id;
                    setAppMode(item.id);
                    setSetupComplete(true);
                  }}
                  className="btn btn-clear"
                  style={{ fontSize: '0.82rem', padding: '6px 14px', borderRadius: '20px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', cursor: 'pointer' }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button 
              className="btn btn-start" 
              style={{ width: '100%', padding: '0.75rem 1.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
              onClick={() => {
                window.location.hash = '';
                setAppMode(null);
              }}
            >
              <span>🏠</span> Return to AlgoFlow Home
            </button>
          </div>
        </div>
      )}
      {/* Code Validator Visualizer */}
      <div style={{ display: appMode === 'CODE_VAL_VIS' && setupComplete ? 'block' : 'none' }}>
        {mountedModes['CODE_VAL_VIS'] && (
          <div className="app-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <header className="header-glass">
              <div>
                <h1 className="title-gradient" style={{ fontSize: '1.7rem' }}>Code Validator ({codeLang})</h1>
              </div>
              <div className="controls-glass">
                <button 
                  onClick={() => {
                    setRunnerCode(customCode);
                    setIsRunnerOpen(true);
                  }}
                  className="btn btn-clear" 
                  style={{ background: 'rgba(16,185,129,0.15)', color: '#059669', display: 'inline-flex', alignItems: 'center', fontWeight: 'bold' }}
                >
                  ▶ Run Code
                </button>
                {isLineDebuggerSupported(codeLang) && (
                  <button 
                    className="btn btn-clear" 
                    style={{ background: 'rgba(236,72,153,0.15)', color: '#db2777', fontWeight: 'bold' }} 
                    onClick={() => {
                      enterMode('LINE_BY_LINE_VIS');
                      setSetupComplete(true);
                    }}
                  >
                    🐛 Debug (Line-by-Line)
                  </button>
                )}
                <button className="btn btn-clear" onClick={() => setIsSettingsOpen(true)}>⚙ Settings</button>
                <button className="btn btn-clear" onClick={() => setAppMode(null)}>🏠 Home</button>
              </div>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '0.5rem 1rem 1rem 1rem', gap: '0', overflow: 'hidden' }}>
              <div style={{ flex: 1, background: '#1e1e1e', borderRadius: '10px', border: '1px solid #333', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '0.5rem 1rem', background: '#252526', borderBottom: '1px solid #333', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: '#969696', fontFamily: 'monospace' }}>main.{codeLang === 'Python' ? 'py' : codeLang === 'Java' ? 'java' : codeLang === 'C++' ? 'cpp' : 'js'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: '#858585' }}>{customCode.split('\n').length} lines</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flex: 1, flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', flex: 2, overflow: 'hidden' }}>
                    <div style={{ width: '44px', background: '#1e1e1e', borderRight: '1px solid #333', color: '#858585', textAlign: 'right', padding: '1rem 6px 1rem 0', fontFamily: 'monospace', fontSize: `${editorFontSize}px`, overflow: 'hidden', lineHeight: '1.6', userSelect: 'none' }}>
                      <div style={{ transform: `translateY(-${editorScroll}px)` }}>
                        {customCode.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
                      </div>
                    </div>
                    <textarea className="code-textarea" value={customCode} onChange={e => setCustomCode(e.target.value)} onScroll={e => setEditorScroll(e.target.scrollTop)}
                      style={{ flex: 1, padding: '1rem', fontSize: `${editorFontSize}px`, lineHeight: '1.6', whiteSpace: editorWordWrap === 'on' ? 'pre-wrap' : 'pre', outline: 'none', border: 'none', background: 'transparent', color: '#d4d4d4', resize: 'none', fontFamily: 'monospace' }}
                      placeholder={`Write your ${codeLang} code here...\n\nExample:\nlet x = 5;\nlet y = 10;\nconsole.log(x + y);`}
                      spellCheck={false} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Line-by-Line Debugger */}
      <div style={{ display: appMode === 'LINE_BY_LINE_VIS' && setupComplete ? 'block' : 'none' }}>
        {mountedModes['LINE_BY_LINE_VIS'] && (
          <LineDebugger initialCode={customCode} lang={codeLang} fontSize={editorFontSize} wordWrap={editorWordWrap} onBack={goBack} openSettings={() => setIsSettingsOpen(true)} isChatOpen={isChatOpen} setIsChatOpen={setIsChatOpen} chatMessages={chatMessages} setChatMessages={setChatMessages} apiKey={globalApiKey} setApiKey={setGlobalApiKey} model={globalModel} setModel={setGlobalModel} onShowUpcomingFeatures={() => setIsUpcomingOpen(true)} isMobile={isMobile} />
        )}
      </div>

      {/* Main Tree Visualizer */}
      <div style={{ display: appMode === 'MAIN_VIS' && setupComplete ? 'block' : 'none' }}>
        {mountedModes['MAIN_VIS'] && (
          <div className="app-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <header className="header-glass">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 className="title-gradient" style={{ fontSize: '1.7rem', margin: 0 }}>{treeType.replace(/_/g, ' ')} Studio</h1>
                <button 
                  type="button" 
                  className="btn btn-clear" 
                  style={{ padding: '4px 10px', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(0, 229, 255, 0.1)', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)', borderRadius: '8px', cursor: 'pointer' }}
                  onClick={() => setShowTopicInfo(true)}
                  title="Learn about this topic (Beginner Guide)"
                >
                  ℹ️ Info
                </button>
                {frame.rotation && (
                  <div style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)', color: 'white', padding: '4px 14px', borderRadius: '20px', fontSize: '0.95rem', fontWeight: 800, animation: 'fadeIn 0.3s ease', boxShadow: '0 4px 12px rgba(239,68,68,0.4)', display: 'inline-block' }}>
                    ⚡ {frame.rotation}
                  </div>
                )}
              </div>

              <div className="controls-glass" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {treeType === 'FENWICK_TREE' ? (
                  <>
                    <div style={{ display: 'flex', background: 'rgba(0,0,0,0.35)', borderRadius: '8px', padding: '2px', gap: '2px' }}>
                      <button 
                        type="button"
                        className="btn btn-clear" 
                        style={{ padding: '3px 8px', fontSize: '0.78rem', border: 'none', background: fenwickOpTab === 'INSERT' ? 'var(--accent-primary)' : 'transparent', color: fenwickOpTab === 'INSERT' ? '#fff' : 'var(--text-secondary)', fontWeight: 'bold' }} 
                        onClick={() => setFenwickOpTab('INSERT')}
                      >
                        ➕ Insert
                      </button>
                      <button 
                        type="button"
                        className="btn btn-clear" 
                        style={{ padding: '3px 8px', fontSize: '0.78rem', border: 'none', background: fenwickOpTab === 'PREFIX_SUM' ? 'var(--accent-primary)' : 'transparent', color: fenwickOpTab === 'PREFIX_SUM' ? '#fff' : 'var(--text-secondary)', fontWeight: 'bold' }} 
                        onClick={() => setFenwickOpTab('PREFIX_SUM')}
                      >
                        🔍 Prefix Sum
                      </button>
                      <button 
                        type="button"
                        className="btn btn-clear" 
                        style={{ padding: '3px 8px', fontSize: '0.78rem', border: 'none', background: fenwickOpTab === 'RANGE_SUM' ? 'var(--accent-primary)' : 'transparent', color: fenwickOpTab === 'RANGE_SUM' ? '#fff' : 'var(--text-secondary)', fontWeight: 'bold' }} 
                        onClick={() => setFenwickOpTab('RANGE_SUM')}
                      >
                        📏 Range Sum
                      </button>
                      <button 
                        type="button"
                        className="btn btn-clear" 
                        style={{ padding: '3px 8px', fontSize: '0.78rem', border: 'none', background: fenwickOpTab === 'UPDATE' ? 'var(--accent-primary)' : 'transparent', color: fenwickOpTab === 'UPDATE' ? '#fff' : 'var(--text-secondary)', fontWeight: 'bold' }} 
                        onClick={() => setFenwickOpTab('UPDATE')}
                      >
                        ✏️ Update
                      </button>
                    </div>

                    {fenwickOpTab === 'INSERT' && (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input 
                          type="number" 
                          className="styled-input" 
                          style={{ width: isMobile ? '80px' : '100px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder="Value" 
                          value={inputValue} 
                          onChange={e => setInputValue(e.target.value)} 
                          onKeyDown={e => e.key === 'Enter' && !isPlaying && inputValue.trim() && handleInsert()} 
                        />
                        <button className="btn btn-insert" onClick={handleInsert} disabled={isPlaying || !inputValue.trim()}>
                          {isPlaying ? '⏳' : 'Insert'}
                        </button>
                        <button 
                          className="btn btn-clear" 
                          style={{ background: 'var(--accent-secondary)', color: 'white', border: 'none', opacity: insertedValues.length > 0 && !isPlaying ? 1 : 0.5 }} 
                          onClick={handleDelete} 
                          disabled={!insertedValues.length || isPlaying} 
                          title="Remove last element"
                        >
                          Pop Last
                        </button>
                      </div>
                    )}

                    {fenwickOpTab === 'PREFIX_SUM' && (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input 
                          type="number" 
                          min="1" 
                          max={insertedValues.length || 1} 
                          className="styled-input" 
                          style={{ width: '85px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder={`k (1..${insertedValues.length || 1})`} 
                          value={fenwickQueryIdx} 
                          onChange={e => setFenwickQueryIdx(e.target.value)} 
                          onKeyDown={e => e.key === 'Enter' && !isPlaying && handleFenwickQuery()} 
                        />
                        <button 
                          className="btn btn-insert" 
                          style={{ background: 'linear-gradient(135deg, #0ea5e9, #6366f1)' }} 
                          onClick={() => handleFenwickQuery()} 
                          disabled={isPlaying || !insertedValues.length}
                        >
                          {isPlaying ? '⏳' : 'Prefix Sum (1..k)'}
                        </button>
                      </div>
                    )}

                    {fenwickOpTab === 'RANGE_SUM' && (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input 
                          type="number" 
                          min="1" 
                          max={insertedValues.length || 1} 
                          className="styled-input" 
                          style={{ width: '65px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder="L (1..N)" 
                          value={fenwickRangeL} 
                          onChange={e => setFenwickRangeL(e.target.value)} 
                        />
                        <input 
                          type="number" 
                          min="1" 
                          max={insertedValues.length || 1} 
                          className="styled-input" 
                          style={{ width: '65px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder="R (1..N)" 
                          value={fenwickRangeR} 
                          onChange={e => setFenwickRangeR(e.target.value)} 
                          onKeyDown={e => e.key === 'Enter' && !isPlaying && handleFenwickRangeQuery()} 
                        />
                        <button 
                          className="btn btn-insert" 
                          style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)' }} 
                          onClick={() => handleFenwickRangeQuery()} 
                          disabled={isPlaying || !insertedValues.length}
                        >
                          {isPlaying ? '⏳' : 'Range Sum (L..R)'}
                        </button>
                      </div>
                    )}

                    {fenwickOpTab === 'UPDATE' && (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input 
                          type="number" 
                          min="1" 
                          max={insertedValues.length || 1} 
                          className="styled-input" 
                          style={{ width: '65px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder="Idx (1..N)" 
                          value={fenwickUpdateIdx} 
                          onChange={e => setFenwickUpdateIdx(e.target.value)} 
                        />
                        <input 
                          type="number" 
                          className="styled-input" 
                          style={{ width: '75px', opacity: isPlaying ? 0.7 : 1 }} 
                          placeholder="± Value" 
                          value={fenwickUpdateVal} 
                          onChange={e => setFenwickUpdateVal(e.target.value)} 
                          onKeyDown={e => e.key === 'Enter' && !isPlaying && handleFenwickUpdate()} 
                        />
                        <button 
                          className="btn btn-insert" 
                          style={{ background: 'linear-gradient(135deg, #10b981, #0ea5e9)' }} 
                          onClick={() => handleFenwickUpdate()} 
                          disabled={isPlaying || !insertedValues.length}
                        >
                          {isPlaying ? '⏳' : 'Apply Delta'}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* Always show main operation inputs */}
                    {treeType !== 'MIN_HEAP' && treeType !== 'MAX_HEAP' && (
                      <input type={treeType === 'BFS_TREE' || treeType === 'DFS_TREE' ? "text" : "number"} className="styled-input" style={{ width: isMobile ? '80px' : (treeType === 'BFS_TREE' || treeType === 'DFS_TREE' ? '150px' : '115px'), opacity: isPlaying ? 0.7 : 1 }} placeholder={isPlaying ? "Wait..." : "Value"} value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && !isPlaying && inputValue.trim() && handleInsert()} />
                    )}
                    {treeType !== 'MIN_HEAP' && treeType !== 'MAX_HEAP' ? (
                      <button className="btn btn-insert" onClick={handleInsert} disabled={isPlaying || !inputValue.trim()}>
                        {isPlaying ? '⏳' : 'Insert'}
                      </button>
                    ) : (
                      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        <input type="number" className="styled-input" style={{ width: '80px', opacity: isPlaying ? 0.7 : 1 }} placeholder="Value" value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && !isPlaying && inputValue.trim() && handleInsert()} />
                        <button className="btn btn-insert" onClick={handleInsert} disabled={isPlaying || !inputValue.trim()}>Insert</button>
                      </div>
                    )}
                    {(() => {
                      const isHeap = treeType === 'MIN_HEAP' || treeType === 'MAX_HEAP';
                      const canDel = !isPlaying && (isHeap ? insertedValues.length > 0 : ((treeType === 'BST' || treeType === 'AVL') && inputValue.trim()));
                      return (
                        <button className="btn btn-clear" style={{background: 'var(--accent-secondary)', color: 'white', border: 'none', opacity: canDel ? 1 : 0.5}} onClick={handleDelete} disabled={!canDel}>
                          {isHeap ? 'Extract' : 'Delete'}
                        </button>
                      );
                    })()}
                  </>
                )}

                {isMobile && (
                  <button 
                    className="btn btn-clear" 
                    style={{ 
                      borderColor: showMobileOptions ? 'var(--accent-primary)' : 'var(--glass-border)', 
                      color: showMobileOptions ? 'var(--accent-primary)' : 'var(--text-primary)' 
                    }} 
                    onClick={() => setShowMobileOptions(!showMobileOptions)}
                  >
                    ⚙️ Options
                  </button>
                )}

                {/* Secondary settings / Playbacks */}
                {isMobile && showMobileOptions && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--glass-bg)', padding: '0.4rem 0.6rem', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                      <button className="btn btn-clear" style={{ padding: '0.4rem 0.6rem', border: 'none' }} onClick={() => { setIsPlaying(false); setCurrentStep(0); }} disabled={!timeline.length||currentStep===0}>⏮ First</button>
                      <button className="btn btn-clear" style={{ padding: '0.4rem 0.6rem', border: 'none' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.max(0, p - 1)); }} disabled={!timeline.length||currentStep===0}>◀ Prev</button>
                      <button className="btn btn-clear" style={{ padding: '0.4rem 1rem', border: 'none', background: isPlaying ? 'rgba(59,130,246,0.4)' : 'transparent', fontWeight: 'bold' }} onClick={() => setIsPlaying(p => !p)} disabled={!timeline.length}>{isPlaying ? '⏸' : '▶ Play'}</button>
                      <button className="btn btn-clear" style={{ padding: '0.4rem 0.6rem', border: 'none' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.min(timeline.length - 1, p + 1)); }} disabled={!timeline.length||currentStep===timeline.length-1}>Next ▶</button>
                      <button className="btn btn-clear" style={{ padding: '0.4rem 0.6rem', border: 'none', fontWeight: 'bold', background: 'rgba(236, 72, 153, 0.2)', color: '#db2777' }} onClick={() => { setIsPlaying(false); setCurrentStep(timeline.length - 1); }} disabled={!timeline.length||currentStep===timeline.length-1}>Last ⏭</button>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '8px', whiteSpace: 'nowrap', fontWeight: 'bold' }}>{timeline.length ? currentStep + 1 : 0}/{timeline.length}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--glass-bg)', padding: '0.35rem 0.65rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 600, whiteSpace: 'nowrap' }}>⚡ Speed ({animationSpeed}ms)</span>
                      <input type="range" min={80} max={1200} step={50} value={animationSpeed} onChange={e => setAnimationSpeed(Number(e.target.value))} style={{ width: '85px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }} title={`Speed: ${animationSpeed}ms delay`} />
                    </div>
                  </>
                )}

                {(!isMobile || showMobileOptions) && (
                  <>

                    {(treeType === 'B_TREE' || treeType === 'B_PLUS_TREE') && (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Order</span>
                          <select className="styled-select" style={{ padding: '2px 8px', fontSize: '0.85rem', width: 'auto' }} value={bTreeOrder} onChange={e => setBTreeOrder(Number(e.target.value))}>
                            {[3,4,5,6,7,8,9,10].map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Split</span>
                          <select className="styled-select" style={{ padding: '2px 8px', fontSize: '0.85rem', width: 'auto' }} value={splitStrategy} onChange={e => setSplitStrategy(e.target.value)}>
                            <option value="MEDIAN">Median</option>
                            <option value="LEFT_BIASED">Left-Biased</option>
                            <option value="RIGHT_BIASED">Right-Biased</option>
                          </select>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)', userSelect: 'none' }}>
                          <input type="checkbox" checked={showBoundsInfo} onChange={e => setShowBoundsInfo(e.target.checked)} style={{ accentColor: 'var(--accent-primary)', cursor: 'pointer' }} />
                          <span>Node Bounds</span>
                        </label>
                      </>
                    )}

                    {(treeType === 'BST' || treeType === 'AVL') && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Shift on Delete</span>
                        <select className="styled-select" style={{ padding: '2px 8px', fontSize: '0.85rem', width: 'auto' }} value={deleteStrategy} onChange={e => setDeleteStrategy(e.target.value)}>
                          <option value="RIGHT">Right (Successor)</option>
                          <option value="LEFT">Left (Predecessor)</option>
                        </select>
                      </div>
                    )}

                    {treeType === 'FENWICK_TREE' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-secondary)', userSelect: 'none' }}>
                        <input type="checkbox" checked={fenwickBitMode} onChange={e => setFenwickBitMode(e.target.checked)} style={{ accentColor: 'var(--accent-primary)', cursor: 'pointer' }} />
                        <span>Show Bit Representation</span>
                      </label>
                    )}
                    
                    {isMobile && (
                      <>
                        <button className="btn btn-clear" onClick={handleClear}>Clear</button>
                        <button className="btn btn-clear" onClick={() => setIsSettingsOpen(true)}>⚙ Settings</button>
                      </>
                    )}
                  </>
                )}

                {/* Laptop-only options toggle panel nodes */}
                {!isMobile && (
                  <>
                    <button className="btn btn-clear" onClick={handleClear}>Clear</button>
                    <button className="btn btn-clear" onClick={() => setShowTreeLogPanel(p => !p)}>📋 {showTreeLogPanel ? 'Hide Log' : 'Show Log'}</button>
                    <button className="btn btn-clear" onClick={() => setShowCode(p => !p)}>💻 {showCode ? 'Hide Code' : 'Show Code'}</button>
                    <button className="btn btn-clear" onClick={() => setIsSettingsOpen(true)}>⚙ Settings</button>
                  </>
                )}
                <button className="btn btn-clear" onClick={() => setAppMode(null)}>🏠 Home</button>
              </div>
            </header>

            <div style={{ height: '5px', background: 'var(--panel-inner-bg, rgba(0,0,0,0.05))', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', transition: 'width 0.25s' }} />
            </div>

            {/* Globally Attached/Sticky Traversals & Heap Array Bar */}
            {frame.root && (treeType === 'BST' || treeType === 'AVL' || treeType === 'RB_TREE') && (() => {
              const travs = getTraversals(frame.root);
              return (
                <div style={{ 
                  background: 'var(--glass-bg)', 
                  backdropFilter: 'blur(12px)', 
                  borderBottom: '1px solid var(--glass-border)', 
                  padding: isMobile ? '6px 12px' : '8px 20px', 
                  display: isMobile ? 'flex' : 'grid', 
                  gridTemplateColumns: isMobile ? 'none' : 'repeat(3, 1fr)', 
                  gap: isMobile ? '14px' : '15px', 
                  fontSize: isMobile ? '0.78rem' : '0.9rem', 
                  flexShrink: 0, 
                  overflowX: isMobile ? 'auto' : 'visible', 
                  whiteSpace: isMobile ? 'nowrap' : 'normal',
                  zIndex: 20 
                }}>
                  <div><span style={{color: 'var(--accent-primary)', fontWeight: 'bold'}}>Inorder:</span> <span style={{fontFamily: 'monospace', color: 'var(--text-primary)', wordBreak: isMobile ? 'normal' : 'break-all'}}>{travs.inorder || 'None'}</span></div>
                  <div><span style={{color: 'var(--accent-secondary, #7c3aed)', fontWeight: 'bold'}}>Preorder:</span> <span style={{fontFamily: 'monospace', color: 'var(--text-primary)', wordBreak: isMobile ? 'normal' : 'break-all'}}>{travs.preorder || 'None'}</span></div>
                  <div><span style={{color: '#f43f5e', fontWeight: 'bold'}}>Postorder:</span> <span style={{fontFamily: 'monospace', color: 'var(--text-primary)', wordBreak: isMobile ? 'normal' : 'break-all'}}>{travs.postorder || 'None'}</span></div>
                </div>
              );
            })()}
            {frame.root && (treeType === 'MIN_HEAP' || treeType === 'MAX_HEAP') && (
              <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--glass-border)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', flexShrink: 0, overflowX: 'auto', zIndex: 20 }}>
                <span style={{color: 'var(--accent-primary)', fontWeight: 'bold', whiteSpace: 'nowrap'}}>Heap Array:</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {insertedValues.map((v, idx) => (
                    <span key={idx} style={{ background: frame.highlight === v ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'monospace', color: frame.highlight === v ? '#fff' : 'var(--text-primary)', fontWeight: 'bold' }}>
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {frame.root && treeType === 'FENWICK_TREE' && (() => {
              const n = insertedValues.length;
              const bitArr = new Array(n + 1).fill(0);
              for (let i = 1; i <= n; i++) {
                bitArr[i] += insertedValues[i - 1];
                let p = i + (i & -i);
                if (p <= n) bitArr[p] += bitArr[i];
              }

              return (
                <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--glass-border)', padding: '8px 16px', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center', gap: '16px', fontSize: '0.85rem', flexShrink: 0, overflowX: 'auto', zIndex: 20 }}>
                  {/* Original Array A */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Array A[1..{n}]:</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {insertedValues.map((v, idx) => {
                        const i = idx + 1;
                        const isMatch = frame.highlight === i;
                        return (
                          <div 
                            key={idx} 
                            onClick={() => handleFenwickQuery(i)}
                            title={`Click to run Prefix Sum query(1..${i})`}
                            style={{ 
                              background: isMatch ? 'rgba(245,158,11,0.25)' : 'rgba(255,255,255,0.06)', 
                              border: `1px solid ${isMatch ? '#f59e0b' : 'rgba(255,255,255,0.15)'}`, 
                              borderRadius: '6px', 
                              padding: '2px 7px', 
                              textAlign: 'center', 
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>A[{i}]</div>
                            <div style={{ fontWeight: 'bold', color: isMatch ? '#f59e0b' : '#ffffff' }}>{v}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* BIT Array */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span style={{ color: '#a78bfa', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Fenwick BIT[1..{n}]:</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {insertedValues.map((_, idx) => {
                        const i = idx + 1;
                        const isMatch = frame.highlight === i;
                        const lsb = i & -i;
                        const rangeStr = `[${i - lsb + 1}-${i}]`;
                        return (
                          <div 
                            key={idx} 
                            onClick={() => handleFenwickQuery(i)}
                            title={`BIT[${i}] covers ${rangeStr}. Click to Query.`}
                            style={{ 
                              background: isMatch ? 'rgba(245,158,11,0.25)' : 'rgba(167,139,250,0.1)', 
                              border: `1px solid ${isMatch ? '#f59e0b' : 'rgba(167,139,250,0.3)'}`, 
                              borderRadius: '6px', 
                              padding: '2px 7px', 
                              textAlign: 'center', 
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ fontSize: '0.68rem', color: '#c4b5fd', fontFamily: 'monospace' }}>BIT[{i}]</div>
                            <div style={{ fontWeight: 'bold', color: isMatch ? '#f59e0b' : '#e2e8f0' }}>{bitArr[i]}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {isMobile && (
              <div className="mobile-tabs-container">
                <button className={`mobile-tab-btn ${mobileTab === 'vis' ? 'active' : ''}`} onClick={() => setMobileTab('vis')}>📊 Visualizer</button>
                <button className={`mobile-tab-btn ${mobileTab === 'code' ? 'active' : ''}`} onClick={() => { setMobileTab('code'); setShowCode(true); }}>💻 Code</button>
                <button className={`mobile-tab-btn ${mobileTab === 'log' ? 'active' : ''}`} onClick={() => { setMobileTab('log'); setShowTreeLogPanel(true); }}>📋 Logs</button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', flex: 1, padding: isMobile ? '0.25rem' : '0.75rem', gap: '0.75rem', overflow: 'hidden', minHeight: 0 }}>
              <div style={{ display: (isMobile && mobileTab !== 'vis') ? 'none' : 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minHeight: 0 }}>
                {/* Active Step Status Banner (mobile fallback) */}
                {isMobile && (() => {
                  const latestLog = frame?.logs && frame.logs.length > 0 ? frame.logs[frame.logs.length - 1].text : null;
                  const stepMsg = frame?.rotation ? `⚡ ${frame.rotation}` : (latestLog || (frame?.highlight !== undefined && frame?.highlight !== null ? `Node ${frame.highlight} active` : 'Binary Search Tree Ready. Insert a value to start.'));
                  return (
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem', flexShrink: 0 }}>
                      <span style={{
                        fontSize: '0.92rem',
                        color: 'var(--text-primary)',
                        fontWeight: 'bold',
                        background: 'var(--glass-bg)',
                        padding: '6px 20px',
                        borderRadius: '24px',
                        border: '1px solid var(--glass-border)',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                        transition: 'all 0.3s ease',
                        textAlign: 'center',
                        maxWidth: '90%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        💡 {stepMsg}
                      </span>
                    </div>
                  );
                })()}

                <div className="tree-container" ref={containerRef} style={{ 
                  flex: 1, 
                  background: 'var(--canvas-bg, var(--glass-bg))', 
                  borderRadius: '14px', 
                  border: '1px solid var(--glass-border)', 
                  position: 'relative', 
                  overflow: 'auto', 
                  WebkitOverflowScrolling: 'touch',
                  touchAction: 'pan-x pan-y',
                  minHeight: 0, 
                  padding: isMobile ? '16px 12px 60px 12px' : '16px 16px 30px 16px',
                  marginBottom: isMobile ? '0.4rem' : '0.5rem', 
                  display: 'flex', 
                  flexDirection: 'column' 
                }}>
                  <div style={{ flex: 1, position: 'relative', minHeight: '200px' }}>
                    {frame.root ? renderTreeSVG(frame.root, frame.highlight) : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                        <span style={{ fontSize: '2.5rem' }}>🌱</span>
                        <p style={{ fontSize: '1rem' }}>Insert a value to start building the tree</p>
                        <p style={{ fontSize: '0.82rem', opacity: 0.6 }}>Try values like 50, 30, 70, 20, 40 …</p>
                      </div>
                    )}

                    {showBoundsInfo && (treeType === 'B_TREE' || treeType === 'B_PLUS_TREE') && (() => {
                      const bounds = getBTreeBounds(bTreeOrder, treeType === 'B_PLUS_TREE', splitStrategy);
                      return (
                        <div style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          zIndex: 10,
                          background: 'var(--glass-bg)',
                          backdropFilter: 'blur(12px)',
                          border: '1px solid var(--glass-border)',
                          borderRadius: '12px',
                          padding: '12px',
                          width: '240px',
                          fontSize: '0.82rem',
                          color: 'var(--text-primary)',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                          animation: 'fadeIn 0.2s ease-out',
                          pointerEvents: 'auto'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>
                            <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>📊 {treeType === 'B_TREE' ? 'B-Tree' : 'B+ Tree'} (M={bTreeOrder})</span>
                            <button onClick={() => setShowBoundsInfo(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px', lineHeight: 1 }}>×</button>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Keys per Node:</span>
                              <span style={{ fontWeight: 'bold' }}>{bounds.standardMinKeys} to {bounds.standardMaxKeys}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Children per Node:</span>
                              <span style={{ fontWeight: 'bold' }}>{bounds.standardMinChildren} to {bounds.standardMaxChildren}</span>
                            </div>
                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '4px', paddingTop: '6px' }}>
                              <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Split Sizes ({splitStrategy.replace('_', ' ')}):</span>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Internal Node Split:</span>
                                <span style={{ fontFamily: 'monospace' }}>{bounds.leftSplitKeys} ← [up] → {bounds.rightSplitKeys}</span>
                              </div>
                              {treeType === 'B_PLUS_TREE' && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginTop: '2px' }}>
                                  <span style={{ color: 'var(--text-secondary)' }}>Leaf Node Split:</span>
                                  <span style={{ fontFamily: 'monospace' }}>{bounds.leftLeafSplitKeys} ← [copy] → {bounds.rightLeafSplitKeys}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Desktop Dedicated Playback & Step Status Bar */}
                {!isMobile && (
                  <div style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '14px',
                    padding: '8px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexShrink: 0,
                    marginTop: 'auto',
                    marginBottom: '0.25rem',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.06)'
                  }}>
                    {/* Playback Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button className="btn btn-clear" style={{ padding: '5px 10px', fontWeight: 'bold' }} onClick={() => { setIsPlaying(false); setCurrentStep(0); }} disabled={!timeline.length || currentStep === 0}>⏮ First</button>
                      <button className="btn btn-clear" style={{ padding: '5px 10px', fontWeight: 'bold' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.max(0, p - 1)); }} disabled={!timeline.length || currentStep === 0}>◀ Prev</button>
                      <button className="btn btn-clear" style={{ padding: '5px 16px', border: 'none', background: isPlaying ? 'rgba(59,130,246,0.6)' : 'var(--accent-primary)', color: 'white', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(59,130,246,0.4)' }} onClick={() => setIsPlaying(p => !p)} disabled={!timeline.length}>
                        {isPlaying ? '⏸ Pause' : '▶ Play'}
                      </button>
                      <button className="btn btn-clear" style={{ padding: '5px 10px', fontWeight: 'bold' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.min(timeline.length - 1, p + 1)); }} disabled={!timeline.length || currentStep === timeline.length - 1}>Next ▶</button>
                      <button className="btn btn-clear" style={{ padding: '5px 10px', fontWeight: 'bold' }} onClick={() => { setIsPlaying(false); setCurrentStep(timeline.length - 1); }} disabled={!timeline.length || currentStep === timeline.length - 1}>Last ⏭</button>
                    </div>

                    {/* Center Step Status Bar */}
                    {(() => {
                      const latestLog = frame?.logs && frame.logs.length > 0 ? frame.logs[frame.logs.length - 1].text : null;
                      const stepMsg = frame?.rotation ? `⚡ ${frame.rotation}` : (latestLog || (frame?.highlight !== undefined && frame?.highlight !== null ? `Node ${frame.highlight} active` : 'Binary Search Tree Ready.'));
                      return (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', overflow: 'hidden' }}>
                          <span style={{
                            fontSize: '0.86rem',
                            color: 'var(--text-primary)',
                            fontWeight: 600,
                            background: 'var(--panel-inner-bg, rgba(0,0,0,0.04))',
                            padding: '4px 16px',
                            borderRadius: '20px',
                            border: '1px solid var(--glass-border)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '100%',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                          }} title={stepMsg}>
                            💡 {stepMsg}
                          </span>
                        </div>
                      );
                    })()}

                    {/* Scrubber + Counter + Speed */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'bold', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>Step: {timeline.length ? currentStep + 1 : 0}/{timeline.length}</span>
                      <input 
                        type="range"
                        min={0}
                        max={Math.max(0, timeline.length - 1)}
                        value={currentStep}
                        disabled={timeline.length === 0}
                        onChange={e => {
                          setIsPlaying(false);
                          setCurrentStep(Number(e.target.value));
                        }}
                        style={{
                          width: '110px',
                          accentColor: 'var(--accent-primary)',
                          cursor: timeline.length > 0 ? 'pointer' : 'default',
                          height: '6px'
                        }}
                        title={`Step scrubber: Jump to step ${timeline.length ? currentStep + 1 : 0} / ${timeline.length}`}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '6px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>Speed ({animationSpeed}ms)</span>
                        <input type="range" min={80} max={1200} step={50} value={animationSpeed} onChange={e => setAnimationSpeed(Number(e.target.value))} style={{ width: '100px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }} title={`Speed: ${animationSpeed}ms`} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Mobile Dedicated Playback & Speed Bar */}
                {isMobile && (
                  <div style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    padding: '8px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    marginBottom: '0.5rem',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                    flexShrink: 0
                  }}>
                    {/* Stepper Controls & Counter */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <button className="btn btn-clear" style={{ padding: '5px 9px', fontSize: '0.85rem' }} onClick={() => { setIsPlaying(false); setCurrentStep(0); }} disabled={!timeline.length || currentStep === 0} title="First Step">⏮</button>
                        <button className="btn btn-clear" style={{ padding: '5px 9px', fontSize: '0.85rem' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.max(0, p - 1)); }} disabled={!timeline.length || currentStep === 0} title="Previous Step">◀</button>
                        <button className="btn btn-start" style={{ padding: '5px 14px', fontSize: '0.85rem', fontWeight: 'bold', background: isPlaying ? 'rgba(239, 68, 68, 0.85)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', color: '#fff', border: 'none', borderRadius: '8px' }} onClick={() => setIsPlaying(p => !p)} disabled={!timeline.length}>
                          {isPlaying ? '⏸ Pause' : '▶ Play'}
                        </button>
                        <button className="btn btn-clear" style={{ padding: '5px 9px', fontSize: '0.85rem' }} onClick={() => { setIsPlaying(false); setCurrentStep(p => Math.min(timeline.length - 1, p + 1)); }} disabled={!timeline.length || currentStep === timeline.length - 1} title="Next Step">▶</button>
                        <button className="btn btn-clear" style={{ padding: '5px 9px', fontSize: '0.85rem' }} onClick={() => { setIsPlaying(false); setCurrentStep(timeline.length - 1); }} disabled={!timeline.length || currentStep === timeline.length - 1} title="Last Step">⏭</button>
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.06)', padding: '3px 7px', borderRadius: '6px', whiteSpace: 'nowrap' }}>
                        Step {timeline.length ? currentStep + 1 : 0} / {timeline.length}
                      </span>
                    </div>

                    {/* Step Scrubber Slider */}
                    <input 
                      type="range"
                      min={0}
                      max={Math.max(0, timeline.length - 1)}
                      value={currentStep}
                      disabled={timeline.length === 0}
                      onChange={e => {
                        setIsPlaying(false);
                        setCurrentStep(Number(e.target.value));
                      }}
                      style={{
                        width: '100%',
                        accentColor: 'var(--accent-primary)',
                        cursor: timeline.length > 0 ? 'pointer' : 'default',
                        height: '6px'
                      }}
                      title={`Step scrubber: Jump to step ${timeline.length ? currentStep + 1 : 0} / ${timeline.length}`}
                    />

                    {/* Speed Slider & Fast/Med/Slow Presets */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                        <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          ⚡ Speed ({animationSpeed}ms)
                        </span>
                        <input 
                          type="range" 
                          min={80} 
                          max={2000} 
                          step={50} 
                          value={animationSpeed} 
                          onChange={e => setAnimationSpeed(Number(e.target.value))} 
                          style={{ flex: 1, accentColor: 'var(--accent-primary)', cursor: 'pointer', height: '6px' }} 
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        {[
                          { label: 'Slow', val: 900 },
                          { label: 'Med', val: 400 },
                          { label: 'Fast', val: 150 }
                        ].map(preset => (
                          <button
                            key={preset.label}
                            onClick={() => setAnimationSpeed(preset.val)}
                            style={{
                              padding: '2px 6px',
                              fontSize: '0.7rem',
                              borderRadius: '5px',
                              border: animationSpeed === preset.val ? '1px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                              background: animationSpeed === preset.val ? 'rgba(59,130,246,0.25)' : 'transparent',
                              color: animationSpeed === preset.val ? '#60a5fa' : 'var(--text-secondary)',
                              cursor: 'pointer'
                            }}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {showTreeLogPanel && !isMobile && (
                  <div
                    className="floating-log-panel"
                    style={{
                      position: 'fixed',
                      left: `${Math.max(0, Math.min(treeLogPosition.x, window.innerWidth - treeLogSize.width))}px`,
                      top: `${Math.max(0, Math.min(treeLogPosition.y, window.innerHeight - treeLogSize.height))}px`,
                      width: `${treeLogSize.width}px`,
                      height: `${treeLogSize.height}px`,
                      background: 'var(--glass-bg)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      boxShadow: 'var(--card-shadow, 0 15px 30px rgba(0,0,0,0.5))',
                      display: 'flex',
                      flexDirection: 'column',
                      zIndex: 99,
                      overflow: 'hidden'
                    }}
                  >
                    {/* Drag Handle Header */}
                    <div
                      className="log-drag-handle"
                      onMouseDown={handleTreeLogMouseDown}
                      onTouchStart={handleTreeLogMouseDown}
                      style={{
                        padding: '8px 12px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        borderBottom: '1px solid var(--glass-border)',
                        cursor: 'move',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        userSelect: 'none',
                        flexShrink: 0,
                        touchAction: 'none'
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        📋 Execution Log & Active State
                      </span>
                      <button
                        onClick={() => setShowTreeLogPanel(false)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontSize: '1.1rem',
                          padding: '0 4px',
                          lineHeight: 1
                        }}
                        title="Hide Log"
                      >
                        ×
                      </button>
                    </div>

                    {/* Dual Column Content Body */}
                    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                      {/* Left Column: Stats & Operations Details */}
                      <div style={{ 
                        width: `${activeStateWidth}px`, 
                        background: 'var(--panel-inner-bg, rgba(0,0,0,0.04))', 
                        borderRight: '1px solid var(--glass-border)',
                        padding: '10px 12px', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '10px',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        overflowY: 'auto',
                        flexShrink: 0
                      }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid var(--glass-border)', paddingBottom: '4px' }}>
                          Active State
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Target Value:</span>
                          <span style={{ 
                            fontSize: '0.9rem', 
                            fontWeight: 'bold', 
                            color: frame.highlight !== undefined && frame.highlight !== null ? 'var(--warning, #b45309)' : 'var(--text-primary)',
                            background: frame.highlight !== undefined && frame.highlight !== null ? 'rgba(217,119,6,0.15)' : 'rgba(255,255,255,0.04)',
                            padding: '2px 8px',
                            borderRadius: '4px'
                          }}>
                            {frame.highlight !== undefined && frame.highlight !== null ? String(frame.highlight) : 'None'}
                          </span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Event / Action:</span>
                          <span style={{ 
                            fontSize: '0.8rem', 
                            fontWeight: 700, 
                            color: frame.rotation ? '#f43f5e' : '#60a5fa',
                            maxWidth: '150px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }} title={frame.rotation || 'Normal'}>
                            {frame.rotation ? '⚡ Rotation/Split' : 'Normal Trace'}
                          </span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Inserted Nodes:</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{insertedValues.length}</span>
                        </div>

                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Timeline Nodes History:</div>
                          <div style={{ 
                            flex: 1, 
                            overflowY: 'auto', 
                            background: 'var(--panel-code-bg, rgba(0,0,0,0.06))', 
                            border: '1px solid var(--glass-border)',
                            borderRadius: '6px', 
                            padding: '4px 6px',
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.4',
                            wordBreak: 'break-all'
                          }}>
                            {insertedValues.length > 0 ? insertedValues.join(', ') : 'No nodes inserted yet'}
                          </div>
                        </div>
                      </div>

                      {/* Vertical Column split resize handle */}
                      <div 
                        onMouseDown={handleActiveStateColDragStart}
                        onTouchStart={handleActiveStateColDragStart}
                        style={{
                          width: '8px',
                          cursor: 'col-resize',
                          background: 'rgba(255, 255, 255, 0.05)',
                          borderLeft: '1px solid var(--glass-border)',
                          borderRight: '1px solid var(--glass-border)',
                          alignSelf: 'stretch',
                          transition: 'background 0.2s',
                          borderRadius: '3px',
                          flexShrink: 0,
                          touchAction: 'none'
                        }}
                        onMouseOver={e => e.currentTarget.style.background = 'rgba(96,165,250,0.5)'}
                        onMouseOut={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                        title="Drag to resize columns"
                      />

                      {/* Right Column: Scrolling Logs */}
                      <div style={{ 
                        flex: 1, 
                        background: 'var(--panel-inner-bg, rgba(0,0,0,0.02))', 
                        borderRadius: '10px', 
                        padding: '0.75rem 1rem', 
                        overflowY: 'auto',
                        border: '1px solid var(--glass-border)',
                        display: 'flex',
                        flexDirection: 'column'
                      }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid var(--glass-border)', paddingBottom: '4px', marginBottom: '8px' }}>
                          Simulation Steps Log
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                          {frame.logs.map((log, i) => (
                            <div key={i} className={`execution-log-item ${log.type}`} style={{ padding: '3px 0', fontSize: '0.85rem' }}>
                              {highlightLogText(log.text)}
                            </div>
                          ))}
                          <div ref={logEndRef} />
                        </div>
                      </div>
                    </div>

                    {/* Resize Handle */}
                    <div
                      style={{
                        position: 'absolute',
                        right: '4px',
                        bottom: '4px',
                        width: '12px',
                        height: '12px',
                        cursor: 'se-resize',
                        background: 'linear-gradient(135deg, transparent 60%, rgba(255,255,255,0.3) 60%)',
                        zIndex: 100,
                        touchAction: 'none'
                      }}
                      onMouseDown={handleTreeLogResizeMouseDown}
                      onTouchStart={handleTreeLogResizeMouseDown}
                      title="Drag to resize panel"
                    />
                  </div>
                )}
              </div>

              {/* Inline mobile execution logs */}
              {isMobile && showTreeLogPanel && mobileTab === 'log' && (
                <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: '14px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', padding: '0.85rem', overflow: 'hidden', height: '100%', width: '100%' }}>
                  <div style={{ padding: '6px 12px', background: 'rgba(255, 255, 255, 0.04)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      📋 Execution Log & Active State
                    </span>
                  </div>
                  <div style={{ display: 'flex', flex: 1, flexDirection: 'column', overflow: 'hidden', gap: '10px', marginTop: '10px' }}>
                    <div style={{ background: 'var(--panel-inner-bg, rgba(0,0,0,0.04))', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid var(--glass-border)', paddingBottom: '4px' }}>
                        Active State
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Target Value:</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: frame.highlight !== undefined && frame.highlight !== null ? 'var(--warning, #b45309)' : 'var(--text-primary)', background: frame.highlight !== undefined && frame.highlight !== null ? 'rgba(217,119,6,0.15)' : 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px' }}>
                          {frame.highlight !== undefined && frame.highlight !== null ? String(frame.highlight) : 'None'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Event / Action:</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: frame.rotation ? '#f43f5e' : '#60a5fa' }}>
                          {frame.rotation ? '⚡ Rotation/Split' : 'Normal Trace'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Inserted Nodes:</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{insertedValues.length}</span>
                      </div>
                      
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Timeline Nodes History:</div>
                        <div style={{ overflowY: 'auto', background: 'var(--panel-code-bg, rgba(0,0,0,0.06))', border: '1px solid var(--glass-border)', borderRadius: '6px', padding: '4px 6px', fontSize: '0.75rem', color: 'var(--text-secondary)', maxHeight: '60px', wordBreak: 'break-all' }}>
                          {insertedValues.length > 0 ? insertedValues.join(', ') : 'No nodes inserted yet'}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ flex: 1, background: 'var(--panel-inner-bg, rgba(0,0,0,0.02))', borderRadius: '10px', padding: '0.75rem 1rem', overflowY: 'auto', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 'bold', borderBottom: '1px solid var(--glass-border)', paddingBottom: '4px', marginBottom: '8px', flexShrink: 0 }}>
                        Simulation Steps Log
                      </div>
                      <div style={{ flex: 1, overflowY: 'auto' }}>
                        {frame.logs.map((log, i) => (
                          <div key={i} className={`execution-log-item ${log.type}`} style={{ padding: '3px 0', fontSize: '0.85rem' }}>
                            {highlightLogText(log.text)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showCode && (isMobile ? mobileTab === 'code' : true) && (
                <>
                  {/* Vertical Drag Handle for column resizing */}
                  {!isMobile && (
                    <div onMouseDown={handleColDragStart} onTouchStart={handleColDragStart} style={{ width: '8px', background: 'var(--glass-border)', borderRadius: '4px', cursor: 'col-resize', flexShrink: 0, transition: 'background 0.2s', touchAction: 'none' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(96,165,250,0.5)'}
                      onMouseOut={e => e.currentTarget.style.background = 'var(--glass-border)'}
                      title="Drag to resize columns" />
                  )}

                  {/* Right Column Sidebar: Auto-Generated Code */}
                  <div style={{ width: isMobile ? '100%' : `${logWidth}px`, flexShrink: 0, background: 'var(--bg-secondary)', borderRadius: '14px', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', padding: '0.85rem', overflow: 'hidden', height: isMobile ? '100%' : 'auto' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.6rem', marginBottom: '0.6rem', flexShrink: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>Auto-Generated Code</h3>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            onClick={() => {
                              setIsUpcomingOpen(true);
                            }}
                            className="btn btn-clear" 
                            style={{ padding: '2px 8px', fontSize: '0.78rem', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', background: 'rgba(16,185,129,0.2)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '6px' }}
                          >
                            ▶ Run Code
                          </button>
                          <button 
                            onClick={handleCopyTreeCode} 
                            className="btn btn-clear" 
                            style={{ padding: '2px 8px', fontSize: '0.78rem', whiteSpace: 'nowrap', border: '1px solid var(--glass-border)', borderRadius: '6px' }}
                          >
                            {treeCodeCopied ? '✓ Copied' : '📋 Copy'}
                          </button>
                        </div>
                      </div>
                      
                  {/* Row 1: Language pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', paddingBottom: '6px', borderBottom: '1px solid var(--glass-border)' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>🌐 Lang:</span>
                    {['C','Java','Python','JS'].map(lang => (
                      <button key={lang} onClick={() => setCodeLang(lang)}
                        style={{
                          padding: '2px 9px',
                          fontSize: '0.74rem',
                          borderRadius: '5px',
                          border: codeLang === lang ? '1.5px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                          background: codeLang === lang ? 'var(--accent-primary)' : 'var(--panel-inner-bg, rgba(0,0,0,0.04))',
                          color: codeLang === lang ? '#fff' : 'var(--text-primary)',
                          cursor: 'pointer',
                          fontWeight: codeLang === lang ? 700 : 500,
                          transition: 'all 0.15s'
                        }}
                      >{lang === 'JS' ? 'JavaScript' : lang}</button>
                    ))}
                  </div>
                  {/* Row 2: Include Deletes checkbox */}
                  <div style={{ paddingTop: '4px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={showDeletionsInCode} onChange={e => setShowDeletionsInCode(e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />
                      <span>Include Deletes</span>
                    </label>
                  </div>
                    </div>
                    
                    <div className="code-box" style={{ flex: 1, overflow: 'hidden', padding: 0, display: 'flex', flexDirection: 'column' }}>
                      <NumberedCodeViewer
                        code={toAllman(getFullCodeTemplate(codeLang, treeType, showDeletionsInCode ? operationsLog : insertedValues.map(v => ({ op: 'insert', val: v }))))}
                        fontSize={11.5}
                        lineHeight={1.55}
                        bg="transparent"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {isSettingsOpen && renderSettingsModal()}
      {isUpcomingOpen && renderUpcomingFeaturesModal()}

      {/* Copy Success & Options Modal */}
      {copyModalData.isOpen && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ maxWidth: '500px', textAlign: 'center', position: 'relative' }}>
            <button 
              style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer' }}
              onClick={() => setCopyModalData(prev => ({ ...prev, isOpen: false }))}
            >
              ✕
            </button>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📋</div>
            <h2 className="title-gradient" style={{ fontSize: '1.6rem', margin: '0 0 0.5rem 0' }}>Code Copied!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              The full code template has been successfully copied to your clipboard. What would you like to do next?
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {isLineDebuggerSupported(copyModalData.language) && (
                <button 
                  className="btn btn-insert"
                  style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem' }}
                  onClick={() => {
                    setCustomCode(copyModalData.code);
                    setCodeLang(copyModalData.language);
                    setAppMode('LINE_BY_LINE_VIS');
                    setSetupComplete(true);
                    setCopyModalData(prev => ({ ...prev, isOpen: false }));
                  }}
                >
                  🐛 Go to Line-by-Line Debugger
                </button>
              )}

              <button 
                className="btn btn-clear"
                style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem' }}
                onClick={() => {
                  copyToClipboard(copyModalData.code).then(() => {
                    showToast("✨ Copied clean code template optimized for online visualizers!", "success");
                  }).catch(() => {
                    showToast("❌ Failed to copy to clipboard.", "error");
                  });
                  setCopyModalData(prev => ({ ...prev, isOpen: false }));
                }}
              >
                🌐 Copy for Online Visualizers
              </button>

              <button 
                className="btn btn-clear"
                style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem' }}
                onClick={() => {
                  const isJava = copyModalData.language?.toLowerCase() === 'java';
                  const isCpp = copyModalData.language?.toLowerCase() === 'c++';
                  const isPython = copyModalData.language?.toLowerCase() === 'python';
                  
                  let formattedCode = copyModalData.code;
                  let targetIDE = 'IDE';
                  
                  if (isJava) {
                    targetIDE = 'Eclipse';
                    formattedCode = `// Eclipse IDE Compatibility Code\n// To run in Eclipse:\n// 1. Create a new Java Project\n// 2. Create a new class named Main (or name matching the public class)\n// 3. Paste this code inside Main.java\n// 4. Note: If your file is inside a package, keep the 'package <package_name>;' declaration at the very top!\n\n` + copyModalData.code;
                  } else if (isCpp) {
                    targetIDE = 'Eclipse CDT';
                    formattedCode = `// Eclipse CDT Compatibility Code\n// 1. Create a C++ project in Eclipse\n// 2. Paste this code in your main .cpp file\n\n` + copyModalData.code;
                  } else if (isPython) {
                    targetIDE = 'PyCharm';
                    formattedCode = `# PyCharm IDE Compatibility Code\n# To run in PyCharm:\n# 1. Create a new Python file (e.g. main.py)\n# 2. Paste this code and run it\n\n` + copyModalData.code;
                  }
                  
                  copyToClipboard(formattedCode).then(() => {
                    showToast(`Formatted code copied to clipboard for ${targetIDE}!`, "success");
                  }).catch(() => {
                    showToast("❌ Failed to copy to clipboard.", "error");
                  });
                  setCopyModalData(prev => ({ ...prev, isOpen: false }));
                }}
              >
                {copyModalData.language?.toLowerCase() === 'java' && "☕ Copy for Eclipse IDE"}
                {copyModalData.language?.toLowerCase() === 'python' && "🐍 Copy for PyCharm"}
                {copyModalData.language?.toLowerCase() === 'c++' && "⚙️ Copy for Eclipse CDT"}
                {copyModalData.language?.toLowerCase() !== 'java' && copyModalData.language?.toLowerCase() !== 'python' && copyModalData.language?.toLowerCase() !== 'c++' && "💻 Copy for IDE"}
              </button>

              <button 
                className="btn btn-clear"
                style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.95rem' }}
                onClick={() => {
                  let vscodeCode = copyModalData.code;
                  if (copyModalData.language === 'Java') {
                    vscodeCode = `// VS Code Java Compatibility Code\n// Ensure Extension Pack for Java is installed. Click 'Run' above the main class.\n\n` + copyModalData.code;
                  } else if (copyModalData.language === 'C++') {
                    vscodeCode = `// VS Code C++ Compatibility Code\n// Ensure C/C++ extension is installed. Press Ctrl+Alt+N or click run.\n\n` + copyModalData.code;
                  } else if (copyModalData.language === 'JS') {
                    vscodeCode = `// VS Code Node.js Compatibility Code\n// Run with: node <filename>.js\n\n` + copyModalData.code;
                  }
                  copyToClipboard(vscodeCode).then(() => {
                    showToast("💻 Formatted code copied to clipboard for VS Code!", "success");
                  }).catch(() => {
                    showToast("❌ Failed to copy to clipboard.", "error");
                  });
                  setCopyModalData(prev => ({ ...prev, isOpen: false }));
                }}
              >
                💻 Copy for VS Code
              </button>
            </div>
          </div>
        </div>
      )}
      {isPageLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'hsl(223, 90%, 10%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          animation: 'fadeIn 0.2s ease-out',
          userSelect: 'none'
        }}>
          <svg className="bike" viewBox="0 0 48 30" width="48px" height="30px" style={{ width: '14.5em', maxWidth: '55vw', height: 'auto', color: 'hsl(223, 90%, 90%)' }}>
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1">
              <g transform="translate(9.5,19)">
                <circle className="bike__tire" r="9" strokeDasharray="56.549 56.549" />
                <g className="bike__spokes-spin" strokeDasharray="31.416 31.416" strokeDashoffset="-23.562">
                  <circle className="bike__spokes" r="5" />
                  <circle className="bike__spokes" r="5" transform="rotate(180,0,0)" />
                </g>
              </g>
              <g transform="translate(24,19)">
                <g className="bike__pedals-spin" strokeDasharray="25.133 25.133" strokeDashoffset="-21.991" transform="rotate(67.5,0,0)">
                  <circle className="bike__pedals" r="4" />
                  <circle className="bike__pedals" r="4" transform="rotate(180,0,0)" />
                </g>
              </g>
              <g transform="translate(38.5,19)">
                <circle className="bike__tire" r="9" strokeDasharray="56.549 56.549" />
                <g className="bike__spokes-spin" strokeDasharray="31.416 31.416" strokeDashoffset="-23.562">
                  <circle className="bike__spokes" r="5" />
                  <circle className="bike__spokes" r="5" transform="rotate(180,0,0)" />
                </g>
              </g>
              <polyline className="bike__seat" points="14 3,18 3" strokeDasharray="5 5" />
              <polyline className="bike__body" points="16 3,24 19,9.5 19,18 8,34 7,24 19" strokeDasharray="79 79" />
              <path className="bike__handlebars" d="m30,2h6s1,0,1,1-1,1-1,1" strokeDasharray="10 10" />
              <polyline className="bike__front" points="32.5 2,38.5 19" strokeDasharray="19 19" />
            </g>
          </svg>
          <p style={{
            marginTop: '1.5rem',
            fontFamily: "'Segoe UI', Arial, sans-serif",
            fontSize: '1.2rem',
            fontWeight: 600,
            color: 'hsl(223, 90%, 90%)',
            letterSpacing: '0.05em'
          }}>
            Loading AlgoFlow Studio...
          </p>
        </div>
      )}

      {/* Interactive Review & Feedback Modal */}
      {isFeedbackOpen && (
        <div className="modal-overlay" style={{ zIndex: 1000 }}>
          <div className="modal-content" style={{ maxWidth: '540px', width: isMobile ? '95%' : '90%', position: 'relative', overflow: 'hidden', padding: isMobile ? '1.2rem 1rem' : '2rem', maxHeight: isMobile ? '94vh' : '90vh', display: 'flex', flexDirection: 'column' }}>
            
            {!isOtpVerifying && !isFeedbackSubmitted && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', marginBottom: isMobile ? '0.8rem' : '1.2rem', flexShrink: 0 }}>
                  <h2 className="title-gradient" style={{ margin: 0, fontSize: isMobile ? '1.35rem' : '1.6rem', textAlign: 'left', fontWeight: 'bold' }}>Send Feedback</h2>
                  <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.4rem', cursor: 'pointer', transition: 'color 0.2s' }} onClick={() => setIsFeedbackOpen(false)} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>✕</button>
                </div>

                <div ref={feedbackScrollRef} style={{ flex: 1, overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {/* Feedback Category selection - 6 distinct categories including AI Assistant */}
                  <div className="select-group" style={{ marginBottom: isMobile ? '0.75rem' : '1.2rem' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Feedback Type</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: isMobile ? '6px' : '10px' }}>
                      {[
                        { id: 'AI Assistant / Bot', label: 'AI Bot & Mentor', emoji: '✨' },
                        { id: 'Bug Report', label: 'Bug Report', emoji: '🐛' },
                        { id: 'DSA & Visualizer', label: 'DSA & Visualizer', emoji: '⚡' },
                        { id: 'Feature Request', label: 'Feature Request', emoji: '✨' },
                        { id: 'Suggestion', label: 'Suggestion', emoji: '💡' },
                        { id: 'Other', label: 'Other', emoji: '📝' }
                      ].map(type => {
                        const isSelected = feedbackCategory === type.id;
                        return (
                          <div 
                            key={type.id}
                            onClick={() => setFeedbackCategory(type.id)}
                            style={{
                              background: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'rgba(30, 41, 59, 0.4)',
                              border: isSelected ? '2px solid #38bdf8' : '1px solid var(--glass-border)',
                              borderRadius: '10px',
                              padding: isMobile ? '7px 10px' : '10px 14px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: isMobile ? '6px' : '10px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              color: isSelected ? '#38bdf8' : 'var(--text-primary)',
                              fontWeight: isSelected ? 'bold' : 'normal',
                              boxShadow: isSelected ? '0 0 15px rgba(56, 189, 248, 0.25)' : 'none'
                            }}
                            onMouseEnter={e => { if(!isSelected) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
                            onMouseLeave={e => { if(!isSelected) e.currentTarget.style.borderColor = 'var(--glass-border)'; }}
                          >
                            <span style={{ fontSize: isMobile ? '1.1rem' : '1.25rem' }}>{type.emoji}</span>
                            <span style={{ fontSize: isMobile ? '0.8rem' : '0.9rem' }}>{type.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rating selection - Star layout matching screenshot */}
                  <div className="select-group" style={{ marginBottom: isMobile ? '0.75rem' : '1.2rem' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Rate Your Experience</label>
                    <div style={{ display: 'flex', gap: isMobile ? '6px' : '8px', fontSize: isMobile ? '2rem' : '2.4rem' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <span 
                          key={star} 
                          style={{ 
                            cursor: 'pointer', 
                            color: star <= rating ? '#fbbf24' : '#4b5563', 
                            transition: 'all 0.2s', 
                            transform: star <= rating ? 'scale(1.1)' : 'scale(1)' 
                          }}
                          onClick={() => setRating(star)}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                          onMouseLeave={e => e.currentTarget.style.transform = star <= rating ? 'scale(1.1)' : 'scale(1)'}
                        >
                          {star <= rating ? '★' : '☆'}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Name & Email (Auto-filled if Google Connected) */}
                  {activeUser && activeUser.email ? (
                    <div style={{
                      padding: '10px 14px',
                      background: 'rgba(56, 189, 248, 0.08)',
                      border: '1.5px solid rgba(56, 189, 248, 0.35)',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: isMobile ? '0.75rem' : '1.2rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {activeUser.picture ? (
                          <img src={activeUser.picture} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%' }} onError={e => e.target.style.display = 'none'} />
                        ) : (
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.88rem' }}>
                            {activeUser.initial || 'U'}
                          </div>
                        )}
                        <div>
                          <div style={{ fontSize: '0.92rem', fontWeight: '700', color: 'var(--text-primary)' }}>{activeUser.name}</div>
                          <div style={{ fontSize: '0.78rem', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>✓ Google Verified:</span> <strong>{activeUser.email}</strong>
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.72rem', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '3px 8px', borderRadius: '8px', fontWeight: 'bold' }}>
                        ✓ Verified
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* Name input */}
                      <div className="select-group" style={{ marginBottom: isMobile ? '0.75rem' : '1.2rem' }}>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Your Name</label>
                        <input 
                          type="text" 
                          className="styled-input" 
                          style={{ width: '100%', padding: '0.65rem 0.85rem', fontSize: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', color: 'var(--text-primary)', boxSizing: 'border-box' }} 
                          placeholder="Enter your name" 
                          value={feedbackName} 
                          onChange={e => setFeedbackName(e.target.value)}
                          required
                        />
                      </div>

                      {/* Email verification input */}
                      <div className="select-group" style={{ marginBottom: isMobile ? '0.75rem' : '1.2rem' }}>
                        <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Your Email Address</label>
                        <p style={{ fontSize: '0.75rem', color: '#0284c7', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                          💡 We will contact you once your feedback/request is updated!
                        </p>
                        <input 
                          type="email" 
                          className="styled-input" 
                          style={{ width: '100%', padding: '0.65rem 0.85rem', fontSize: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', color: 'var(--text-primary)', boxSizing: 'border-box' }} 
                          placeholder="name@example.com" 
                          value={feedbackEmail} 
                          onChange={e => setFeedbackEmail(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* Quick Topics & Suggestions */}
                  <div style={{ marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>💡 Quick topics to add:</span>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      {[
                        { text: '✨ AI Accuracy & Explanations', cat: 'AI Assistant / Bot' },
                        { text: '💧 AI Transparency & Motion', cat: 'AI Assistant / Bot' },
                        { text: '⚡ Add More DSA Patterns', cat: 'DSA & Visualizer' },
                        { text: '🎨 UI & Theme Polish', cat: 'Suggestion' },
                        { text: '🐞 Animation Step Bug', cat: 'Bug Report' }
                      ].map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setFeedbackCategory(chip.cat);
                            if (!feedbackText.includes(chip.text)) {
                              setFeedbackText(prev => prev ? `${prev}\n- ${chip.text}: ` : `${chip.text}: `);
                            }
                          }}
                          style={{
                            background: 'rgba(56, 189, 248, 0.12)',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            color: '#38bdf8',
                            borderRadius: '6px',
                            padding: '3px 7px',
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.25)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)'}
                        >
                          {chip.text}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment box */}
                  <div className="select-group" style={{ marginBottom: isMobile ? '0.75rem' : '1.2rem' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Your Message</label>
                    <textarea 
                      className="styled-input" 
                      style={{ 
                        width: '100%', 
                        minHeight: isMobile ? '150px' : '110px', 
                        height: isMobile ? '160px' : '120px', 
                        resize: 'vertical', 
                        padding: '0.75rem 0.85rem', 
                        fontFamily: 'inherit', 
                        fontSize: '1rem', 
                        borderRadius: '10px', 
                        border: '1px solid var(--glass-border)', 
                        background: 'rgba(0,0,0,0.25)', 
                        color: '#fff',
                        lineHeight: '1.5',
                        boxSizing: 'border-box'
                      }} 
                      placeholder="Tell us your feedback about the AI Mentor, Visualizers, DSA study notes, or features you want..." 
                      value={feedbackText} 
                      onChange={e => setFeedbackText(e.target.value)} 
                    />
                  </div>

                  {feedbackError && (
                    <p style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 'bold', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      ⚠️ {feedbackError}
                    </p>
                  )}
                </div>

                <button 
                  className="btn btn-start" 
                  style={{ width: '100%', marginTop: '0.5rem', padding: '0.85rem', borderRadius: '12px', fontSize: '1.05rem', fontWeight: 'bold', border: 'none', cursor: isFeedbackVerifyingOtp ? 'not-allowed' : 'pointer', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', color: 'white', flexShrink: 0 }} 
                  onClick={submitDirectFeedback}
                  disabled={isFeedbackVerifyingOtp}
                >
                  {isFeedbackVerifyingOtp ? '⏳ Submitting...' : 'Submit Feedback'}
                </button>
              </>
            )}

            {isOtpVerifying && !isFeedbackSubmitted && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.85rem', marginBottom: '1.2rem', flexShrink: 0 }}>
                  <h2 className="title-gradient" style={{ margin: 0, fontSize: '1.6rem', fontWeight: 'bold' }}>Verify Your Email</h2>
                  <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.4rem', cursor: 'pointer' }} onClick={() => setIsFeedbackOpen(false)}>✕</button>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', margin: '0 0 1.5rem 0', textAlign: 'center' }}>
                  We sent a 6-digit verification code to **{feedbackEmail}**.<br />Enter the code to verify your feedback.
                </p>

                <div className="select-group" style={{ marginBottom: '1.5rem', flexShrink: 0 }}>
                  <label style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '8px', textAlign: 'center' }}>Enter Verification Code</label>
                  <input 
                    type="text" 
                    className="styled-input" 
                    style={{ width: '100%', textAlign: 'center', letterSpacing: '8px', fontSize: '1.6rem', fontWeight: 'bold', fontFamily: 'monospace', padding: '0.65rem', borderRadius: '10px', background: 'var(--panel-inner-bg, rgba(0,0,0,0.3))', border: '1.5px solid var(--accent-primary)', color: 'var(--warning, #b45309)' }} 
                    placeholder="------" 
                    maxLength={6}
                    value={feedbackOtpCode} 
                    onChange={e => setFeedbackOtpCode(e.target.value.replace(/\D/g, ''))} 
                  />
                </div>

                {feedbackError && (
                  <p style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 'bold', margin: '0 0 15px 0', textAlign: 'center' }}>
                    ⚠️ {feedbackError}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flexShrink: 0 }}>
                  <button 
                    className="btn btn-start" 
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '12px', fontSize: '1.05rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', cursor: isFeedbackVerifyingOtp ? 'not-allowed' : 'pointer' }} 
                    onClick={verifyOtpAndSubmit}
                    disabled={isFeedbackVerifyingOtp}
                  >
                    {isFeedbackVerifyingOtp ? '⏳ Verifying Code...' : 'Verify & Submit Review'}
                  </button>

                  <button 
                    className="btn btn-clear" 
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }} 
                    onClick={() => { setIsOtpVerifying(false); setFeedbackError(''); }}
                  >
                    ← Edit Email Address
                  </button>
                </div>
              </>
            )}

            {isFeedbackSubmitted && (
              <div style={{ textAlign: 'center', padding: '1.5rem 0', flexShrink: 0 }}>
                <span style={{ fontSize: '4.5rem', display: 'block', marginBottom: '10px', animation: 'pulse 1s infinite' }}>🎉</span>
                <h2 className="title-gradient" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Thank You!</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', margin: '0 0 1.5rem 0' }}>
                  Your <strong>{rating}-Star</strong> review in <strong>{feedbackCategory}</strong> was saved successfully! Thank you for helping us improve.
                </p>
                <button className="btn btn-clear" style={{ width: '150px', borderRadius: '10px' }} onClick={() => { setIsFeedbackOpen(false); setIsOtpVerifying(false); setFeedbackOtpCode(''); }}>Done</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Developer Management & Deactivation Console Modal */}
      {isAdminFeedbackOpen && (
        <div className="modal-overlay" style={{ zIndex: 1001 }}>
          <div className="modal-content" style={{ maxWidth: !isAdminAuthenticated ? '420px' : '750px', width: '92%', position: 'relative', overflow: 'hidden', padding: '1.2rem 1.4rem', maxHeight: '88vh', display: 'flex', flexDirection: 'column', transition: 'max-width 0.2s ease' }}>
            <button style={{ position: 'absolute', right: '15px', top: '15px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer' }} onClick={() => setIsAdminFeedbackOpen(false)}>✕</button>
            
            {!isAdminAuthenticated ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.6rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>🛠️</span>
                  <h2 className="title-gradient" style={{ margin: 0, fontSize: '1.3rem', fontWeight: 'bold' }}>Developer Console</h2>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: '1.4', margin: '0 0 0.85rem 0' }}>
                  Enter Developer PIN to continue.
                </p>

                <div className="select-group" style={{ marginBottom: '0.85rem' }}>
                  <input 
                    type="password" 
                    className="styled-input" 
                    style={{ width: '100%', padding: '0.65rem 0.8rem', fontSize: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', color: 'var(--text-primary)', textAlign: 'center', letterSpacing: '4px' }} 
                    placeholder="Enter PIN" 
                    value={adminPinInput} 
                    onChange={e => setAdminPinInput(e.target.value)} 
                    onKeyDown={e => e.key === 'Enter' && loginAdminConsole()}
                    autoFocus
                  />
                </div>

                {adminErrorMessage && (
                  <p style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 'bold', margin: '0 0 10px 0', textAlign: 'center' }}>
                    ⚠️ {adminErrorMessage}
                  </p>
                )}

                <button 
                  className="btn btn-start" 
                  style={{ width: '100%', padding: '0.7rem', borderRadius: '10px', fontSize: '0.92rem', fontWeight: 'bold', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }} 
                  onClick={loginAdminConsole}
                >
                  Unlock Console
                </button>
              </>
            ) : (
              <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                {/* Fixed Top Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '0.2rem', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.4rem' }}>🛠️</span>
                    <h2 className="title-gradient" style={{ margin: 0, fontSize: '1.35rem', fontWeight: 'bold' }}>Developer Management Console</h2>
                  </div>
                  <span style={{ fontSize: '0.72rem', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                    ● PostgreSQL Connected
                  </span>
                </div>
                
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', margin: '0 0 0.35rem 0', flexShrink: 0 }}>
                  Monitor user feedbacks, inspect bug reports, and approve/manage 7-day account deactivations.
                </p>

                {/* Unified Scroll Container: Starts right below Developer Console text */}
                <div 
                  onClick={() => setActiveUserInfoPopup(null)}
                  style={{ flex: 1, overflowY: 'auto', minHeight: 0, paddingRight: '4px', display: 'flex', flexDirection: 'column' }}
                >

                  {/* Navigation Tabs (Feedbacks vs Deactivations) - scrolls up right up to Developer Console text */}
                  <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '4px', marginBottom: '0.4rem', flexShrink: 0 }}>
                    <button
                      onClick={() => setAdminActiveTab('feedbacks')}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminActiveTab === 'feedbacks' ? '1px solid var(--accent-primary)' : '1px solid transparent',
                        background: adminActiveTab === 'feedbacks' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                        color: adminActiveTab === 'feedbacks' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span>💬 User Feedbacks</span>
                      <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: '8px' }}>
                        {adminFeedbacksList.length}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        setAdminActiveTab('deactivations');
                        fetchAdminDeactivations(adminPinInput.trim() || 'Irctc@11');
                      }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminActiveTab === 'deactivations' ? '1px solid #ef4444' : '1px solid transparent',
                        background: adminActiveTab === 'deactivations' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
                        color: adminActiveTab === 'deactivations' ? '#f87171' : 'var(--text-secondary)',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span>⚠️ Deactivations</span>
                      {adminDeactivationsStats.pending > 0 ? (
                        <span style={{ fontSize: '0.7rem', background: '#dc2626', color: '#fff', padding: '1px 6px', borderRadius: '8px', fontWeight: '800', animation: 'pulse 2s infinite' }}>
                          {adminDeactivationsStats.pending} PENDING
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: '8px' }}>
                          {adminDeactivationsList.length}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setAdminActiveTab('crack_attempts');
                        fetchAdminCrackAttempts(adminPinInput.trim() || 'Irctc@11');
                      }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '6px',
                        border: adminActiveTab === 'crack_attempts' ? '1px solid #f59e0b' : '1px solid transparent',
                        background: adminActiveTab === 'crack_attempts' ? 'rgba(245, 158, 11, 0.18)' : 'transparent',
                        color: adminActiveTab === 'crack_attempts' ? 'var(--warning, #b45309)' : 'var(--text-secondary)',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span>🚨 Crack Attempts</span>
                      {adminCrackAttemptsList.length > 0 ? (
                        <span style={{ fontSize: '0.7rem', background: '#d97706', color: '#fff', padding: '1px 6px', borderRadius: '8px', fontWeight: '800' }}>
                          {adminCrackAttemptsList.length}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: '8px' }}>
                          0
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Success notice banner if an action was automatically executed */}
                  {adminSuccessNotice && (
                    <div style={{ 
                      background: 'rgba(34, 197, 94, 0.15)', 
                      border: '1px solid rgba(34, 197, 94, 0.35)', 
                      color: '#4ade80', 
                      padding: '6px 10px', 
                      borderRadius: '6px', 
                      fontSize: '0.82rem', 
                      fontWeight: '600',
                      marginBottom: '0.4rem', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      <span>✓ {adminSuccessNotice}</span>
                      <button onClick={() => setAdminSuccessNotice('')} style={{ background: 'none', border: 'none', color: '#4ade80', cursor: 'pointer', fontSize: '0.9rem' }}>✕</button>
                    </div>
                  )}

                  {/* TAB 1: FEEDBACK LOGS */}
                  {adminActiveTab === 'feedbacks' && (
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                      {/* Filter / Search Bar */}
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '0.45rem', flexShrink: 0 }}>
                        <input 
                          type="text" 
                          className="styled-input" 
                          style={{ flex: 1, padding: '0.42rem 0.75rem', fontSize: '0.84rem', borderRadius: '6px' }}
                          placeholder="Search by email or comment details..."
                          value={feedbackSearchQuery}
                          onChange={e => setFeedbackSearchQuery(e.target.value)}
                        />
                        {feedbackSearchQuery && (
                          <button className="btn btn-clear" style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setFeedbackSearchQuery('')}>Clear</button>
                        )}
                        <button 
                          className="btn btn-clear" 
                          style={{ padding: '0.42rem 0.9rem', fontSize: '0.8rem', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)', background: 'rgba(59,130,246,0.08)', display: 'flex', alignItems: 'center', gap: '4px' }} 
                          onClick={() => fetchAdminFeedbacks(adminPinInput.trim() || 'Irctc@11')}
                        >
                          🔄 Refresh
                        </button>
                      </div>

                      {/* List of feedback logs */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingBottom: '0.5rem' }}>
                      {(() => {
                        const filtered = adminFeedbacksList.filter(log => 
                          !feedbackSearchQuery.trim() || 
                          (log.email || '').toLowerCase().includes(feedbackSearchQuery.toLowerCase()) ||
                          (log.feedback_text || '').toLowerCase().includes(feedbackSearchQuery.toLowerCase()) ||
                          (log.category || '').toLowerCase().includes(feedbackSearchQuery.toLowerCase())
                        );

                        if (filtered.length === 0) {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', gap: '10px' }}>
                              <span style={{ fontSize: '2.5rem' }}>📂</span>
                              <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                                {adminFeedbacksList.length === 0 ? 'No feedbacks found in PostgreSQL database.' : 'No database records match your search filters.'}
                              </p>
                            </div>
                          );
                        }

                        return filtered.map((log, idx) => (
                          <div key={log.id || idx} style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '5px' }}>
                              <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 'bold', fontFamily: 'monospace' }}>
                                {log.email}
                              </span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                🕒 {new Date(log.created_at || log.timestamp).toLocaleString()}
                              </span>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '0.78rem', background: log.category === 'Bug Report' ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)', border: `1px solid ${log.category === 'Bug Report' ? '#ef4444' : '#3b82f6'}`, color: log.category === 'Bug Report' ? '#dc2626' : 'var(--accent-primary)', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                                {log.category}
                              </span>
                              <span style={{ color: '#d97706', fontSize: '1rem' }}>
                                {'★'.repeat(log.rating || 5)}{'☆'.repeat(5 - (log.rating || 5))}
                              </span>
                            </div>

                            {log.feedback_text && (
                              <p style={{ color: 'var(--text-primary)', fontSize: '0.88rem', margin: '4px 0 0 0', lineHeight: '1.45', whiteSpace: 'pre-wrap', background: 'var(--glass-bg)', padding: '0.6rem 0.8rem', borderRadius: '6px', borderLeft: '3px solid var(--accent-primary)' }}>
                                {log.feedback_text}
                              </p>
                            )}
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                )}

                {/* TAB 2: DEACTIVATION REQUESTS */}
                {adminActiveTab === 'deactivations' && (
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    {/* Metrics Summary Row - Compact */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '0.35rem', flexShrink: 0 }}>
                      <div style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', padding: '5px 8px', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Total Requests</div>
                        <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)' }}>{adminDeactivationsStats.total}</div>
                      </div>
                      <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '5px 8px', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: '#f87171' }}>⏳ Pending</div>
                        <div style={{ fontSize: '1rem', fontWeight: '800', color: '#ef4444' }}>{adminDeactivationsStats.pending}</div>
                      </div>
                      <div style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '5px 8px', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: '#4ade80' }}>⚡ Approved</div>
                        <div style={{ fontSize: '1rem', fontWeight: '800', color: '#22c55e' }}>{adminDeactivationsStats.approved}</div>
                      </div>
                      <div style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '5px 8px', borderRadius: '6px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.68rem', color: '#c084fc' }}>🕒 Auto-Deleted</div>
                        <div style={{ fontSize: '1rem', fontWeight: '800', color: '#a855f7' }}>{adminDeactivationsStats.autoDeleted}</div>
                      </div>
                    </div>

                    {/* STICKY HEADER UNIT: Sub-Tabs Directly Above Search (Minimized gap, clearly visible above search) */}
                    <div style={{ 
                      position: 'sticky', 
                      top: 0, 
                      zIndex: 10, 
                      background: 'var(--bg-primary, #0f172a)', 
                      paddingTop: '2px', 
                      paddingBottom: '4px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      marginBottom: '0.35rem',
                      flexShrink: 0 
                    }}>
                      {/* Sub-Tabs: Requests vs Registered Users (Clearly Visible Above Search) */}
                      <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', padding: '3px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
                        <button
                          onClick={() => setDeactivationsSubTab('requests')}
                          style={{
                            flex: 1,
                            padding: '5px 8px',
                            borderRadius: '5px',
                            border: deactivationsSubTab === 'requests' ? '1px solid #ef4444' : 'none',
                            background: deactivationsSubTab === 'requests' ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
                            color: deactivationsSubTab === 'requests' ? '#f87171' : 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px'
                          }}
                        >
                          <span>📋 Deactivation Requests</span>
                          <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: '8px' }}>
                            {adminDeactivationsList.length}
                          </span>
                        </button>

                        <button
                          onClick={() => setDeactivationsSubTab('users')}
                          style={{
                            flex: 1,
                            padding: '5px 8px',
                            borderRadius: '5px',
                            border: deactivationsSubTab === 'users' ? '1px solid var(--accent-primary)' : 'none',
                            background: deactivationsSubTab === 'users' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                            color: deactivationsSubTab === 'users' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px'
                          }}
                        >
                          <span>👥 Registered DB Users</span>
                          <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: '8px' }}>
                            {adminUsersList.length}
                          </span>
                        </button>
                      </div>

                      {/* Filter & Refresh - Search Bar directly below sub-tabs */}
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input 
                          type="text" 
                          className="styled-input" 
                          style={{ flex: 1, padding: '0.42rem 0.75rem', fontSize: '0.84rem', borderRadius: '6px' }}
                          placeholder={deactivationsSubTab === 'requests' ? "Search deactivations by email, name, or reason..." : "Search registered users by email or name..."}
                          value={deactivationSearchQuery}
                          onChange={e => setDeactivationSearchQuery(e.target.value)}
                        />
                        {deactivationSearchQuery && (
                          <button className="btn btn-clear" style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setDeactivationSearchQuery('')}>Clear</button>
                        )}
                        <button 
                          className="btn btn-clear" 
                          style={{ padding: '0.42rem 0.9rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444', background: 'rgba(239,68,68,0.08)', display: 'flex', alignItems: 'center', gap: '4px' }} 
                          onClick={() => fetchAdminDeactivations(adminPinInput.trim() || 'Irctc@11')}
                        >
                          🔄 Refresh
                        </button>
                      </div>
                    </div>

                      {/* SUB-VIEW 1: DEACTIVATION REQUESTS */}
                      {deactivationsSubTab === 'requests' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '0.5rem' }}>
                        {(() => {
                          const filtered = adminDeactivationsList.filter(item => 
                            !deactivationSearchQuery.trim() || 
                            (item.email || '').toLowerCase().includes(deactivationSearchQuery.toLowerCase()) ||
                            (item.name || '').toLowerCase().includes(deactivationSearchQuery.toLowerCase()) ||
                            (item.reason || '').toLowerCase().includes(deactivationSearchQuery.toLowerCase())
                          );

                          if (filtered.length === 0) {
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', gap: '10px' }}>
                                <span style={{ fontSize: '2.5rem' }}>🛡️</span>
                                <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                                  {adminDeactivationsList.length === 0 ? 'No account deactivation requests recorded yet.' : 'No deactivations match your search query.'}
                                </p>
                              </div>
                            );
                          }

                          return filtered.map((item, idx) => {
                            const isPending = item.status === 'pending_deletion';
                            const scheduledTime = item.scheduled_deletion_at ? new Date(item.scheduled_deletion_at).getTime() : 0;
                            const diffMs = scheduledTime - Date.now();
                            const daysLeft = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
                            const hoursLeft = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
                            const countdownStr = diffMs > 0 
                              ? `Auto-deletes in ${daysLeft}d ${hoursLeft}h if not approved` 
                              : `7-day window elapsed (auto-deletes on next refresh)`;

                            const matchingUser = adminUsersList.find(u => (u.email || '').toLowerCase() === (item.email || '').toLowerCase());
                            const reqKey = `req-${item.id || item.email || idx}`;
                            const isReqInfoOpen = activeUserInfoPopup === reqKey;
                            const reqLastLogin = matchingUser?.last_login;
                            const reqLastLoginTime = reqLastLogin ? new Date(reqLastLogin).getTime() : 0;
                            const isReqOffline = !reqLastLoginTime || (Date.now() - reqLastLoginTime) > (14 * 24 * 60 * 60 * 1000);

                            return (
                              <div 
                                key={item.id || idx} 
                                style={{ 
                                  background: isPending ? 'rgba(239, 68, 68, 0.04)' : 'var(--glass-bg)', 
                                  border: isPending ? '1.5px solid rgba(239, 68, 68, 0.35)' : '1px solid var(--glass-border)', 
                                  borderRadius: '10px', 
                                  padding: '1rem', 
                                  display: 'flex', 
                                  flexDirection: 'column', 
                                  gap: '0.6rem' 
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
                                      <span style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                                        {item.name || 'Anonymous User'}
                                      </span>

                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveUserInfoPopup(isReqInfoOpen ? null : reqKey);
                                        }}
                                        title="Click to view Account Timeline: Account Opened, Last Login, Deactivation Option"
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          borderRadius: '50%',
                                          border: isReqInfoOpen ? '1.5px solid #38bdf8' : '1px solid rgba(56, 189, 248, 0.45)',
                                          background: isReqInfoOpen ? 'rgba(56, 189, 248, 0.35)' : 'rgba(56, 189, 248, 0.12)',
                                          color: '#38bdf8',
                                          fontSize: '0.72rem',
                                          fontWeight: '800',
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          padding: 0,
                                          lineHeight: 1,
                                          boxShadow: isReqInfoOpen ? '0 0 8px rgba(56, 189, 248, 0.6)' : 'none',
                                          transition: 'all 0.15s ease',
                                          outline: 'none'
                                        }}
                                      >
                                        ⓘ
                                      </button>

                                      {/* 3 DETAILS POPUP */}
                                      {isReqInfoOpen && (
                                        <div
                                          onClick={(e) => e.stopPropagation()}
                                          style={{
                                            position: 'absolute',
                                            top: '24px',
                                            left: '0',
                                            zIndex: 50,
                                            width: '320px',
                                            maxWidth: '92vw',
                                            background: '#090f1f',
                                            border: '1px solid rgba(56, 189, 248, 0.45)',
                                            borderRadius: '8px',
                                            padding: '10px 12px',
                                            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.85), 0 0 14px rgba(56, 189, 248, 0.25)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                            fontSize: '0.78rem',
                                            lineHeight: 1.45,
                                            textAlign: 'left'
                                          }}
                                        >
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
                                            <span style={{ fontWeight: '700', color: '#38bdf8', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                              ℹ️ User Account Details
                                            </span>
                                            <button 
                                              type="button"
                                              onClick={() => setActiveUserInfoPopup(null)}
                                              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', padding: '0 4px', lineHeight: 1 }}
                                            >
                                              ✕
                                            </button>
                                          </div>

                                          {/* Detail 1: Account Opened */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              📅 1. Account Opened
                                            </div>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '600', marginTop: '1px' }}>
                                              {matchingUser?.created_at ? new Date(matchingUser.created_at).toLocaleString() : 'Registered User'}
                                            </div>
                                            {matchingUser?.created_at && (
                                              <div style={{ color: 'var(--accent-primary)', fontSize: '0.72rem' }}>
                                                Account age: {formatRelativeTime(matchingUser.created_at)}
                                              </div>
                                            )}
                                          </div>

                                          {/* Detail 2: Last Login */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              🕒 2. Last Login
                                            </div>
                                            <div style={{ color: isReqOffline ? '#94a3b8' : '#4ade80', fontWeight: '600', marginTop: '1px' }}>
                                              {reqLastLogin ? new Date(reqLastLogin).toLocaleString() : 'Never logged in'}
                                            </div>
                                            {reqLastLogin ? (
                                              <div style={{ fontSize: '0.72rem', color: isReqOffline ? '#94a3b8' : '#22c55e', marginTop: '1px' }}>
                                                <span>{formatRelativeTime(reqLastLogin)}</span>
                                                <span style={{ marginLeft: '4px', fontWeight: 'bold' }}>
                                                  ({isReqOffline ? 'Offline · >2 weeks ago' : 'Active · <2 weeks ago'})
                                                </span>
                                              </div>
                                            ) : (
                                              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Offline (No recorded sessions)</div>
                                            )}
                                          </div>

                                          {/* Detail 3: When this option choosed */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              ⚠️ 3. Deactivation Option Chosen
                                            </div>
                                            <div style={{ color: '#f87171', fontWeight: '600', marginTop: '1px' }}>
                                              {new Date(item.requested_at).toLocaleString()}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                              Chosen: {formatRelativeTime(item.requested_at)}
                                            </div>
                                            {item.scheduled_deletion_at && (
                                              <div style={{ fontSize: '0.72rem', color: '#f59e0b', marginTop: '2px', fontWeight: '600' }}>
                                                Auto-wipe date: {new Date(item.scheduled_deletion_at).toLocaleString()}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontFamily: 'monospace', marginTop: '2px' }}>
                                      ✉ {item.email}
                                    </div>
                                  </div>
                                  <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                    Requested: {new Date(item.requested_at).toLocaleString()}{' '}
                                    <span style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>
                                      ({formatRelativeTime(item.requested_at)})
                                    </span>
                                  </span>
                                </div>

                                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'var(--glass-bg)', padding: '6px 10px', borderRadius: '6px' }}>
                                  <strong>Reason:</strong> {item.reason || 'None specified'}
                                </div>

                                {/* Status Badge & Countdown */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                                  <div>
                                    {item.status === 'pending_deletion' && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.4)', padding: '3px 9px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        ⏳ Pending Admin Approval
                                      </span>
                                    )}
                                    {(item.status === 'approved_by_admin' || item.status === 'deactivated') && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.4)', padding: '3px 9px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        ⚡ Approved &amp; Deleted by Admin
                                      </span>
                                    )}
                                    {item.status === 'auto_deleted_7_days' && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', background: 'rgba(168,85,247,0.15)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.4)', padding: '3px 9px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        🕒 Auto-Deleted (7 Days Elapsed)
                                      </span>
                                    )}
                                    {(item.status === 'cancelled' || item.status === 'cancelled_by_user') && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', background: 'rgba(56,189,248,0.15)', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.4)', padding: '3px 9px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        🔄 Cancelled by User (Signed in)
                                      </span>
                                    )}
                                    {item.status === 'rejected_by_admin' && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', background: 'rgba(148,163,184,0.15)', color: '#94a3b8', border: '1px solid rgba(148,163,184,0.4)', padding: '3px 9px', borderRadius: '12px', fontWeight: 'bold' }}>
                                        ✕ Rejected by Admin (Restored)
                                      </span>
                                    )}
                                  </div>

                                  {isPending && (
                                    <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: '600' }}>
                                      📅 {countdownStr}
                                    </span>
                                  )}
                                </div>

                                {/* Action Buttons for this request */}
                                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', paddingTop: '8px', borderTop: '1px dashed rgba(255,255,255,0.1)', flexWrap: 'wrap' }}>
                                  {isPending ? (
                                    <>
                                      <button
                                        onClick={() => handleAdminDeactivationAction(item.id, item.email, 'approve')}
                                        disabled={deactivationActionLoading === item.id}
                                        style={{
                                          flex: 1.5,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                                          border: 'none',
                                          color: '#ffffff',
                                          fontSize: '0.82rem',
                                          fontWeight: '700',
                                          cursor: deactivationActionLoading === item.id ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '6px',
                                          boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)'
                                        }}
                                      >
                                        <span>⚡</span>
                                        <span>{deactivationActionLoading === item.id ? 'Processing...' : 'Approve & Delete Now'}</span>
                                      </button>

                                      <button
                                        onClick={() => handleAdminDeactivationAction(item.id, item.email, 'reject')}
                                        disabled={deactivationActionLoading === item.id}
                                        style={{
                                          flex: 1,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'var(--glass-bg)',
                                          border: '1px solid var(--glass-border)',
                                          color: 'var(--text-secondary)',
                                          fontSize: '0.82rem',
                                          fontWeight: '600',
                                          cursor: deactivationActionLoading === item.id ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <span>✕</span>
                                        <span>Reject</span>
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => handleAdminDeactivationAction(item.id, item.email, 'mark_pending')}
                                        disabled={deactivationActionLoading === item.id}
                                        style={{
                                          flex: 1,
                                          padding: '6px 10px',
                                          borderRadius: '8px',
                                          background: 'rgba(56, 189, 248, 0.12)',
                                          border: '1px solid rgba(56, 189, 248, 0.3)',
                                          color: '#38bdf8',
                                          fontSize: '0.78rem',
                                          fontWeight: '600',
                                          cursor: deactivationActionLoading === item.id ? 'not-allowed' : 'pointer'
                                        }}
                                      >
                                        🔄 Reset to Pending
                                      </button>
                                    </>
                                  )}

                                  <button
                                    onClick={() => handleAdminDeactivationAction(item.id, item.email, 'delete_log')}
                                    disabled={deactivationActionLoading === item.id}
                                    style={{
                                      padding: '6px 10px',
                                      borderRadius: '8px',
                                      background: 'rgba(239, 68, 68, 0.08)',
                                      border: '1px solid rgba(239, 68, 68, 0.25)',
                                      color: '#f87171',
                                      fontSize: '0.78rem',
                                      fontWeight: '600',
                                      cursor: deactivationActionLoading === item.id ? 'not-allowed' : 'pointer'
                                    }}
                                    title="Remove this log entry from history"
                                  >
                                    🗑️ Delete Log
                                  </button>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}

                    {/* SUB-VIEW 2: REGISTERED USERS DIRECT MANAGEMENT */}
                    {deactivationsSubTab === 'users' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '0.5rem' }}>
                        {(() => {
                          const filteredUsers = adminUsersList.filter(u =>
                            !deactivationSearchQuery.trim() ||
                            (u.email || '').toLowerCase().includes(deactivationSearchQuery.toLowerCase()) ||
                            (u.name || '').toLowerCase().includes(deactivationSearchQuery.toLowerCase())
                          );

                          if (filteredUsers.length === 0) {
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', gap: '10px' }}>
                                <span style={{ fontSize: '2.5rem' }}>👥</span>
                                <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                                  {adminUsersList.length === 0 ? 'No registered users found in PostgreSQL database.' : 'No users match your search query.'}
                                </p>
                              </div>
                            );
                          }

                          return filteredUsers.map((u, idx) => {
                            const isUserPending = u.status === 'pending_deletion';
                            const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;
                            const lastLoginTime = u.last_login ? new Date(u.last_login).getTime() : 0;
                            const isOffline = !lastLoginTime || (Date.now() - lastLoginTime) > TWO_WEEKS_MS;
                            const userKey = u.email || `user-${u.id || idx}`;
                            const isInfoOpen = activeUserInfoPopup === userKey;

                            return (
                              <div
                                key={u.id || idx}
                                style={{
                                  background: isUserPending ? 'rgba(239, 68, 68, 0.06)' : 'var(--glass-bg)',
                                  border: isUserPending ? '1.5px solid rgba(239, 68, 68, 0.35)' : '1px solid var(--glass-border)',
                                  borderRadius: '10px',
                                  padding: '1rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.6rem'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                                  <div>
                                    {/* Name + small 'i' circle info box */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
                                      <span style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                                        {u.name || 'User'}
                                      </span>
                                      
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveUserInfoPopup(isInfoOpen ? null : userKey);
                                        }}
                                        title="Click to view Account Timeline: Account Opened, Last Login, Deactivation Option"
                                        style={{
                                          width: '18px',
                                          height: '18px',
                                          borderRadius: '50%',
                                          border: isInfoOpen ? '1.5px solid #38bdf8' : '1px solid rgba(56, 189, 248, 0.45)',
                                          background: isInfoOpen ? 'rgba(56, 189, 248, 0.35)' : 'rgba(56, 189, 248, 0.12)',
                                          color: '#38bdf8',
                                          fontSize: '0.72rem',
                                          fontWeight: '800',
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          padding: 0,
                                          lineHeight: 1,
                                          boxShadow: isInfoOpen ? '0 0 8px rgba(56, 189, 248, 0.6)' : 'none',
                                          transition: 'all 0.15s ease',
                                          outline: 'none'
                                        }}
                                      >
                                        ⓘ
                                      </button>

                                      {/* 3 DETAILS POPUP: Account Opened, Last Login, Deactivation Option */}
                                      {isInfoOpen && (
                                        <div
                                          onClick={(e) => e.stopPropagation()}
                                          style={{
                                            position: 'absolute',
                                            top: '24px',
                                            left: '0',
                                            zIndex: 50,
                                            width: '320px',
                                            maxWidth: '92vw',
                                            background: '#090f1f',
                                            border: '1px solid rgba(56, 189, 248, 0.45)',
                                            borderRadius: '8px',
                                            padding: '10px 12px',
                                            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.85), 0 0 14px rgba(56, 189, 248, 0.25)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                            fontSize: '0.78rem',
                                            lineHeight: 1.45,
                                            textAlign: 'left'
                                          }}
                                        >
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
                                            <span style={{ fontWeight: '700', color: '#38bdf8', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                              ℹ️ User Account Details
                                            </span>
                                            <button 
                                              type="button"
                                              onClick={() => setActiveUserInfoPopup(null)}
                                              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', padding: '0 4px', lineHeight: 1 }}
                                            >
                                              ✕
                                            </button>
                                          </div>

                                          {/* Detail 1: When Account Opened */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              📅 1. Account Opened
                                            </div>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '600', marginTop: '1px' }}>
                                              {u.created_at ? new Date(u.created_at).toLocaleString() : 'Earlier Registered Account'}
                                            </div>
                                            {u.created_at && (
                                              <div style={{ color: 'var(--accent-primary)', fontSize: '0.72rem' }}>
                                                Account age: {formatRelativeTime(u.created_at)}
                                              </div>
                                            )}
                                          </div>

                                          {/* Detail 2: Last Login + Calculation */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              🕒 2. Last Login
                                            </div>
                                            <div style={{ color: isOffline ? '#94a3b8' : '#4ade80', fontWeight: '600', marginTop: '1px' }}>
                                              {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never logged in'}
                                            </div>
                                            {u.last_login ? (
                                              <div style={{ fontSize: '0.72rem', color: isOffline ? '#94a3b8' : '#22c55e', marginTop: '1px' }}>
                                                <span>{formatRelativeTime(u.last_login)}</span>
                                                <span style={{ marginLeft: '4px', fontWeight: 'bold' }}>
                                                  ({isOffline ? 'Offline · >2 weeks ago' : 'Active · <2 weeks ago'})
                                                </span>
                                              </div>
                                            ) : (
                                              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Offline (No recorded sessions)</div>
                                            )}
                                          </div>

                                          {/* Detail 3: When this option choosed */}
                                          <div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                              ⚠️ 3. Deactivation Option Chosen
                                            </div>
                                            {u.deactivation_requested_at || (u.deactivation_record && u.deactivation_record.requested_at) ? (
                                              <div style={{ marginTop: '1px' }}>
                                                <div style={{ color: '#f87171', fontWeight: '600' }}>
                                                  {new Date(u.deactivation_requested_at || u.deactivation_record.requested_at).toLocaleString()}
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                                  Chosen: {formatRelativeTime(u.deactivation_requested_at || u.deactivation_record.requested_at)}
                                                </div>
                                                {u.deactivation_scheduled_at && (
                                                  <div style={{ fontSize: '0.72rem', color: '#f59e0b', marginTop: '2px', fontWeight: '600' }}>
                                                    Auto-wipe date: {new Date(u.deactivation_scheduled_at).toLocaleString()}
                                                  </div>
                                                )}
                                              </div>
                                            ) : (
                                              <div style={{ color: '#4ade80', fontSize: '0.74rem', marginTop: '1px', fontStyle: 'italic' }}>
                                                Not chosen (Account is in active standing)
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontFamily: 'monospace', marginTop: '2px' }}>
                                      ✉ {u.email}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.72rem', background: u.role === 'admin' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(56, 189, 248, 0.12)', color: u.role === 'admin' ? '#f59e0b' : '#38bdf8', padding: '2px 7px', borderRadius: '8px', fontWeight: 'bold' }}>
                                      {u.role ? u.role.toUpperCase() : 'USER'}
                                    </span>
                                    {isUserPending ? (
                                      <span style={{ fontSize: '0.72rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.35)', padding: '2px 7px', borderRadius: '8px', fontWeight: 'bold' }}>
                                        ⏳ PENDING DEACTIVATION
                                      </span>
                                    ) : isOffline ? (
                                      <span style={{ fontSize: '0.72rem', background: 'rgba(148, 163, 184, 0.12)', color: '#94a3b8', border: '1px solid rgba(148, 163, 184, 0.25)', padding: '2px 7px', borderRadius: '8px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8' }}></span>
                                        OFFLINE
                                      </span>
                                    ) : (
                                      <span style={{ fontSize: '0.72rem', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '2px 7px', borderRadius: '8px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 6px #22c55e' }}></span>
                                        ACTIVE
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', color: 'var(--text-secondary)', flexWrap: 'wrap', gap: '4px' }}>
                                  <span>
                                    Last login: {u.last_login ? (
                                      <>
                                        <span>{new Date(u.last_login).toLocaleString()}</span>
                                        <span style={{ color: isOffline ? '#94a3b8' : 'var(--accent-primary)', marginLeft: '4px', fontWeight: '600' }}>
                                          ({formatRelativeTime(u.last_login)})
                                        </span>
                                      </>
                                    ) : 'Never'}
                                  </span>
                                  {isUserPending && u.deactivation_scheduled_at && (
                                    <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>
                                      ⏳ Auto-deletes on: {new Date(u.deactivation_scheduled_at).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>

                                {/* Direct Admin Action Buttons */}
                                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', paddingTop: '8px', borderTop: '1px dashed rgba(255,255,255,0.1)', flexWrap: 'wrap' }}>
                                  {isUserPending ? (
                                    <>
                                      <button
                                        onClick={() => handleAdminDeactivationAction(null, u.email, 'approve')}
                                        disabled={deactivationActionLoading === u.email}
                                        style={{
                                          flex: 1.5,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                                          border: 'none',
                                          color: '#ffffff',
                                          fontSize: '0.82rem',
                                          fontWeight: '700',
                                          cursor: deactivationActionLoading === u.email ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '6px'
                                        }}
                                      >
                                        <span>⚡</span>
                                        <span>{deactivationActionLoading === u.email ? 'Processing...' : 'Approve & Delete Now'}</span>
                                      </button>

                                      <button
                                        onClick={() => handleAdminDeactivationAction(null, u.email, 'reject')}
                                        disabled={deactivationActionLoading === u.email}
                                        style={{
                                          flex: 1,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'var(--glass-bg)',
                                          border: '1px solid var(--glass-border)',
                                          color: 'var(--text-secondary)',
                                          fontSize: '0.82rem',
                                          fontWeight: '600',
                                          cursor: deactivationActionLoading === u.email ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <span>✕</span>
                                        <span>Restore to Active</span>
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => handleAdminDeactivationAction(null, u.email, 'force_deactivate', { name: u.name })}
                                        disabled={deactivationActionLoading === u.email}
                                        style={{
                                          flex: 1.3,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'rgba(239, 68, 68, 0.15)',
                                          border: '1px solid rgba(239, 68, 68, 0.35)',
                                          color: '#f87171',
                                          fontSize: '0.82rem',
                                          fontWeight: '700',
                                          cursor: deactivationActionLoading === u.email ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '6px'
                                        }}
                                      >
                                        <span>⚠️</span>
                                        <span>Schedule Deactivation (7d)</span>
                                      </button>

                                      <button
                                        onClick={() => handleAdminDeactivationAction(null, u.email, 'approve')}
                                        disabled={deactivationActionLoading === u.email}
                                        style={{
                                          flex: 1,
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                                          border: 'none',
                                          color: '#ffffff',
                                          fontSize: '0.82rem',
                                          fontWeight: '700',
                                          cursor: deactivationActionLoading === u.email ? 'not-allowed' : 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '6px'
                                        }}
                                      >
                                        <span>⚡</span>
                                        <span>Wipe DB Account Now</span>
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    )}

                    </div>
                  )}

                  {/* TAB 3: CRACK / INTRUSION ATTEMPTS */}
                  {adminActiveTab === 'crack_attempts' && (
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                      {/* Search & Actions Bar */}
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '0.45rem', flexShrink: 0 }}>
                        <input
                          type="text"
                          className="styled-input"
                          style={{ flex: 1, padding: '0.42rem 0.75rem', fontSize: '0.84rem', borderRadius: '6px' }}
                          placeholder="Search attempts by email, name or guessed password..."
                          value={crackSearchQuery}
                          onChange={e => setCrackSearchQuery(e.target.value)}
                        />
                        {crackSearchQuery && (
                          <button className="btn btn-clear" style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setCrackSearchQuery('')}>Clear</button>
                        )}
                        <button
                          className="btn btn-clear"
                          style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem', borderColor: '#f59e0b', color: 'var(--warning, #b45309)', background: 'rgba(245,158,11,0.08)', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => fetchAdminCrackAttempts(adminPinInput.trim() || 'Irctc@11')}
                        >
                          🔄 Refresh
                        </button>
                        {adminCrackAttemptsList.length > 0 && (
                          <button
                            className="btn btn-clear"
                            style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444', background: 'rgba(239,68,68,0.08)' }}
                            onClick={() => handleDeleteCrackAttempt(null)}
                            disabled={crackActionLoading}
                          >
                            🗑️ Clear All
                          </button>
                        )}
                      </div>

                      {/* Crack Attempts List */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '0.5rem' }}>
                        {(() => {
                          const filtered = adminCrackAttemptsList.filter(item =>
                            !crackSearchQuery.trim() ||
                            (item.email || '').toLowerCase().includes(crackSearchQuery.toLowerCase()) ||
                            (item.name || '').toLowerCase().includes(crackSearchQuery.toLowerCase()) ||
                            (item.guessed_pin || '').toLowerCase().includes(crackSearchQuery.toLowerCase())
                          );

                          if (filtered.length === 0) {
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '200px', color: 'var(--text-secondary)', gap: '10px' }}>
                                <span style={{ fontSize: '2.5rem' }}>🛡️</span>
                                <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                                  {adminCrackAttemptsList.length === 0 ? 'No unauthorized crack or intrusion attempts recorded.' : 'No attempts match your search query.'}
                                </p>
                              </div>
                            );
                          }

                          return filtered.map((item, idx) => {
                            const isCorrectPinMatch = item.status === 'correct_pin_unauthorized_user';
                            return (
                              <div
                                key={item.id || idx}
                                style={{
                                  background: isCorrectPinMatch ? 'rgba(239, 68, 68, 0.08)' : 'var(--glass-bg)',
                                  border: isCorrectPinMatch ? '1.5px solid rgba(239, 68, 68, 0.45)' : '1px solid rgba(245, 158, 11, 0.25)',
                                  borderRadius: '10px',
                                  padding: '0.85rem 1rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.55rem'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                                  <div>
                                    <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                                      {item.name || 'Visitor'}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-primary)', fontFamily: 'monospace' }}>
                                      ✉ {item.email}
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <span style={{
                                      fontSize: '0.72rem',
                                      padding: '2px 8px',
                                      borderRadius: '8px',
                                      fontWeight: 'bold',
                                      background: isCorrectPinMatch ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.15)',
                                      color: isCorrectPinMatch ? '#ef4444' : 'var(--warning, #b45309)',
                                      border: `1px solid ${isCorrectPinMatch ? '#ef4444' : '#f59e0b'}`
                                    }}>
                                      {isCorrectPinMatch ? '🚨 Guessed Real PIN (Blocked)' : '⚠️ Unauthorized Crack Attempt'}
                                    </span>
                                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                                      🕒 {new Date(item.attempted_at).toLocaleString()} ({formatRelativeTime(item.attempted_at)})
                                    </span>
                                  </div>
                                </div>

                                {/* Guessed Password / PIN Box */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.35)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap', gap: '6px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                                      🔑 Guessed Password / PIN:
                                    </span>
                                    <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '0.92rem', color: '#f87171', background: 'rgba(239,68,68,0.15)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(239,68,68,0.3)', letterSpacing: '1px' }}>
                                      {item.guessed_pin}
                                    </span>
                                  </div>

                                  {item.ip_address && (
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                                      IP: {item.ip_address}
                                    </span>
                                  )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2px' }}>
                                  <button
                                    onClick={() => handleDeleteCrackAttempt(item.id)}
                                    disabled={crackActionLoading}
                                    style={{
                                      padding: '4px 10px',
                                      borderRadius: '6px',
                                      background: 'rgba(239, 68, 68, 0.08)',
                                      border: '1px solid rgba(239, 68, 68, 0.25)',
                                      color: '#f87171',
                                      fontSize: '0.74rem',
                                      fontWeight: '600',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    🗑️ Delete Record
                                  </button>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}
                </div>

                {/* Fixed Bottom Control Bar */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--glass-border)', flexShrink: 0 }}>
                  {adminActiveTab === 'feedbacks' && (
                    <>
                      <button 
                        className="btn btn-clear" 
                        style={{ flex: 1, borderColor: '#ef4444', color: '#dc2626', background: 'rgba(239,68,68,0.05)', fontSize: '0.82rem', padding: '0.5rem' }} 
                        onClick={clearAdminFeedbacks}
                      >
                        🗑️ Clear Database Logs
                      </button>
                      <button 
                        className="btn btn-clear" 
                        style={{ flex: 1, borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)', background: 'rgba(59,130,246,0.05)', fontSize: '0.82rem', padding: '0.5rem' }} 
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(adminFeedbacksList, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `postgresql_feedback_export_${new Date().toISOString().slice(0,10)}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        📥 Export Feedbacks JSON
                      </button>
                    </>
                  )}
                  {adminActiveTab === 'deactivations' && (
                    <button 
                      className="btn btn-clear" 
                      style={{ flex: 1, borderColor: '#ef4444', color: '#dc2626', background: 'rgba(239,68,68,0.05)', fontSize: '0.82rem', padding: '0.5rem' }} 
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(adminDeactivationsList, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `postgresql_deactivations_export_${new Date().toISOString().slice(0,10)}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      📥 Export Deactivations JSON
                    </button>
                  )}
                  {adminActiveTab === 'crack_attempts' && (
                    <button 
                      className="btn btn-clear" 
                      style={{ flex: 1, borderColor: '#f59e0b', color: 'var(--warning, #b45309)', background: 'rgba(245,158,11,0.05)', fontSize: '0.82rem', padding: '0.5rem' }} 
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(adminCrackAttemptsList, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `developer_crack_attempts_${new Date().toISOString().slice(0,10)}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      📥 Export Crack Attempts JSON
                    </button>
                  )}
                  <button 
                    className="btn btn-start" 
                    style={{ width: '110px', padding: '0.5rem', fontSize: '0.85rem' }} 
                    onClick={() => setIsAdminFeedbackOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Footer with Feedback options - Only on Home Page to prevent 100vh studio scroll pollution */}
      {!appMode && (
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%', padding: '1.5rem 2rem 2.5rem 2rem', borderTop: '1px solid var(--glass-border)', background: 'var(--bg-primary)', marginTop: '3.5rem', position: 'relative', zIndex: 10 }}>
          <div style={{ width: '100%', maxWidth: '1100px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem', flexWrap: 'wrap', gap: '1rem' }}>
            <span 
              style={{ cursor: 'default', userSelect: 'none' }}
              title="AlgoFlow Studio"
              onDoubleClick={() => setIsAdminFeedbackOpen(prev => !prev)}
            >
              © {new Date().getFullYear()} Algorithm Visualizer Studio. All rights reserved.
            </span>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button 
                className="btn btn-clear" 
                style={{ padding: '0.55rem 1.3rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '30px', cursor: 'pointer', transition: 'all 0.25s' }}
                onClick={() => { 
                  setIsFeedbackOpen(true); 
                  setIsFeedbackSubmitted(false); 
                  setRating(0); 
                  setFeedbackText(''); 
                  setFeedbackEmail(activeUser?.email || ''); 
                  setFeedbackName(activeUser?.name || ''); 
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03) translateY(-1px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1) translateY(0)'}
              >
                💬 Feel any error or problem? Give Feedback
              </button>
              {(activeUser?.role === 'admin' || new URLSearchParams(window.location.search).get('dev') === 'true' || new URLSearchParams(window.location.search).get('admin') === 'true') && (
                <button 
                  className="btn btn-clear" 
                  style={{ padding: '0.55rem 1.3rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '30px', cursor: 'pointer', color: 'var(--accent-primary)', transition: 'all 0.25s' }}
                  onClick={() => { setIsAdminFeedbackOpen(true); }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03) translateY(-1px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1) translateY(0)'}
                  title="Open Developer & Deactivations Console (Protected with PIN: Irctc@11)"
                >
                  🛠️ Developer Console
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <CodeRunnerModal
        isOpen={isRunnerOpen}
        onClose={() => setIsRunnerOpen(false)}
        code={runnerCode}
        language={runnerLang}
      />
      <TopicInfoModal
        topicKey={treeType}
        isOpen={showTopicInfo}
        onClose={() => setShowTopicInfo(false)}
      />
      <ChatBot
        customCode={activeCodeForChat || customCode}
        codeLang={activeLangForChat || codeLang}
        isChatOpen={isChatOpen}
        setIsChatOpen={setIsChatOpen}
        chatMessages={chatMessages}
        setChatMessages={setChatMessages}
        apiKey={globalApiKey}
        model={globalModel}
        setApiKey={setGlobalApiKey}
        setModel={setGlobalModel}
        activeUser={activeUser}
        currentTheme={currentTheme}
        themeMode={THEMES[currentTheme]?.type || 'dark'}
        currentContext={{
          appMode,
          treeType: appMode === 'MAIN_VIS' ? treeType : null,
          globalDsType: appMode === 'GENERAL_DSA_VIS' ? globalDsType : null,
          globalDsVariety: appMode === 'GENERAL_DSA_VIS' ? globalDsVariety : null,
          globalSort: appMode === 'SORT_SEARCH_VIS' ? globalSort : null,
          globalSearch: appMode === 'SORT_SEARCH_VIS' ? globalSearch : null,
          globalSortSearchTab: appMode === 'SORT_SEARCH_VIS' ? globalSortSearchTab : null,
          codeLang: activeLangForChat || codeLang
        }}
      />
      <GoogleConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onUserConnected={(user) => setActiveUser(user)}
        currentTheme={currentTheme}
        onSelectTheme={(th) => setCurrentTheme(th)}
      />
      {/* Global Toast Notifications */}
      <div className="toast-container">
        {toasts.map(t => (
          <div 
            key={t.id} 
            className={`toast-item toast-${t.type}`}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}</span>
              <span>{t.message}</span>
            </div>
            <button 
              onClick={() => removeToast(t.id)} 
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px', lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
