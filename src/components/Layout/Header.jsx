import { Sun, Moon, Bell, Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Header({ title, subtitle }) {
  const { isDark, toggle } = useTheme();

  return (
    <header style={{
      height: '72px',
      backgroundColor: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      {/* Left - Title */}
      <div>
        <h1 style={{
          fontSize: '20px',
          fontWeight: '700',
          color: 'var(--text-primary)',
          marginBottom: '2px'
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{
            fontSize: '13px',
            color: 'var(--text-secondary)'
          }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Right - Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Search */}
        <button
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-secondary)',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--border-color)'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--bg-secondary)'}
        >
          <Search style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
        </button>

        {/* Notifications */}
        <button
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-secondary)',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            position: 'relative',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--border-color)'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--bg-secondary)'}
        >
          <Bell style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
          <span style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            width: '8px',
            height: '8px',
            backgroundColor: 'var(--color-primary)',
            borderRadius: '50%',
            border: '2px solid var(--bg-surface)'
          }} />
        </button>

        {/* Divider */}
        <div style={{
          width: '1px',
          height: '24px',
          backgroundColor: 'var(--border-color)',
          margin: '0 8px'
        }} />

        {/* Theme Toggle */}
        <button
          onClick={toggle}
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDark ? 'rgba(124, 58, 237, 0.15)' : 'var(--bg-secondary)',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            if (!isDark) e.target.style.backgroundColor = 'var(--border-color)';
          }}
          onMouseLeave={(e) => {
            if (!isDark) e.target.style.backgroundColor = 'var(--bg-secondary)';
          }}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun style={{ width: '18px', height: '18px', color: 'var(--color-primary)' }} />
          ) : (
            <Moon style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
          )}
        </button>
      </div>
    </header>
  );
}
