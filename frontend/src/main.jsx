import { MotionConfig } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';

import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces';
import './styles/index.css';
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
