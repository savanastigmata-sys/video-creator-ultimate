import React from 'react';
import captions from './captions.json';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  staticFile
} from 'remotion';

type Scene = {
  start: number;
  end: number;
  eyebrow: string;
  headline: string;
  body: string;
  subtitle: string;
  stat: string;
  accent: string;
};

type Caption = { start: number; end: number; text: string };

type VideoData = {
  fps: number;
  durationInFrames: number;
  title: string;
  scenes: Scene[];
};

export const Video: React.FC<{ data: VideoData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene =
    data.scenes.find(
      (s) => frame >= s.start && frame < s.end
    ) || data.scenes[data.scenes.length - 1];

  const localFrame = Math.max(0, frame - scene.start);

  const entrance = spring({
    frame: localFrame,
    fps,
    config: {
      damping: 16,
      stiffness: 100
    }
  });

  const opacity = interpolate(
    localFrame,
    [0, 15],
    [0, 1],
    { extrapolateRight: 'clamp' }
  );

  const movement = interpolate(
    frame,
    [0, data.durationInFrames],
    [0, -100]
  );

  const accent = scene.accent;
  const activeCaption = (captions as Caption[]).find(
    (caption) => frame >= caption.start && frame < caption.end
  );
  const activeCaption = (captions as Caption[]).find(
    (caption) => frame >= caption.start && frame < caption.end
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#080D18',
        color: '#FFFFFF',
        fontFamily: 'Arial, sans-serif',
        padding: 80,
        overflow: 'hidden'
      }}
    >
    <Audio src={staticFile("voice.mp3")} />

      <AbsoluteFill
        style={{
          background:
            `radial-gradient(circle at 80% 20%, ${accent}30, transparent 45%)`,
          transform: `translateY(${movement}px)`
        }}
      />

      <div
        style={{
          position: 'absolute',
          width: 650,
          height: 650,
          border: `2px solid ${accent}55`,
          borderRadius: '50%',
          right: -300,
          top: 350,
          transform: `scale(${0.8 + entrance * 0.3})`
        }}
      />

      <div
        style={{
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 8,
          color: accent,
          marginTop: 130,
          opacity
        }}
      >
        NYX / {scene.eyebrow}
      </div>

      <div
        style={{
          marginTop: 170,
          fontSize: 100,
          lineHeight: 1.05,
          fontWeight: 900,
          letterSpacing: -4,
          maxWidth: 900,
          opacity,
          transform: `translateY(${(1 - entrance) * 80}px)`
        }}
      >
        {scene.headline}
      </div>

      <div
        style={{
          marginTop: 65,
          fontSize: 42,
          lineHeight: 1.4,
          color: '#CBD5E1',
          maxWidth: 850,
          opacity
        }}
      >
        {scene.body}
      </div>

      <div
        style={{
          marginTop: 100,
          padding: '35px 45px',
          border: `3px solid ${accent}`,
          borderRadius: 24,
          display: 'inline-block',
          width: 'fit-content',
          fontSize: 55,
          fontWeight: 900,
          color: accent,
          transform: `scale(${0.8 + entrance * 0.2})`,
          opacity
        }}
      >
        {scene.stat}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 210,
          left: 80,
          right: 80,
          fontSize: 38,
          lineHeight: 1.4,
          fontWeight: 700,
          textAlign: 'center',
          backgroundColor: '#172033',
          padding: 30,
          borderRadius: 20,
          opacity: activeCaption ? opacity : 0
        }}
      >
        {activeCaption?.text ?? ''}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: 80,
          right: 80,
          height: 8,
          backgroundColor: '#334155',
          borderRadius: 10
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(frame / data.durationInFrames) * 100}%`,
            backgroundColor: accent,
            borderRadius: 10
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
