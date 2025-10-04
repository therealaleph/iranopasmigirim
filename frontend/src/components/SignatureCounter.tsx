import React, { useState } from 'react';
import './SignatureCounter.css';

interface SignatureCounterProps {
  count: number;
  onCountUpdate: (count: number) => void;
}

const SignatureCounter: React.FC<SignatureCounterProps> = ({ count, onCountUpdate }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigned, setIsSigned] = useState(() => {
    // Check localStorage for previous signature
    const hasSigned = localStorage.getItem('iran_campaign_signed');
    return hasSigned === 'true';
  });

  const generateDeviceFingerprint = () => {
    try {
      // Canvas fingerprinting
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 200;
      canvas.height = 50;
      canvas.style.display = 'none';
      document.body.appendChild(canvas);

      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillStyle = '#f60';
        ctx.fillRect(125, 1, 62, 20);
        ctx.fillStyle = '#069';
        ctx.fillText('Browser Fingerprint', 2, 15);
        ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
        ctx.fillText('Browser Fingerprint', 4, 17);
        ctx.fillStyle = '#ff6b35';
        ctx.fillText('Iran Rising Campaign', 10, 35);
      }

      const canvasData = canvas.toDataURL();
      document.body.removeChild(canvas);

      // WebGL fingerprinting
      let webglData = '';
      try {
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
        if (gl) {
          webglData = gl.getParameter(gl.VENDOR) + gl.getParameter(gl.RENDERER);
        }
      } catch (e) {
        webglData = 'webgl-unavailable';
      }

      // Audio context fingerprinting
      let audioData = '';
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const analyser = audioContext.createAnalyser();
        oscillator.connect(analyser);
        audioData = analyser.frequencyBinCount.toString();
        audioContext.close();
      } catch (e) {
        audioData = 'audio-unavailable';
      }

      // Collect comprehensive device data
      const deviceData = {
        userAgent: navigator.userAgent,
        language: navigator.language,
        languages: navigator.languages?.join(',') || '',
        platform: navigator.platform,
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        colorDepth: window.screen.colorDepth,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timezoneOffset: new Date().getTimezoneOffset(),
        canvas: canvasData,
        webgl: webglData,
        audio: audioData,
        hardwareConcurrency: navigator.hardwareConcurrency || 0,
        maxTouchPoints: navigator.maxTouchPoints || 0,
        cookieEnabled: navigator.cookieEnabled,
        doNotTrack: navigator.doNotTrack || 'unspecified',
        memory: (navigator as any).deviceMemory || 0,
        connection: (navigator as any).connection?.effectiveType || 'unknown',
        timestamp: Date.now()
      };

      // Create a more robust fingerprint
      const fingerprintString = JSON.stringify(deviceData);
      const fingerprint = btoa(fingerprintString);
      
      console.log('Device fingerprint generated:', {
        length: fingerprint.length,
        userAgent: navigator.userAgent.substring(0, 50) + '...',
        screen: deviceData.screenResolution,
        timezone: deviceData.timezone
      });

      return fingerprint;
    } catch (error) {
      console.error('Error generating device fingerprint:', error);
      // Fallback to basic fingerprint
      return btoa(navigator.userAgent + navigator.language + window.screen.width + window.screen.height + Date.now());
    }
  };

  const showAlert = (message: string, type: 'success' | 'error' = 'success') => {
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.textContent = message;
    alert.style.display = 'block';

    const container = document.querySelector('.container');
    if (container) {
      container.insertBefore(alert, container.firstChild);
    }

    setTimeout(() => {
      alert.remove();
    }, 4000);
  };

  const handleSubmit = async () => {
    if (isSubmitting || isSigned) {
      if (isSigned) {
        showAlert('شما قبلاً امضا کرده‌اید!', 'error');
      }
      return;
    }

    setIsSubmitting(true);
    const deviceFingerprint = generateDeviceFingerprint();
    
    // Check if this device has already signed
    const storedFingerprint = localStorage.getItem('iran_campaign_fingerprint');
    if (storedFingerprint === deviceFingerprint) {
      setIsSigned(true);
      showAlert('این دستگاه قبلاً امضا کرده است!', 'error');
      setIsSubmitting(false);
      return;
    }

        try {
          const response = await fetch('http://localhost:3001/api/v1/public/signature/anonymous', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Device-Fingerprint': deviceFingerprint
            },
            body: JSON.stringify({})
          });

      const data = await response.json();

      if (data.verified) {
        onCountUpdate(count + 1);
        setIsSigned(true);
        localStorage.setItem('iran_campaign_signed', 'true');
        localStorage.setItem('iran_campaign_fingerprint', deviceFingerprint);
        showAlert(data.message || 'امضای شما با موفقیت ثبت شد!', 'success');
      } else {
        showAlert(data.message || 'خطا در ثبت امضا. لطفاً دوباره تلاش کنید.', 'error');
      }
    } catch (error) {
      showAlert('خطا در ثبت امضا', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="signature-counter">
      <div className="signature-count">
        {count.toLocaleString('fa-IR')}
      </div>
      <div className="signature-text">امضا</div>
      <button 
        className={`btn signature-button ${isSigned ? 'signed' : ''}`}
        onClick={handleSubmit}
        disabled={isSubmitting || isSigned}
      >
        {isSubmitting ? 'در حال ثبت...' : 
         isSigned ? 'امضای شما ثبت شد!' : 
         'ثبت امضای ناشناس'}
      </button>
    </section>
  );
};

export default SignatureCounter;
