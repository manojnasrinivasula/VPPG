import { Link } from 'react-router-dom';
import { Heart, Activity, BarChart3, History, Camera, Shield, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Heart style={{ width: '20px', height: '20px', color: 'white', fill: 'white' }} />
            </div>
            <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>
              PulseMon
            </span>
          </div>
          <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link to="/login" className="btn btn-ghost">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ paddingTop: '140px', paddingBottom: '80px', padding: '140px 24px 80px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '80px', alignItems: 'center' }}>
            {/* Left content */}
            <div style={{ flex: 1 }}>
              <span className="badge badge-primary" style={{ marginBottom: '20px' }}>
                <Activity style={{ width: '14px', height: '14px' }} />
                Contactless Detection
              </span>

              <h1
                style={{
                  fontSize: '48px',
                  fontWeight: '700',
                  lineHeight: '1.1',
                  marginBottom: '20px',
                  color: 'var(--text-primary)',
                }}
              >
                Pulse Detection Using
                <br />
                <span style={{ color: 'var(--color-primary)' }}>Video Photoplethysmography</span>
              </h1>

              <p
                style={{
                  fontSize: '17px',
                  lineHeight: '1.7',
                  color: 'var(--text-secondary)',
                  marginBottom: '32px',
                  maxWidth: '480px',
                }}
              >
                Advanced vPPG technology detects your heart rate through subtle skin color
                changes using just your webcam. No sensors or equipment needed.
              </p>

              <div style={{ display: 'flex', gap: '12px', marginBottom: '40px' }}>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Start Monitoring
                  <ArrowRight style={{ width: '16px', height: '16px' }} />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </div>

              <div style={{ display: 'flex', gap: '32px' }}>
                {[
                  { value: '99%', label: 'Accuracy' },
                  { value: '<2s', label: 'Detection' },
                  { value: 'Free', label: 'Forever' },
                ].map((stat, i) => (
                  <div key={i}>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>{stat.value}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - BPM Card */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div
                className="card"
                style={{
                  padding: '40px',
                  textAlign: 'center',
                  width: '320px',
                }}
              >
                <div
                  style={{
                    width: '100px',
                    height: '100px',
                    margin: '0 auto 20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-heart-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Heart
                    className="animate-heartbeat"
                    style={{
                      width: '48px',
                      height: '48px',
                      color: 'var(--color-heart)',
                      fill: 'var(--color-heart)',
                    }}
                  />
                </div>
                <div style={{ fontSize: '56px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  72
                </div>
                <div style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '20px' }}>BPM</div>
                <span className="badge badge-success">
                  <CheckCircle2 style={{ width: '14px', height: '14px' }} />
                  Normal Heart Rate
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 24px', backgroundColor: 'var(--bg-surface)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px' }}>
              Powerful Features
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
              Everything you need for professional heart rate monitoring
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            {[
              { icon: Heart, title: 'Live BPM', desc: 'Real-time heart rate with confidence indicators', color: 'var(--color-heart)', bg: 'var(--color-heart-bg)' },
              { icon: BarChart3, title: 'Analytics', desc: 'Visualize trends and patterns over time', color: 'var(--color-primary)', bg: 'var(--color-primary-bg)' },
              { icon: History, title: 'History', desc: 'Complete reading history with CSV export', color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
              { icon: Shield, title: 'Secure', desc: 'Your health data stays private and safe', color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
            ].map((f, i) => (
              <div key={i} className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: f.bg }}>
                  <f.icon style={{ width: '22px', height: '22px', color: f.color }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>{f.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px' }}>
              How It Works
            </h2>
            <p style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
              Three simple steps to monitor your heart rate
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
            {[
              { step: '1', icon: Camera, title: 'Face Detection', desc: 'AI detects and tracks your face in real-time using your webcam' },
              { step: '2', icon: Activity, title: 'vPPG Analysis', desc: 'CHROM algorithm extracts pulse signals from skin color variations' },
              { step: '3', icon: Heart, title: 'BPM Calculation', desc: 'FFT analysis converts pulse signals to accurate BPM readings' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    margin: '0 auto 20px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <item.icon style={{ width: '28px', height: '28px', color: 'white' }} />
                </div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-primary)', marginBottom: '8px' }}>
                  STEP {item.step}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '80px 24px', backgroundColor: 'var(--color-primary)' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
            Start Monitoring Your Pulse Today
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.8)', marginBottom: '32px' }}>
            No special equipment needed. Just your webcam and a few seconds.
          </p>
          <Link
            to="/register"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              fontSize: '15px',
              fontWeight: '600',
              backgroundColor: 'white',
              color: 'var(--color-primary)',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
            }}
          >
            Create Free Account
            <ArrowRight style={{ width: '16px', height: '16px' }} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 24px', backgroundColor: 'var(--bg-sidebar)' }}>
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-sidebar)' }}>
            <Heart style={{ width: '20px', height: '20px', color: 'var(--color-heart)' }} />
            <span style={{ fontWeight: '600' }}>PulseMon</span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-sidebar-muted)' }}>
            Design and implementation of pulse detection using video photoplethysmography
          </p>
        </div>
      </footer>
    </div>
  );
}
