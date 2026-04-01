import { useState, useRef, useCallback, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

// Constants matching the Python implementation
const BUFFER_SIZE = 300; // 10 seconds * 30 fps
const MIN_SAMPLES = 60;
const LOW_HZ = 0.75;
const HIGH_HZ = 3.5;
const MIN_BPM = 50; // Increased from 45 to reject false positives
const MAX_BPM = 180;
const VARIANCE_THRESHOLD = 2.5; // Increased to better detect static images
const MIN_CONFIDENCE_FOR_REAL_FACE = 0.15; // Increased to reject weak signals

export default function usePulseDetection() {
  const [isRunning, setIsRunning] = useState(false);
  const [bpm, setBpm] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);
  const [multipleFaces, setMultipleFaces] = useState(false);
  const [isPhoto, setIsPhoto] = useState(false);
  const [warmupProgress, setWarmupProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle, connecting, warmup, active, error
  const [blinkDetected, setBlinkDetected] = useState(false);

  const lastFaceDetectionRef = useRef({ faceCount: 0, predictions: [] });
  const faceMeshRef = useRef(null);
  const blinkHistoryRef = useRef([]);
  const lastBlinkTimeRef = useRef(0);
  const sessionIdRef = useRef(Math.random().toString(36).substring(7)); // Generate session ID for temporal tracking

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);
  const buffersRef = useRef({
    r: [],
    g: [],
    b: [],
    timestamps: [],
  });
  const frameCountRef = useRef(0);
  const lastVarianceCheckRef = useRef(0);
  const frameHistoryRef = useRef([]); // Store recent frames for frontend multi-layer detection
  const MAX_FRAME_HISTORY = 10;

  // === FRONTEND MULTI-LAYER LIVENESS DETECTION ===

  // Layer 1: Frame-to-frame difference analysis (photos are static)
  const detectFrameMotion = useCallback((currentFrame, previousFrames) => {
    if (previousFrames.length < 3) return { hasMotion: true, motionScore: 0.5 };

    try {
      // Calculate average pixel difference between frames
      let totalDiff = 0;
      let comparisons = 0;

      for (let i = 0; i < Math.min(3, previousFrames.length); i++) {
        const prevFrame = previousFrames[previousFrames.length - 1 - i];
        let diff = 0;

        for (let j = 0; j < currentFrame.length; j += 4) {
          diff += Math.abs(currentFrame[j] - prevFrame[j]) +
                  Math.abs(currentFrame[j + 1] - prevFrame[j + 1]) +
                  Math.abs(currentFrame[j + 2] - prevFrame[j + 2]);
        }

        totalDiff += diff / currentFrame.length;
        comparisons++;
      }

      const avgDiff = totalDiff / comparisons;
      // Real faces have natural micro-movements (avgDiff > 2.0)
      // Photos are completely static (avgDiff < 0.5)
      // Phone screens may have slight pixel refresh, so require > 1.5
      const motionScore = Math.min(avgDiff / 5.0, 1.0);
      const hasMotion = avgDiff > 1.5;  // Increased from 1.0 - stricter for screens

      return { hasMotion, motionScore };
    } catch (e) {
      return { hasMotion: true, motionScore: 0.5 };
    }
  }, []);

  // Layer 2: Brightness variation analysis (photos have uniform brightness)
  const detectBrightnessVariation = useCallback((frameData) => {
    try {
      const brightnesses = [];
      const blockSize = 20; // Analyze 20x20 blocks

      for (let y = 0; y < 480; y += blockSize) {
        for (let x = 0; x < 640; x += blockSize) {
          let blockBrightness = 0;
          let pixels = 0;

          for (let by = 0; by < blockSize && y + by < 480; by++) {
            for (let bx = 0; bx < blockSize && x + bx < 640; bx++) {
              const idx = ((y + by) * 640 + (x + bx)) * 4;
              const brightness = (frameData[idx] + frameData[idx + 1] + frameData[idx + 2]) / 3;
              blockBrightness += brightness;
              pixels++;
            }
          }

          if (pixels > 0) {
            brightnesses.push(blockBrightness / pixels);
          }
        }
      }

      // Calculate variance of brightnesses across blocks
      const mean = brightnesses.reduce((a, b) => a + b, 0) / brightnesses.length;
      const variance = brightnesses.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / brightnesses.length;

      // Real faces have varying brightness (variance > 200)
      // Photos/screens are more uniform (variance < 100)
      // Phone screens often have very uniform backlighting
      const variationScore = Math.min(variance / 300, 1.0);
      const hasVariation = variance > 180;  // Increased from 150 - stricter

      return { hasVariation, variationScore };
    } catch (e) {
      return { hasVariation: true, variationScore: 0.5 };
    }
  }, []);

  // Layer 3: Color histogram analysis (photos have different distributions)
  const detectColorHistogram = useCallback((frameData) => {
    try {
      const rHist = new Array(8).fill(0);
      const gHist = new Array(8).fill(0);
      const bHist = new Array(8).fill(0);

      // Build simplified histograms (8 bins per channel)
      for (let i = 0; i < frameData.length; i += 4) {
        rHist[Math.floor(frameData[i] / 32)]++;
        gHist[Math.floor(frameData[i + 1] / 32)]++;
        bHist[Math.floor(frameData[i + 2] / 32)]++;
      }

      // Normalize
      const total = frameData.length / 4;
      for (let i = 0; i < 8; i++) {
        rHist[i] /= total;
        gHist[i] /= total;
        bHist[i] /= total;
      }

      // Calculate entropy (higher entropy = more natural distribution)
      const entropy = (hist) => hist.reduce((sum, p) => {
        if (p > 0) return sum - p * Math.log2(p);
        return sum;
      }, 0);

      const avgEntropy = (entropy(rHist) + entropy(gHist) + entropy(bHist)) / 3;

      // Real faces have higher entropy (> 2.0)
      // Photos/screens may have lower entropy (< 1.5)
      // High-quality photos can have good entropy, so require > 2.0
      const histogramScore = Math.min(avgEntropy / 3.0, 1.0);
      const naturalHistogram = avgEntropy > 2.0;  // Increased from 1.8 - stricter

      return { naturalHistogram, histogramScore };
    } catch (e) {
      return { naturalHistogram: true, histogramScore: 0.5 };
    }
  }, []);

  // Combined frontend liveness detection
  const checkFrontendLiveness = useCallback((canvas, frameHistory) => {
    if (!canvas) return { isLive: true, score: 0.5, details: {} };

    try {
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const frameData = imageData.data;

      // Run all frontend detection layers
      const motion = detectFrameMotion(frameData, frameHistory);
      const brightness = detectBrightnessVariation(frameData);
      const histogram = detectColorHistogram(frameData);

      // Ensemble scoring (all layers must pass basic threshold)
      const score = (motion.motionScore * 0.4 +
                     brightness.variationScore * 0.3 +
                     histogram.histogramScore * 0.3);

      const isLive = motion.hasMotion && brightness.hasVariation && histogram.naturalHistogram;

      return {
        isLive,
        score,
        details: { motion, brightness, histogram }
      };
    } catch (e) {
      console.error('Frontend liveness error:', e);
      return { isLive: true, score: 0.5, details: {} };
    }
  }, [detectFrameMotion, detectBrightnessVariation, detectColorHistogram]);


  // Calculate Eye Aspect Ratio (EAR) for blink detection
  const calculateEAR = useCallback((eye) => {
    // eye = array of 6 landmarks (p1, p2, p3, p4, p5, p6)
    // EAR = (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||)
    const p1 = eye[0], p2 = eye[1], p3 = eye[2], p4 = eye[3], p5 = eye[4], p6 = eye[5];

    const dist = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

    const vertical1 = dist(p2, p6);
    const vertical2 = dist(p3, p5);
    const horizontal = dist(p1, p4);

    return (vertical1 + vertical2) / (2.0 * horizontal);
  }, []);

  // Detect eye blinks using MediaPipe Face Mesh
  const detectBlinkWithMediaPipe = useCallback(async () => {
    if (!faceMeshRef.current || !videoRef.current) return false;

    try {
      const video = videoRef.current;
      if (video.readyState !== 4) return false;

      // Process frame with MediaPipe
      await faceMeshRef.current.send({ image: video });

      // Results are handled in the onResults callback
      return blinkHistoryRef.current.length > 0;
    } catch (error) {
      console.error('MediaPipe blink detection error:', error);
      return false;
    }
  }, []);

  // Detect faces using backend OpenCV Haar Cascade (100% accuracy matching vppg.py)
  const detectFacesWithBackend = useCallback(async () => {
    if (!canvasRef.current || !videoRef.current) return { faceCount: 0, faces: [] };

    try {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      // Capture current frame
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);

      // Send to backend for detection (no auth required)
      const response = await fetch(API_ENDPOINTS.PULSE_DETECT_FACE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image: imageData,
          session_id: sessionIdRef.current  // Send session ID for temporal tracking
        })
      });

      if (!response.ok) {
        console.error('Face detection failed:', response.statusText);
        return { faceCount: 0, faces: [] };
      }

      const result = await response.json();
      return {
        faceCount: result.face_count,
        faces: result.faces || [],
        has_face: result.has_face,
        multiple_faces: result.multiple_faces,
        is_live: result.is_live || false,
        liveness_confidence: result.liveness_confidence || 0
      };
    } catch (error) {
      console.error('Face detection error:', error);
      return { faceCount: 0, faces: [] };
    }
  }, []);


  // Check if the signal has variation (not a static photo)
  const checkSignalVariation = useCallback(() => {
    const buffers = buffersRef.current;
    if (buffers.r.length < 30) return true; // Not enough data yet

    // Calculate variance of recent samples
    const recentSamples = Math.min(60, buffers.r.length);
    const rRecent = buffers.r.slice(-recentSamples);
    const gRecent = buffers.g.slice(-recentSamples);
    const bRecent = buffers.b.slice(-recentSamples);

    const variance = (arr) => {
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      return arr.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / arr.length;
    };

    const rVar = variance(rRecent);
    const gVar = variance(gRecent);
    const bVar = variance(bRecent);

    const totalVar = rVar + gVar + bVar;

    // If variance is too low, likely a photo
    return totalVar > VARIANCE_THRESHOLD;
  }, []);

  // CHROM algorithm (simplified port from Python)
  const chromVPPG = useCallback((rArr, gArr, bArr) => {
    const n = rArr.length;
    if (n < MIN_SAMPLES) return null;

    // Normalize
    const rMean = rArr.reduce((a, b) => a + b, 0) / n;
    const gMean = gArr.reduce((a, b) => a + b, 0) / n;
    const bMean = bArr.reduce((a, b) => a + b, 0) / n;

    const rn = rArr.map((v) => v / (rMean + 1e-9));
    const gn = gArr.map((v) => v / (gMean + 1e-9));
    const bn = bArr.map((v) => v / (bMean + 1e-9));

    // CHROM signal
    const xs = rn.map((r, i) => 3 * r - 2 * gn[i]);
    const ys = rn.map((r, i) => 1.5 * r + gn[i] - 1.5 * bn[i]);

    // Simple moving average filter
    const windowSize = 5;
    const filter = (arr) => {
      return arr.map((_, i) => {
        const start = Math.max(0, i - windowSize);
        const end = Math.min(arr.length, i + windowSize + 1);
        const window = arr.slice(start, end);
        return window.reduce((a, b) => a + b, 0) / window.length;
      });
    };

    const xf = filter(xs);
    const yf = filter(ys);

    // Standard deviation
    const std = (arr) => {
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      return Math.sqrt(arr.reduce((sum, v) => sum + (v - mean) ** 2, 0) / arr.length);
    };

    const alpha = std(xf) / (std(yf) + 1e-9);
    return xf.map((x, i) => x - alpha * yf[i]);
  }, []);

  // FFT to find dominant frequency
  const pulseToFpm = useCallback((pulse, fs) => {
    const n = pulse.length;
    if (n < 30) return { bpm: 0, confidence: 0 };

    // Simple DFT for dominant frequency (real-world would use FFT library)
    const freqResolution = fs / n;
    let maxPower = 0;
    let dominantFreq = 0;
    let totalPower = 0;

    // Apply Hanning window
    const windowed = pulse.map((v, i) => v * 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1))));

    // Check frequencies in heart rate range
    for (let freq = LOW_HZ; freq <= HIGH_HZ; freq += freqResolution) {
      let realSum = 0;
      let imagSum = 0;

      for (let t = 0; t < n; t++) {
        const angle = 2 * Math.PI * freq * t / fs;
        realSum += windowed[t] * Math.cos(angle);
        imagSum += windowed[t] * Math.sin(angle);
      }

      const power = realSum ** 2 + imagSum ** 2;
      totalPower += power;

      if (power > maxPower) {
        maxPower = power;
        dominantFreq = freq;
      }
    }

    const bpm = Math.round(Math.max(MIN_BPM, Math.min(MAX_BPM, dominantFreq * 60)));
    const confidence = Math.min(1, maxPower / (totalPower + 1e-9) * 3);

    return { bpm, confidence };
  }, []);

  const processFrame = useCallback(async () => {
    if (!isRunning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.readyState !== 4) {
      animationRef.current = requestAnimationFrame(processFrame);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    frameCountRef.current++;

    // === FRONTEND MULTI-LAYER DETECTION: Store frame history ===
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    frameHistoryRef.current.push(imageData.data);
    if (frameHistoryRef.current.length > MAX_FRAME_HISTORY) {
      frameHistoryRef.current.shift(); // Keep only recent frames
    }

    // Use backend OpenCV for face detection + ML liveness detection every 10 frames
    if (frameCountRef.current % 10 === 0) {
      const result = await detectFacesWithBackend();
      lastFaceDetectionRef.current = result;
      setFaceDetected(result.has_face || false);
      setMultipleFaces(result.multiple_faces || false);

      // === MULTI-LAYER LIVENESS DETECTION (Frontend + Backend) ===
      // Backend: 9-layer ML (texture/color/edge/moiré/screen/print/depth/temporal)
      // Frontend: 3-layer analysis (motion/brightness/histogram)

      if (result.has_face) {
        // Run MediaPipe for blink detection (if available)
        if (faceMeshRef.current) {
          await detectBlinkWithMediaPipe();
        }

        // === FRONTEND 3-LAYER LIVENESS CHECK ===
        const frontendLiveness = checkFrontendLiveness(canvas, frameHistoryRef.current);

        // === BACKEND 9-LAYER LIVENESS CHECK ===
        const backendLivenessPass = result.is_live;

        console.log('[DEBUG] Multi-Layer Liveness:', {
          backend: {
            is_live: result.is_live,
            confidence: result.liveness_confidence
          },
          frontend: {
            is_live: frontendLiveness.isLive,
            score: frontendLiveness.score.toFixed(3),
            motion: frontendLiveness.details.motion?.motionScore.toFixed(3),
            brightness: frontendLiveness.details.brightness?.variationScore.toFixed(3),
            histogram: frontendLiveness.details.histogram?.histogramScore.toFixed(3)
          }
        });

        // Combined decision: Both frontend and backend must agree
        const multiLayerLivenessPass = backendLivenessPass && frontendLiveness.isLive;

        if (!multiLayerLivenessPass) {
          // Failed multi-layer detection
          const failedLayer = !backendLivenessPass ? 'backend' : 'frontend';
          console.warn(`[DEBUG] ❌ ${failedLayer.toUpperCase()} liveness FAILED - Setting BPM to 0`);
          setIsPhoto(true);
          setBpm(0);
          setConfidence(0);
        } else {
          // Both layers passed
          console.log('[DEBUG] ✓ MULTI-LAYER liveness PASSED (Backend + Frontend)');
          setIsPhoto(false);
        }
      }
    }

    const detection = lastFaceDetectionRef.current;

    // Only process if exactly one face detected
    if (detection.faceCount === 1 && detection.faces && detection.faces.length > 0) {
      const face = detection.faces[0];

      // Extract face region using OpenCV bounding box (x, y, width, height)
      const startX = Math.max(0, face.x);
      const startY = Math.max(0, face.y);
      const endX = Math.min(canvas.width, face.x + face.width);
      const endY = Math.min(canvas.height, face.y + face.height);

      if (endX > startX && endY > startY) {
        const imageData = ctx.getImageData(startX, startY, endX - startX, endY - startY);
        const data = imageData.data;

        // Calculate mean RGB from face region (using skin mask)
        let totalR = 0, totalG = 0, totalB = 0, count = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // YCrCb skin detection for filtering
          const y_val = 0.299 * r + 0.587 * g + 0.114 * b;
          const cr = (r - y_val) * 0.713 + 128;
          const cb = (b - y_val) * 0.564 + 128;

          if (cr >= 135 && cr <= 170 && cb >= 80 && cb <= 125 && y_val >= 40) {
            totalR += r;
            totalG += g;
            totalB += b;
            count++;
          }
        }

        if (count > 100) {
          const now = performance.now() / 1000;
          const buffers = buffersRef.current;

          buffers.r.push(totalR / count);
          buffers.g.push(totalG / count);
          buffers.b.push(totalB / count);
          buffers.timestamps.push(now);

          // Keep buffer size limited
          while (buffers.r.length > BUFFER_SIZE) {
            buffers.r.shift();
            buffers.g.shift();
            buffers.b.shift();
            buffers.timestamps.shift();
          }

          const progress = Math.min(100, Math.round((buffers.r.length / MIN_SAMPLES) * 100));
          setWarmupProgress(progress);

          // Check for photo more frequently (every 30 frames = ~1 second)
          // CRITICAL: Trust backend liveness detection over frontend variance check
          if (frameCountRef.current % 30 === 0 && buffers.r.length >= 30) {
            const hasVariation = checkSignalVariation();
            const backendSaysLive = lastFaceDetectionRef.current?.is_live || false;

            console.log('[DEBUG] Signal variation check:', {
              hasVariation,
              variance_threshold: VARIANCE_THRESHOLD,
              backendSaysLive,
              decision: backendSaysLive ? 'TRUST_BACKEND' : (hasVariation ? 'ACCEPT' : 'REJECT')
            });

            // Trust backend ML if it says live, even if frontend variance is low
            // Only reject if BOTH backend AND variance checks fail
            if (backendSaysLive) {
              setIsPhoto(false); // Backend says live, trust it
            } else {
              setIsPhoto(!hasVariation); // Backend uncertain, use variance
            }
          }

          if (buffers.r.length >= MIN_SAMPLES) {
            // CRITICAL FIX: Timestamps are already in seconds (line 334: performance.now() / 1000)
            // So we DON'T divide by 1000 again!
            const duration = buffers.timestamps[buffers.timestamps.length - 1] - buffers.timestamps[0];

            console.log('[DEBUG] BPM Pre-check:', {
              bufferLength: buffers.r.length,
              minSamples: MIN_SAMPLES,
              durationSeconds: duration.toFixed(2),
              needsDuration: 2,
              willCalculate: duration >= 2
            });

            if (duration >= 2) {
              const fs = buffers.r.length / duration; // Sampling rate in Hz
              const pulse = chromVPPG(buffers.r, buffers.g, buffers.b);

              if (pulse) {
                const result = pulseToFpm(pulse, fs);

                console.log('[DEBUG] BPM Calculation:', {
                  bpm: result.bpm,
                  confidence: result.confidence,
                  threshold: MIN_CONFIDENCE_FOR_REAL_FACE,
                  willAccept: result.confidence >= MIN_CONFIDENCE_FOR_REAL_FACE,
                  samplingRate: fs.toFixed(2),
                  bufferLength: buffers.r.length
                });

                // Multi-layer validation: confidence AND valid BPM range
                // Lowered from 60 to 50 - some people have resting HR in low 50s (bradycardia)
                const isValidBPM = result.bpm >= MIN_BPM && result.bpm <= MAX_BPM; // 50-180 BPM
                const isGoodConfidence = result.confidence >= MIN_CONFIDENCE_FOR_REAL_FACE;

                // Frontend multi-layer enhancement: Trust backend liveness + require reasonable confidence
                const backendLiveness = lastFaceDetectionRef.current?.is_live || false;
                const backendConfidence = lastFaceDetectionRef.current?.liveness_confidence || 0;

                // Acceptance criteria (multi-layer):
                // 1. Backend says live (9-layer detection passed)
                // 2. Good frontend confidence OR backend confidence is strong
                // 3. BPM in valid range (50-180)
                const multiLayerAccept = backendLiveness &&
                                        (isGoodConfidence || backendConfidence >= 0.45) &&
                                        isValidBPM;

                if (multiLayerAccept) {
                  // Real face with detectable pulse
                  console.log(`[DEBUG] ✓ BPM ACCEPTED: ${result.bpm} (FE conf: ${result.confidence.toFixed(3)}, BE conf: ${backendConfidence.toFixed(3)}, BE live: ${backendLiveness})`);
                  setStatus('active');
                  setBpm(result.bpm);
                  setConfidence(result.confidence);
                  setIsPhoto(false);
                } else {
                  // Rejected: failed multi-layer validation
                  const reason = !backendLiveness
                    ? `backend liveness failed (conf: ${backendConfidence.toFixed(3)})`
                    : !isValidBPM
                    ? `BPM ${result.bpm} out of range (${MIN_BPM}-${MAX_BPM})`
                    : `confidence too low (FE: ${result.confidence.toFixed(3)}, BE: ${backendConfidence.toFixed(3)})`;
                  console.warn(`[DEBUG] ❌ BPM REJECTED: ${reason}`);
                  setStatus('warmup');
                  setBpm(0);
                  setConfidence(0);
                  setIsPhoto(true);
                }
              } else {
                console.warn('[DEBUG] ❌ CHROM pulse signal is NULL');
              }
            }
          } else {
            setStatus('warmup');
          }
        }
      }
    }

    animationRef.current = requestAnimationFrame(processFrame);
  }, [isRunning, detectFacesWithBackend, detectBlinkWithMediaPipe, chromVPPG, pulseToFpm, checkSignalVariation, checkFrontendLiveness]);

  const start = useCallback(async () => {
    try {
      setStatus('connecting');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // MediaPipe Face Mesh - Optional (for dev mode)
      // In production, backend 5-layer liveness detection is used
      try {
        // Try to load MediaPipe dynamically from CDN
        if (window.FaceMesh) {
          const faceMesh = new window.FaceMesh({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
          });

          faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
          });

          faceMesh.onResults((results) => {
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
              const landmarks = results.multiFaceLandmarks[0];
              const leftEyeIndices = [33, 160, 158, 133, 153, 144];
              const rightEyeIndices = [362, 385, 387, 263, 373, 380];
              const leftEye = leftEyeIndices.map(i => landmarks[i]);
              const rightEye = rightEyeIndices.map(i => landmarks[i]);
              const leftEAR = calculateEAR(leftEye);
              const rightEAR = calculateEAR(rightEye);
              const avgEAR = (leftEAR + rightEAR) / 2.0;
              const EAR_THRESHOLD = 0.21;
              const now = performance.now();
              if (avgEAR < EAR_THRESHOLD) {
                if (now - lastBlinkTimeRef.current > 100) {
                  blinkHistoryRef.current.push(now);
                  lastBlinkTimeRef.current = now;
                  setBlinkDetected(true);
                  blinkHistoryRef.current = blinkHistoryRef.current.filter(
                    time => now - time < 10000
                  );
                }
              } else {
                setBlinkDetected(false);
              }
            }
          });

          faceMeshRef.current = faceMesh;
        }
      } catch (e) {
        console.log('MediaPipe not available, using backend-only liveness detection');
      }

      buffersRef.current = { r: [], g: [], b: [], timestamps: [] };
      frameCountRef.current = 0;
      lastVarianceCheckRef.current = 0;
      blinkHistoryRef.current = [];
      lastBlinkTimeRef.current = 0;
      sessionIdRef.current = Math.random().toString(36).substring(7); // New session ID for each start
      setBpm(0);
      setConfidence(0);
      setWarmupProgress(0);
      setMultipleFaces(false);
      setIsPhoto(false);
      setBlinkDetected(false);
      setIsRunning(true);
      setStatus('warmup');

      animationRef.current = requestAnimationFrame(processFrame);
    } catch (error) {
      console.error('Camera error:', error);
      setStatus('error');
    }
  }, [processFrame, calculateEAR]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setStatus('idle');

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Clean up MediaPipe Face Mesh
    if (faceMeshRef.current) {
      faceMeshRef.current.close();
      faceMeshRef.current = null;
    }

    blinkHistoryRef.current = [];
    lastBlinkTimeRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (isRunning) {
      animationRef.current = requestAnimationFrame(processFrame);
    }
  }, [isRunning, processFrame]);

  return {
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
  };
}
