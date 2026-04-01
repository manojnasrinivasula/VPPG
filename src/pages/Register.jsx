import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Mail, Lock, User, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// InputField component moved outside to prevent re-creation on every render
const InputField = ({ id, type, value, onChange, placeholder, icon: Icon, label, autoComplete }) => (
  <div style={{ marginBottom: '18px' }}>
    <label
      htmlFor={id}
      style={{
        display: 'block',
        fontSize: '14px',
        fontWeight: '500',
        color: 'var(--text-primary)',
        marginBottom: '8px'
      }}
    >
      {label}
    </label>
    <div style={{ position: 'relative' }}>
      <Icon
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
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        autoComplete={autoComplete}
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
);

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordRequirements = [
    { met: password.length >= 6, text: 'At least 6 characters' },
    { met: password === confirmPassword && password.length > 0, text: 'Passwords match' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(email, password, name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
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
      {/* Left Panel - Form */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Mobile Logo */}
          <div className="mobile-logo" style={{ textAlign: 'center', marginBottom: '28px' }}>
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
          <div style={{ marginBottom: '28px' }}>
            <h2 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              marginBottom: '8px'
            }}>
              Create your account
            </h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              Start monitoring your heart rate in minutes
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
              marginBottom: '20px',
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
            <InputField
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              icon={User}
              label="Full Name"
              autoComplete="name"
            />

            <InputField
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              icon={Mail}
              label="Email Address"
              autoComplete="email"
            />

            <InputField
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              icon={Lock}
              label="Password"
              autoComplete="new-password"
            />

            <InputField
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              icon={Lock}
              label="Confirm Password"
              autoComplete="new-password"
            />

            {/* Password Requirements */}
            {password.length > 0 && (
              <div style={{
                display: 'flex',
                gap: '16px',
                marginBottom: '20px',
                padding: '12px 14px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)'
              }}>
                {passwordRequirements.map((req, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 style={{
                      width: '16px',
                      height: '16px',
                      color: req.met ? 'var(--color-success)' : 'var(--text-muted)'
                    }} />
                    <span style={{
                      fontSize: '13px',
                      color: req.met ? 'var(--color-success)' : 'var(--text-muted)',
                      fontWeight: req.met ? '500' : '400'
                    }}>
                      {req.text}
                    </span>
                  </div>
                ))}
              </div>
            )}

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
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Terms */}
          <p style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            textAlign: 'center',
            marginTop: '20px',
            lineHeight: '1.6'
          }}>
            By creating an account, you agree to our{' '}
            <span style={{ color: 'var(--color-primary)', cursor: 'pointer' }}>Terms of Service</span>
            {' '}and{' '}
            <span style={{ color: 'var(--color-primary)', cursor: 'pointer' }}>Privacy Policy</span>
          </p>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            margin: '24px 0'
          }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>
              Already have an account?
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          </div>

          {/* Login Link */}
          <Link
            to="/login"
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
            Sign in instead
          </Link>
        </div>
      </div>

      {/* Right Panel - Branding */}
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
              <pattern id="circles" width="60" height="60" patternUnits="userSpaceOnUse">
                <circle cx="30" cy="30" r="20" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#circles)" />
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
            Your Health,<br />
            Your Control
          </h1>
          <p style={{
            fontSize: '18px',
            color: 'rgba(255, 255, 255, 0.8)',
            lineHeight: '1.6',
            maxWidth: '400px',
            marginBottom: '40px'
          }}>
            Join thousands of users who trust vPPG Pulse for accurate, contactless heart rate monitoring.
          </p>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px'
          }}>
            {[
              { value: '10K+', label: 'Active Users' },
              { value: '98%', label: 'Accuracy Rate' },
              { value: '24/7', label: 'Monitoring' }
            ].map((stat, idx) => (
              <div key={idx} style={{
                padding: '20px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '28px',
                  fontWeight: '700',
                  color: 'white',
                  marginBottom: '4px'
                }}>
                  {stat.value}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontWeight: '500'
                }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Animated Heart */}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'pulse-ring 2s ease-in-out infinite'
          }}>
            <Heart style={{ width: '40px', height: '40px', color: 'white' }} fill="white" />
          </div>
        </div>
      </div>
    </div>
  );
}
