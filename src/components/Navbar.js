import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/home',         icon: '🏠', label: 'Accueil' },
  { to: '/pronunciation',icon: '🗣️', label: 'Pronon.' },
  { to: '/pomodoro',     icon: '⏱️', label: 'Timer'   },
  { to: '/checklist',    icon: '✅', label: 'Tâches'  },
  { to: '/parents',      icon: '📊', label: 'Parents' },
  { to: '/accounts',     icon: '👤', label: 'Comptes' },
];

export default function Navbar() {
  const location = useLocation();

  // Hide navbar on calm and dictee screens (immersive)
  const hidden = ['/calm', '/dictee'].includes(location.pathname);
  if (hidden) return null;

  return (
    <nav style={styles.nav}>
      {NAV_ITEMS.map(item => {
        const active = location.pathname.startsWith(item.to);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            style={{ textDecoration: 'none', flex: 1 }}
          >
            <div style={{ ...styles.item, ...(active ? styles.itemActive : {}) }}>
              <span style={styles.icon}>{item.icon}</span>
              <span style={{ ...styles.label, ...(active ? styles.labelActive : {}) }}>
                {item.label}
              </span>
              {active && <div style={styles.dot} />}
            </div>
          </NavLink>
        );
      })}
    </nav>
  );
}

const styles = {
  nav: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100%',
    maxWidth: 480,
    display: 'flex',
    background: '#fff',
    borderTop: '1px solid #e0e0e0',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
    zIndex: 1000,
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 0 6px',
    gap: 2,
    position: 'relative',
    cursor: 'pointer',
    borderRadius: 12,
    margin: '4px 2px',
    transition: 'all 0.2s',
  },
  itemActive: {
    background: '#e8f5e9',
  },
  icon: {
    fontSize: '1.5rem',
    lineHeight: 1,
  },
  label: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: '#9e9e9e',
    letterSpacing: '0.03em',
  },
  labelActive: {
    color: '#388e3c',
  },
  dot: {
    position: 'absolute',
    top: 6,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: '#4caf50',
  },
};
