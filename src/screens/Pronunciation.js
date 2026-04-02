import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DicteeTab  from './DicteeTab';
import PhrasesTab from './PhrasesTab';
import SongsTab   from './SongsTab';

const TABS = [
  { id: 'dictee',   label: 'Dictées',   emoji: '📝' },
  { id: 'phrases',  label: 'Phrases',   emoji: '💬' },
  { id: 'chansons', label: 'Chansons',  emoji: '🎵' },
];

export default function Pronunciation() {
  const [activeTab, setActiveTab] = useState('dictee');
  const navigate = useNavigate();

  return (
    <div style={styles.screen}>
      {/* Header */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate('/home')}>←</button>
        <div>
          <h1 style={styles.headerTitle}>🗣️ Prononciation</h1>
          <div style={styles.headerSub}>3 modes d'entraînement</div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={styles.tabBar}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            style={{ ...styles.tabItem, ...(activeTab === tab.id ? styles.tabActive : {}) }}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflow: 'hidden auto' }}>
        {activeTab === 'dictee'   && <DicteeTab />}
        {activeTab === 'phrases'  && <PhrasesTab />}
        {activeTab === 'chansons' && <SongsTab />}
      </div>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: '#e3f2fd',
    display: 'flex',
    flexDirection: 'column',
    paddingBottom: 80,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '48px 16px 16px',
    background: 'linear-gradient(135deg, #2196f3, #7e57c2)',
    color: '#fff',
  },
  backBtn: {
    background: 'rgba(255,255,255,0.25)',
    border: 'none',
    borderRadius: '50%',
    width: 40, height: 40,
    fontSize: '1.3rem',
    cursor: 'pointer',
    color: '#fff',
    flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: '1.4rem', fontWeight: 900, margin: 0 },
  headerSub:   { fontSize: '0.8rem', opacity: 0.85 },
  tabBar: {
    display: 'flex',
    background: '#fff',
    borderBottom: '2px solid #e3f2fd',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  tabItem: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    padding: '10px 4px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#9e9e9e',
    position: 'relative',
  },
  tabActive: {
    color: '#2196f3',
    borderBottom: '3px solid #2196f3',
  },
};

// ─── Sub-tab: Dictées ─────────────────────────────────────────────
// ─── Sub-tab: Phrases ─────────────────────────────────────────────
// ─── Sub-tab: Chansons ───────────────────────────────────────────
// These are defined in their own files below for clarity.
