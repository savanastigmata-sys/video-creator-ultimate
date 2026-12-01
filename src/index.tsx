import React from 'react';
import { registerRoot } from 'remotion';
import { Composition } from 'remotion';
import { Video } from './Video';
import data from './data.json';

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="NYXShort"
      component={Video}
      durationInFrames={data.durationInFrames}
      fps={data.fps}
      width={1080}
      height={1920}
      defaultProps={{ data }}
    />
  );
};

registerRoot(RemotionRoot);
