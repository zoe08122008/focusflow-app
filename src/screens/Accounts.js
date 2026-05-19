import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

function formatDate(isoDate) {
  if (!isoDate) return '-';
  try {
    return new Date(isoDate).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
}

export default function Accounts() {
  const navigate = useNavigate();
  const { accounts, activeAccountId, switchAccount, createAccount, deleteAccount, state } = useApp();
  const [newName, setNewName] = useState('');

  const sortedAccounts = useMemo(
    () =>
      [...accounts].sort((a, b) => {
        const ad = a.lastUsedAt || a.createdAt || '';
        const bd = b.lastUsedAt || b.createdAt || '';
        return bd.localeCompare(ad);
      }),
    [accounts]
  );

  const handleCreate = () => {
    const account = createAccount(newName);
    setNewName('');
    if (account) navigate('/home');
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <h1 style={styles.title}>Gestion des comptes</h1>
        <p style={styles.subtitle}>Chaque profil garde ses propres donnees et sa progression.</p>
      </div>

      <div style={styles.createBox}>
        <input
          style={styles.input}
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nom du compte (ex: Emma, Leo...)"
          maxLength={30}
        />
        <button style={styles.createBtn} onClick={handleCreate}>Creer un compte</button>
      </div>

      <div style={styles.list}>
        {sortedAccounts.length === 0 && (
          <div style={styles.emptyCard}>Aucun compte pour le moment. Cree le premier profil ci-dessus.</div>
        )}

        {sortedAccounts.map((account) => {
          const active = account.id === activeAccountId;
          return (
            <div key={account.id} style={{ ...styles.card, ...(active ? styles.cardActive : {}) }}>
              <div style={styles.cardTop}>
                <div>
                  <div style={styles.name}>{account.name}</div>
                  <div style={styles.meta}>
                    Derniere utilisation: {formatDate(account.lastUsedAt)}
                  </div>
                </div>
                {active && <span style={styles.badge}>Actif</span>}
              </div>

              <div style={styles.actions}>
                {!active && (
                  <button style={styles.secondaryBtn} onClick={() => switchAccount(account.id)}>
                    Utiliser ce compte
                  </button>
                )}
                <button
                  style={styles.dangerBtn}
                  onClick={() => {
                    const ok = window.confirm(`Supprimer le compte "${account.name}" ?`);
                    if (ok) deleteAccount(account.id);
                  }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeAccountId && state.onboardingComplete && (
        <button style={styles.homeBtn} onClick={() => navigate('/home')}>
          Retour a l'accueil
        </button>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh',
    background: '#f7fbff',
    padding: '20px 16px 96px',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    margin: 0,
    fontSize: '1.6rem',
    fontWeight: 900,
    color: '#1a2a36',
  },
  subtitle: {
    margin: '8px 0 0',
    color: '#546e7a',
    fontSize: '0.95rem',
  },
  createBox: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    border: '2px solid #cfd8dc',
    borderRadius: 12,
    padding: '12px 14px',
    fontSize: '0.95rem',
    outline: 'none',
  },
  createBtn: {
    border: 'none',
    borderRadius: 12,
    background: '#2e7d32',
    color: '#fff',
    fontWeight: 700,
    padding: '0 14px',
    cursor: 'pointer',
  },
  list: {
    display: 'grid',
    gap: 10,
  },
  emptyCard: {
    background: '#fff',
    borderRadius: 14,
    padding: 14,
    color: '#607d8b',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  card: {
    background: '#fff',
    borderRadius: 14,
    padding: 14,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: '2px solid transparent',
  },
  cardActive: {
    border: '2px solid #4caf50',
    background: '#f3fff5',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 10,
  },
  name: {
    fontWeight: 800,
    fontSize: '1rem',
  },
  meta: {
    fontSize: '0.78rem',
    color: '#78909c',
    marginTop: 4,
  },
  badge: {
    background: '#4caf50',
    color: '#fff',
    fontSize: '0.72rem',
    fontWeight: 800,
    borderRadius: 999,
    height: 'fit-content',
    padding: '4px 10px',
  },
  actions: {
    marginTop: 12,
    display: 'flex',
    gap: 8,
  },
  secondaryBtn: {
    border: 'none',
    borderRadius: 10,
    background: '#1976d2',
    color: '#fff',
    fontWeight: 700,
    padding: '9px 12px',
    cursor: 'pointer',
  },
  dangerBtn: {
    border: 'none',
    borderRadius: 10,
    background: '#ef5350',
    color: '#fff',
    fontWeight: 700,
    padding: '9px 12px',
    cursor: 'pointer',
  },
  homeBtn: {
    width: '100%',
    marginTop: 16,
    border: 'none',
    borderRadius: 12,
    background: '#263238',
    color: '#fff',
    fontWeight: 800,
    padding: '12px 14px',
    cursor: 'pointer',
  },
};
