import { Heart, Activity, TrendingUp, Waves } from 'lucide-react';

export default function BPMDisplay({ bpm, confidence, status, warmupProgress }) {
  const getQuality = () => {
    if (confidence >= 0.55) return { label: 'HIGH', color: 'var(--color-success)', bg: 'var(--color-success-bg)' };
    if (confidence >= 0.30) return { label: 'MEDIUM', color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' };
    return { label: 'LOW', color: 'var(--color-error)', bg: 'var(--color-error-bg)' };
  };

  const getStatusInfo = () => {
    switch (status) {
      case 'idle':
        return { label: 'Ready to Start', color: 'var(--text-secondary)', bg: 'var(--bg-secondary)' };
      case 'connecting':
        return { label: 'Connecting...', color: 'var(--color-primary)', bg: 'var(--color-primary-bg)' };
      case 'warmup':
        return { label: `Warming Up ${warmupProgress}%`, color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' };
      case 'active':
        return { label: 'Live Monitoring', color: 'var(--color-success)', bg: 'var(--color-success-bg)' };
      case 'error':
        return { label: 'Error', color: 'var(--color-error)', bg: 'var(--color-error-bg)' };
      default:
        return { label: 'Ready', color: 'var(--text-secondary)', bg: 'var(--bg-secondary)' };
    }
  };

  const quality = getQuality();
  const statusInfo = getStatusInfo();

  return (
    <div style={{
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-xl)',
      overflow: 'hidden'
    }}>
      {/* Main BPM Section */}
      <div style={{
        padding: '32px 24px',
        textAlign: 'center',
        position: 'relative'
      }}>
        {/* Animated Heart Container */}
        <div style={{
          width: '100px',
          height: '100px',
          margin: '0 auto 24px',
          position: 'relative'
        }}>
          {/* Outer Pulse Ring */}
          {status === 'active' && (
            <>
              <div style={{
                position: 'absolute',
                inset: '-10px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-heart-bg)',
                animation: 'pulse-ring 2s ease-in-out infinite'
              }} />
              <div style={{
                position: 'absolute',
                inset: '-5px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-heart-bg)',
                animation: 'pulse-ring 2s ease-in-out infinite 0.3s'
              }} />
            </>
          )}

          {/* Heart Icon Container */}
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-heart-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 1
          }}>
            <Heart
              style={{
                width: '50px',
                height: '50px',
                color: 'var(--color-heart)',
                animation: status === 'active' ? 'heartbeat 1s ease-in-out infinite' : 'none'
              }}
              fill={status === 'active' ? 'var(--color-heart)' : 'none'}
            />
          </div>
        </div>

        {/* Status Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 14px',
          backgroundColor: statusInfo.bg,
          borderRadius: 'var(--radius-full)',
          marginBottom: '20px'
        }}>
          {status === 'active' && (
            <span style={{
              width: '8px',
              height: '8px',
              backgroundColor: statusInfo.color,
              borderRadius: '50%',
              animation: 'pulse-ring 1.5s ease-in-out infinite'
            }} />
          )}
          <span style={{
            fontSize: '13px',
            fontWeight: '600',
            color: statusInfo.color
          }}>
            {statusInfo.label}
          </span>
        </div>

        {/* BPM Value */}
        <div style={{ marginBottom: '8px' }}>
          <span style={{
            fontSize: '72px',
            fontWeight: '800',
            color: 'var(--text-primary)',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.03em',
            lineHeight: 1
          }}>
            {bpm > 0 ? bpm : '--'}
          </span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <Activity style={{ width: '18px', height: '18px', color: 'var(--text-muted)' }} />
          <span style={{
            fontSize: '16px',
            fontWeight: '600',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }}>
            Beats Per Minute
          </span>
        </div>

        {/* Quality Badge - only show when active */}
        {status === 'active' && bpm > 0 && (
          <div style={{
            marginTop: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            backgroundColor: quality.bg,
            borderRadius: 'var(--radius-md)'
          }}>
            <span style={{ fontSize: '13px', color: quality.color }}>Signal Quality:</span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: quality.color }}>
              {quality.label}
            </span>
          </div>
        )}
      </div>

      {/* Confidence Meter */}
      <div style={{
        padding: '20px 24px',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-secondary)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Waves style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>
              Signal Confidence
            </span>
          </div>
          <span style={{
            fontSize: '14px',
            fontWeight: '700',
            color: quality.color
          }}>
            {Math.round(confidence * 100)}%
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{
          height: '8px',
          backgroundColor: 'var(--border-color)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${confidence * 100}%`,
            backgroundColor: quality.color,
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* Stats Row */}
      {status === 'active' && bpm > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          borderTop: '1px solid var(--border-color)'
        }}>
          <div style={{
            padding: '16px 24px',
            borderRight: '1px solid var(--border-color)',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginBottom: '4px'
            }}>
              <TrendingUp style={{ width: '14px', height: '14px', color: 'var(--color-success)' }} />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Method</span>
            </div>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
              vPPG-CHROM
            </span>
          </div>
          <div style={{
            padding: '16px 24px',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginBottom: '4px'
            }}>
              <Activity style={{ width: '14px', height: '14px', color: 'var(--color-primary)' }} />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Samples</span>
            </div>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
              180 frames
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
