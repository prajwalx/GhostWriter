// src/renderer/SnipWindow.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography } from '@mui/material';
import { Rect } from '../../../shared/types';

const SnipWindow = () => {
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // 1. Mouse Interaction Logic
  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });
    setCurrentPos({ x: e.clientX, y: e.clientY });
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setCurrentPos({ x: e.clientX, y: e.clientY });
  };

  const onMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const rect: Rect = {
      x: Math.min(startPos.x, currentPos.x),
      y: Math.min(startPos.y, currentPos.y),
      width: Math.abs(currentPos.x - startPos.x),
      height: Math.abs(currentPos.y - startPos.y),
    };

    // Only capture if it's a valid drag (avoid accidental clicks)
    if (rect.width > 10 && rect.height > 10) {
      window.electron.ipcRenderer.sendMessage('capture-screen', rect);
    }
  };

  // 2. Keyboard Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape')
        window.electron.ipcRenderer.sendMessage('close-snip');
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  // 3. Styles for the Selection Box
  const selectionStyle = {
    position: 'absolute' as const,
    left: Math.min(startPos.x, currentPos.x),
    top: Math.min(startPos.y, currentPos.y),
    width: Math.abs(currentPos.x - startPos.x),
    height: Math.abs(currentPos.y - startPos.y),
    border: '2px solid #00F2FE', // Electric Cyan
    boxShadow:
      '0 0 15px rgba(0, 242, 254, 0.5), inset 0 0 10px rgba(0, 242, 254, 0.2)',
    backgroundColor: 'transparent',
    pointerEvents: 'none' as const, // Allows clicks to go through to the backdrop
    zIndex: 100,
    display: isDragging ? 'block' : 'none',
    '&::after': {
      // Cyberpunk coordinate label
      content: `"${Math.abs(currentPos.x - startPos.x)}x${Math.abs(currentPos.y - startPos.y)}"`,
      position: 'absolute',
      bottom: -25,
      right: 0,
      color: '#00F2FE',
      fontSize: '10px',
      fontFamily: 'monospace',
      textShadow: '0 0 5px #00F2FE',
    },
  };

  return (
    <Box
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      sx={{
        width: '100vw',
        height: '100vh',
        background: 'rgba(10, 11, 16, 0.4)', // Dim the screen
        cursor: 'crosshair',
        overflow: 'hidden',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      {/* Visual Instruction */}
      {!isDragging && (
        <Typography
          sx={{
            position: 'absolute',
            top: '45%',
            width: '100%',
            textAlign: 'center',
            color: 'rgba(255,255,255,0.3)',
            fontFamily: 'monospace',
            letterSpacing: '2px',
          }}
        >
          [ CLICK & DRAG TO SCAN ]
        </Typography>
      )}

      <Box sx={selectionStyle} />
    </Box>
  );
};

export default SnipWindow;
