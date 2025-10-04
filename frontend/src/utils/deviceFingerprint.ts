interface DeviceInfo {
  user_agent: string;
  screen_width: number;
  screen_height: number;
  color_depth: number;
  timezone: string;
  language: string;
  platform: string;
  do_not_track: boolean;
  canvas_fingerprint: string;
  webgl_fingerprint: string;
  audio_fingerprint: string;
  ip_address: string;
  country: string;
}

class DeviceFingerprint {
  private static instance: DeviceFingerprint;

  public static getInstance(): DeviceFingerprint {
    if (!DeviceFingerprint.instance) {
      DeviceFingerprint.instance = new DeviceFingerprint();
    }
    return DeviceFingerprint.instance;
  }

  public async generateFingerprint(): Promise<DeviceInfo> {
    const deviceInfo: DeviceInfo = {
      user_agent: navigator.userAgent,
      screen_width: screen.width,
      screen_height: screen.height,
      color_depth: screen.colorDepth,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      do_not_track: navigator.doNotTrack === '1',
      canvas_fingerprint: await this.generateCanvasFingerprint(),
      webgl_fingerprint: await this.generateWebGLFingerprint(),
      audio_fingerprint: await this.generateAudioFingerprint(),
      ip_address: await this.getIPAddress(),
      country: await this.getCountry(),
    };

    return deviceInfo;
  }

  private async generateCanvasFingerprint(): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      canvas.width = 200;
      canvas.height = 50;

      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = '#069';
      ctx.fillText('Device Fingerprint', 2, 15);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.fillText('Device Fingerprint', 4, 17);

      return canvas.toDataURL();
    } catch (error) {
      return '';
    }
  }

  private async generateWebGLFingerprint(): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
      if (!gl) return '';

      const renderer = gl.getParameter(gl.RENDERER);
      const vendor = gl.getParameter(gl.VENDOR);
      const version = gl.getParameter(gl.VERSION);
      const shadingLanguageVersion = gl.getParameter(gl.SHADING_LANGUAGE_VERSION);

      return `${renderer}|${vendor}|${version}|${shadingLanguageVersion}`;
    } catch (error) {
      return '';
    }
  }

  private async generateAudioFingerprint(): Promise<string> {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const analyser = audioContext.createAnalyser();
      const gainNode = audioContext.createGain();
      const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(10000, audioContext.currentTime);

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      oscillator.connect(analyser);
      analyser.connect(scriptProcessor);
      scriptProcessor.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start(0);

      return new Promise((resolve) => {
        scriptProcessor.onaudioprocess = (event) => {
          const buffer = event.inputBuffer.getChannelData(0);
          const fingerprint = Array.from(buffer.slice(0, 30))
            .map(x => x.toString(36))
            .join('');
          oscillator.stop();
          audioContext.close();
          resolve(fingerprint);
        };
      });
    } catch (error) {
      return '';
    }
  }

  private async getIPAddress(): Promise<string> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      return '';
    }
  }

  private async getCountry(): Promise<string> {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      return data.country_code || '';
    } catch (error) {
      return '';
    }
  }

      public async submitSignature(captchaToken?: string): Promise<{ success: boolean; message: string; count?: number }> {
    try {
      const deviceInfo = await this.generateFingerprint();
      
      // Create a unique fingerprint hash from device info
      const fingerprintData = {
        userAgent: deviceInfo.user_agent,
        screenResolution: `${deviceInfo.screen_width}x${deviceInfo.screen_height}`,
        colorDepth: deviceInfo.color_depth,
        timezone: deviceInfo.timezone,
        language: deviceInfo.language,
        platform: deviceInfo.platform,
        doNotTrack: deviceInfo.do_not_track,
        canvas: deviceInfo.canvas_fingerprint,
        webgl: deviceInfo.webgl_fingerprint,
        audio: deviceInfo.audio_fingerprint,
        timestamp: Date.now()
      };
      
      // Create a hash of the fingerprint data
      const fingerprintString = JSON.stringify(fingerprintData);
      const fingerprintHash = await this.hashString(fingerprintString);
      
          const response = await fetch('http://localhost:3001/api/v1/public/signature/anonymous', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Device-Fingerprint': fingerprintHash,
            },
            body: JSON.stringify({
              captcha_token: captchaToken || ''
            }),
          });

      const result = await response.json();
      
      if (response.ok) {
        const countResponse = await fetch('http://localhost:3001/api/v1/public/signatures/count');
        const countData = await countResponse.json();
        
        return {
          success: true,
          message: 'امضای شما با موفقیت ثبت شد',
          count: countData.count,
        };
      } else {
        return {
          success: false,
          message: result.message || 'خطا در ثبت امضا',
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'خطا در اتصال به سرور',
      };
    }
  }

  private async hashString(str: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}

export default DeviceFingerprint;
