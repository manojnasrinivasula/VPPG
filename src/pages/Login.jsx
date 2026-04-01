import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Mail, Lock, AlertCircle, Loader2, Activity, Shield, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: 'var(--bg-primary)'
    }}>
      {/* Left Panel - Branding */}
      <div style={{
        flex: '1',
        display: 'none',
        backgroundColor: 'var(--color-primary)',
        padding: '48px',
        position: 'relative',
        overflow: 'hidden'
      }} className="lg-show">
        <style>{`
          @media (min-width: 1024px) {
            .lg-show { display: flex !important; flex-direction: column; justify-content: space-between; }
          }
        `}</style>

        {/* Background Pattern */}
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1
        }}>
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{
              width: '48px',
              height: '48px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Heart style={{ width: '28px', height: '28px', color: 'white' }} />
            </div>
            <span style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
              vPPG Pulse
            </span>
          </Link>
        </div>

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <h1 style={{
            fontSize: '42px',
            fontWeight: '700',
            color: 'white',
            lineHeight: '1.2',
            marginBottom: '24px'
          }}>
            Monitor Your Heart,<br />
            Track Your Health
          </h1>
          <p style={{
            fontSize: '18px',
            color: 'rgba(255, 255, 255, 0.8)',
            lineHeight: '1.6',
            maxWidth: '400px'
          }}>
            Advanced video-based pulse detection powered by photoplethysmography technology.
          </p>

          {/* Features */}
          <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[
              { icon: Activity, text: 'Real-time BPM monitoring' },
              { icon: Shield, text: 'Secure health data storage' },
              { icon: Zap, text: 'Instant pulse analysis' }
            ].map((feature, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <feature.icon style={{ width: '22px', height: '22px', color: 'white' }} />
                </div>
                <span style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.9)', fontWeight: '500' }}>
                  {feature.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative Pulse Line */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <svg viewBox="0 0 400 60" style={{ width: '100%', maxWidth: '400px', opacity: 0.4 }}>
            <path
              d="M0,30 L50,30 L60,30 L70,10 L80,50 L90,20 L100,40 L110,30 L150,30 L160,30 L170,5 L180,55 L190,15 L200,45 L210,30 L250,30 L260,30 L270,8 L280,52 L290,18 L300,42 L310,30 L400,30"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px'
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Mobile Logo */}
          <div className="mobile-logo" style={{ textAlign: 'center', marginBottom: '32px' }}>
            <style>{`
              @media (min-width: 1024px) {
                .mobile-logo { display: none !important; }
              }
            `}</style>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
              <div style={{
                width: '48px',
                height: '48px',
                backgroundColor: 'var(--color-primary)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Heart style={{ width: '28px', height: '28px', color: 'white' }} />
              </div>
              <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>
                vPPG Pulse
              </span>
            </Link>
          </div>

          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              marginBottom: '8px'
            }}>
              Welcome back
            </h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              Sign in to continue monitoring your heart rate
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 16px',
              backgroundColor: 'var(--color-error-bg)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '24px',
              border: '1px solid rgba(239, 68, 68, 0.2)'
            }}>
              <AlertCircle style={{ width: '20px', height: '20px', color: 'var(--color-error)', flexShrink: 0 }} />
              <p style={{ fontSize: '14px', color: 'var(--color-error)', margin: 0 }}>
                {error}
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="email"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: 'var(--text-primary)',
                  marginBottom: '8px'
                }}
              >
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '20px',
                    height: '20px',
                    color: 'var(--text-muted)'
                  }}
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 46px',
                    fontSize: '15px',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                    transition: 'all 0.15s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--color-primary)';
                    e.target.style.boxShadow = '0 0 0 3px var(--color-primary-bg)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-color)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label
                htmlFor="password"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: 'var(--text-primary)',
                  marginBottom: '8px'
                }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '20px',
                    height: '20px',
                    color: 'var(--text-muted)'
                  }}
                />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 46px',
                    fontSize: '15px',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                    transition: 'all 0.15s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--color-primary)';
                    e.target.style.boxShadow = '0 0 0 3px var(--color-primary-bg)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-color)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px 24px',
                fontSize: '15px',
                fontWeight: '600',
                color: 'white',
                backgroundColor: loading ? 'var(--color-primary-light)' : 'var(--color-primary)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = 'var(--color-primary-dark)')}
              onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = 'var(--color-primary)')}
            >
              {loading ? (
                <>
                  <Loader2 style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite' }} />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            margin: '28px 0'
          }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>
              New to vPPG Pulse?
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          </div>

          {/* Register Link */}
          <Link
            to="/register"
            style={{
              display: 'block',
              width: '100%',
              padding: '14px 24px',
              fontSize: '15px',
              fontWeight: '600',
              color: 'var(--color-primary)',
              backgroundColor: 'var(--color-primary-bg)',
              border: '1px solid var(--color-primary)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              textDecoration: 'none',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'var(--color-primary)';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'var(--color-primary-bg)';
              e.target.style.color = 'var(--color-primary)';
            }}
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
