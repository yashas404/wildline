import { useCallback, useEffect, useRef, useState } from 'react';

const BGM_STORAGE_KEY = 'wildline_bgm_enabled';
const TARGET_VOLUME = 0.22;
const FADE_DURATION_MS = 650;

export function useForestAmbience() {
  const audioRef = useRef(null);
  const fadeFrameRef = useRef(null);

  const [enabledPref, setEnabledPref] = useState(() => {
    try {
      return localStorage.getItem(BGM_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  // Always start paused on initial load to avoid browser autoplay rejections
  const [isPlaying, setIsPlaying] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeFrameRef.current) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio();
    audio.src = '/audio/forest-lofi.mp3';
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;

    audio.addEventListener('error', () => {
      setIsUnavailable(true);
      setIsPlaying(false);
    });

    audioRef.current = audio;
    return audio;
  }, []);

  const fadeVolume = useCallback(
    (audio, target, onComplete) => {
      cancelFade();
      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / FADE_DURATION_MS);
        const eased = progress * (2 - progress);
        audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));

        if (progress < 1) {
          fadeFrameRef.current = window.requestAnimationFrame(step);
        } else {
          fadeFrameRef.current = null;
          if (onComplete) onComplete();
        }
      };

      fadeFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const toggle = useCallback(async () => {
    const audio = ensureAudio();

    if (isPlaying) {
      setEnabledPref(false);
      try {
        localStorage.setItem(BGM_STORAGE_KEY, 'false');
      } catch {
        // Ignore storage errors
      }
      setIsPlaying(false);
      fadeVolume(audio, 0, () => {
        audio.pause();
      });
      return;
    }

    setEnabledPref(true);
    setIsUnavailable(false);
    try {
      localStorage.setItem(BGM_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }

    try {
      await audio.play();
      setIsPlaying(true);
      fadeVolume(audio, TARGET_VOLUME);
    } catch {
      setIsPlaying(false);
      setIsUnavailable(true);
    }
  }, [ensureAudio, fadeVolume, isPlaying]);

  useEffect(() => {
    return () => {
      cancelFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [cancelFade]);

  return {
    isPlaying,
    enabledPref,
    isUnavailable,
    toggle,
  };
}
