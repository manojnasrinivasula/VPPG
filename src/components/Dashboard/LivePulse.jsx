import { useRef, useEffect } from 'react';
import { Camera, Save, AlertCircle, Play, Square, CheckCircle, Lightbulb } from 'lucide-react';
import usePulseDetection from '../../hooks/usePulseDetection';
import BPMDisplay from './BPMDisplay';
import { pulseAPI } from '../../utils/api';

export default function LivePulse() {
  const {
    videoRef,
    canvasRef,
    isRunning,
    bpm,
    confidence,
    faceDetected,
    multipleFaces,
    isPhoto,
    warmupProgress,
    status,
    blinkDetected,
    start,
    stop,
  } = usePulseDetection();

  const overlayCanvasRef = useRef(null);

  // Draw face detection overlay
  useEffect(() => {
    if (!overlayCanvasRef.current || !videoRef.current) return;

    const overlay = overlayCanvasRef.current;
    const ctx = overlay.getContext('2d');

    const draw = () => {
      if (!isRunning) return;

      const video = videoRef.current;
      if (!video || video.readyState !== 4) {
        requestAnimationFrame(draw);
        return;
      }

      overlay.width = video.videoWidth;
      overlay.height = video.videoHeight;
      ctx.clearRect(0, 0, overlay.width, overlay.height);

      if (faceDetected) {
        const centerX = overlay.width / 2;
        const centerY = overlay.height / 2;
        const size = Math.min(overlay.width, overlay.height) * 0.4;

        // Draw corner brackets
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        const cornerLength = size * 0.15;

        // Top-left
        ctx.beginPath();
        ctx.moveTo(centerX - size / 2 + cornerLength, centerY - size / 2);
        ctx.lineTo(centerX - size / 2, centerY - size / 2);
        ctx.lineTo(centerX - size / 2, centerY - size / 2 + cornerLength);
        ctx.stroke();

        // Top-right
        ctx.beginPath();
        ctx.moveTo(centerX + size / 2 - cornerLength, centerY - size / 2);
        ctx.lineTo(centerX + size / 2, centerY - size / 2);
        ctx.lineTo(centerX + size / 2, centerY - size / 2 + cornerLength);
        ctx.stroke();

        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(centerX - size / 2, centerY + size / 2 - cornerLength);
        ctx.lineTo(centerX - size / 2, centerY + size / 2);
        ctx.lineTo(centerX - size / 2 + cornerLength, centerY + size / 2);
        ctx.stroke();

        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(centerX + size / 2, centerY + size / 2 - cornerLength);
        ctx.lineTo(centerX + size / 2, centerY + size / 2);
        ctx.lineTo(centerX + size / 2 - cornerLength, centerY + size / 2);
        ctx.stroke();

        // Status badge
        ctx.fillStyle = 'rgba(34, 197, 94, 0.9)';
        const badgeWidth = 120;
        const badgeHeight = 28;
        const badgeX = centerX - badgeWidth / 2;
        const badgeY = centerY - size / 2 - 40;
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 14);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '600 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Face Detected', centerX, badgeY + 19);

        // Blink indicator (small dot that lights up when blink detected)
        if (blinkDetected) {
          const blinkDotX = centerX + badgeWidth / 2 + 15;
          const blinkDotY = badgeY + badgeHeight / 2;

          // Green pulse effect for blink
          ctx.fillStyle = 'rgba(34, 197, 94, 0.3)';
          ctx.beginPath();
          ctx.arc(blinkDotX, blinkDotY, 8, 0, 2 * Math.PI);
          ctx.fill();

          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.arc(blinkDotX, blinkDotY, 5, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

      requestAnimationFrame(draw);
    };

    if (isRunning) {
      requestAnimationFrame(draw);
    }
  }, [isRunning, faceDetected, blinkDetected, videoRef]);

  const handleSave = async () => {
    if (bpm <= 0) return;

    try {
      const quality = confidence >= 0.55 ? 'HIGH' : confidence >= 0.3 ? 'MED' : 'LOW';

      await pulseAPI.saveReading({
        bpm,
        confidence,
        quality,
        samples: 180,
      });

      alert('Reading saved successfully!');
    } catch (error) {
      alert('Failed to save reading. Please try again.');
    }
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '24px'
    }} className="live-pulse-grid">
      <style>{`
        @media (min-width: 1024px) {
          .live-pulse-grid {
            grid-template-columns: 2fr 1fr !important;
          }
        }
      `}</style>

      {/* Video Feed Section */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden'
      }}>
        {/* Video Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              backgroundColor: isRunning ? 'var(--color-success-bg)' : 'var(--bg-secondary)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Camera style={{
                width: '18px',
                height: '18px',
                color: isRunning ? 'var(--color-success)' : 'var(--text-muted)'
              }} />
            </div>
            <div>
              <h3 style={{
                fontSize: '15px',
                fontWeight: '600',
                color: 'var(--text-primary)',
                margin: 0
              }}>
                Camera Feed
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                {isRunning ? 'Analyzing video stream...' : 'Camera inactive'}
              </p>
            </div>
          </div>

          {isRunning && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              borderRadius: 'var(--radius-full)'
            }}>
              <span style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#EF4444',
                borderRadius: '50%',
                animation: 'pulse-ring 1.5s ease-in-out infinite'
              }} />
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#EF4444' }}>
                REC
              </span>
            </div>
          )}
        </div>

        {/* Video Container */}
        <div style={{
          position: 'relative',
          aspectRatio: '16/9',
          backgroundColor: '#000'
        }}>
          <video
            ref={videoRef}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            playsInline
            muted
          />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <canvas
            ref={overlayCanvasRef}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          />

          {!isRunning && (
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-secondary)'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: 'var(--shadow-lg)'
              }}>
                <Camera style={{ width: '36px', height: '36px', color: 'var(--text-muted)' }} />
              </div>
              <p style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>
                Camera is Off
              </p>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                Click the button below to start detection
              </p>
            </div>
          )}

          {/* Multiple Faces Warning */}
          {isRunning && multipleFaces && (
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 18px',
              backgroundColor: 'rgba(245, 158, 11, 0.95)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
            }}>
              <AlertCircle style={{ width: '22px', height: '22px', color: 'white', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'white', margin: 0 }}>
                  Multiple Faces Detected
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', margin: 0 }}>
                  Please ensure only one face is visible for accurate reading
                </p>
              </div>
            </div>
          )}

          {/* Photo Detection Warning */}
          {isRunning && faceDetected && isPhoto && !multipleFaces && (
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 18px',
              backgroundColor: 'rgba(239, 68, 68, 0.95)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
            }}>
              <AlertCircle style={{ width: '22px', height: '22px', color: 'white', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'white', margin: 0 }}>
                  No Pulse Signal Detected
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', margin: 0 }}>
                  Make sure you're showing your real face (not a photo)
                </p>
              </div>
            </div>
          )}

          {/* No Face Warning */}
          {isRunning && !faceDetected && status !== 'connecting' && !multipleFaces && (
            <div style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 18px',
              backgroundColor: 'rgba(239, 68, 68, 0.95)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
            }}>
              <AlertCircle style={{ width: '22px', height: '22px', color: 'white', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'white', margin: 0 }}>
                  No Face Detected
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', margin: 0 }}>
                  Position your face in the center of the frame
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{
          padding: '20px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {!isRunning ? (
              <button
                onClick={start}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 24px',
                  backgroundColor: 'var(--color-primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--color-primary-dark)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-primary)'}
              >
                <Play style={{ width: '20px', height: '20px' }} />
                Start Detection
              </button>
            ) : (
              <button
                onClick={stop}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 24px',
                  backgroundColor: 'var(--color-error)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#DC2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--color-error)'}
              >
                <Square style={{ width: '18px', height: '18px' }} />
                Stop
              </button>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)'
            }}>
              <CheckCircle style={{ width: '16px', height: '16px', color: 'var(--color-success)' }} />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Keep still for accurate reading
              </span>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={bpm <= 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 24px',
              backgroundColor: bpm > 0 ? 'var(--color-success)' : 'var(--bg-secondary)',
              color: bpm > 0 ? 'white' : 'var(--text-muted)',
              border: 'none',
              borderRadius: 'var(--radius-lg)',
              fontSize: '15px',
              fontWeight: '600',
              cursor: bpm > 0 ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s ease',
              opacity: bpm > 0 ? 1 : 0.6
            }}
            onMouseEnter={(e) => bpm > 0 && (e.target.style.backgroundColor = '#059669')}
            onMouseLeave={(e) => bpm > 0 && (e.target.style.backgroundColor = 'var(--color-success)')}
          >
            <Save style={{ width: '18px', height: '18px' }} />
            Save Reading
          </button>
        </div>
      </div>

      {/* BPM Display */}
      <div>
        <BPMDisplay
          bpm={bpm}
          confidence={confidence}
          status={status}
          warmupProgress={warmupProgress}
        />

        {/* Tips Card */}
        <div style={{
          marginTop: '20px',
          padding: '20px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Lightbulb style={{ width: '18px', height: '18px', color: 'var(--color-warning)' }} />
            <h4 style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--text-primary)',
              margin: 0
            }}>
              Tips for Best Results
            </h4>
          </div>
          <ul style={{
            margin: 0,
            paddingLeft: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {[
              'Ensure good lighting on your face',
              'Stay still during measurement',
              'Position face in the center',
              'Blink naturally - system detects real faces',
              'Avoid shadows and backlighting'
            ].map((tip, idx) => (
              <li key={idx} style={{
                fontSize: '13px',
                color: 'var(--text-secondary)',
                lineHeight: '1.5'
              }}>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
