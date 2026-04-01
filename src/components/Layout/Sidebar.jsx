import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Heart, Activity, BarChart3, History, LogOut, User, Settings, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { pulseAPI } from '../../utils/api';

const navItems = [
  { to: '/dashboard', icon: Activity, label: 'Dashboard', description: 'Live monitoring' },
  { to: '/dashboard/analytics', icon: BarChart3, label: 'Analytics', description: 'View trends' },
  { to: '/dashboard/history', icon: History, label: 'History', description: 'Past readings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [todayStats, setTodayStats] = useState(null);

  // Fetch today's analytics
  useEffect(() => {
    const fetchTodayStats = async () => {
      try {
        const response = await pulseAPI.getAnalytics(1); // Get stats for today (1 day)
        setTodayStats(response.data.stats);
      } catch (error) {
        console.error('Failed to fetch today stats:', error);
      }
    };

    fetchTodayStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchTodayStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside style={{
      width: '280px',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      {/* Logo Section */}
      <div style={{
        padding: '24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            backgroundColor: 'var(--color-primary)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <Heart style={{ width: '26px', height: '26px', color: 'white' }} />
            {/* Pulse indicator */}
            <div style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              width: '12px',
              height: '12px',
              backgroundColor: '#10B981',
              borderRadius: '50%',
              border: '2px solid var(--bg-sidebar)'
            }} />
          </div>
          <div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: 'var(--text-sidebar)',
              marginBottom: '2px'
            }}>
              vPPG Pulse
            </h1>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-sidebar-muted)',
              fontWeight: '500'
            }}>
              Heart Rate Monitor
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        <p style={{
          fontSize: '11px',
          fontWeight: '600',
          color: 'var(--text-sidebar-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          padding: '8px 12px',
          marginBottom: '4px'
        }}>
          Menu
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {navItems.map(({ to, icon: Icon, label, description }) => (
            <li key={to} style={{ marginBottom: '4px' }}>
              <NavLink
                to={to}
                end={to === '/dashboard'}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                  cursor: 'pointer'
                })}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.backgroundColor = 'var(--bg-sidebar-hover)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.classList.contains('active')) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {({ isActive }) => (
                  <>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)'
                    }}>
                      <Icon style={{
                        width: '20px',
                        height: '20px',
                        color: isActive ? 'white' : 'var(--text-sidebar-muted)'
                      }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <span style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: isActive ? 'white' : 'var(--text-sidebar)'
                      }}>
                        {label}
                      </span>
                      <span style={{
                        display: 'block',
                        fontSize: '12px',
                        color: isActive ? 'rgba(255, 255, 255, 0.7)' : 'var(--text-sidebar-muted)'
                      }}>
                        {description}
                      </span>
                    </div>
                    {isActive && (
                      <ChevronRight style={{
                        width: '18px',
                        height: '18px',
                        color: 'white'
                      }} />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Quick Stats */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          backgroundColor: 'rgba(124, 58, 237, 0.15)',
          borderRadius: '12px',
          border: '1px solid rgba(124, 58, 237, 0.2)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-sidebar-muted)' }}>
              Today's Readings
            </span>
            <span style={{
              fontSize: '11px',
              color: '#10B981',
              fontWeight: '600',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              padding: '2px 8px',
              borderRadius: '999px'
            }}>
              Active
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '32px', fontWeight: '700', color: 'white' }}>
              {todayStats?.avg_bpm ? Math.round(todayStats.avg_bpm) : '--'}
            </span>
            <span style={{ fontSize: '14px', color: 'var(--text-sidebar-muted)' }}>
              BPM avg
            </span>
          </div>
          {todayStats?.total_readings > 0 && (
            <div style={{
              marginTop: '8px',
              fontSize: '11px',
              color: 'var(--text-sidebar-muted)'
            }}>
              {todayStats.total_readings} reading{todayStats.total_readings !== 1 ? 's' : ''} today
            </div>
          )}
        </div>
      </nav>

      {/* User Section */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        {/* User Profile */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          backgroundColor: 'var(--bg-sidebar-hover)',
          borderRadius: '12px',
          marginBottom: '8px'
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            backgroundColor: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <User style={{ width: '22px', height: '22px', color: 'white' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--text-sidebar)',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {user?.name || 'User'}
            </p>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-sidebar-muted)',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {user?.email}
            </p>
          </div>
          <button
            style={{
              padding: '8px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            <Settings style={{ width: '18px', height: '18px', color: 'var(--text-sidebar-muted)' }} />
          </button>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px',
            backgroundColor: 'transparent',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '10px',
            color: '#EF4444',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            e.target.style.borderColor = '#EF4444';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.borderColor = 'rgba(239, 68, 68, 0.3)';
          }}
        >
          <LogOut style={{ width: '18px', height: '18px' }} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
