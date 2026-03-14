// src/renderer/components/ResultCard.tsx
import React, { useState, useEffect } from 'react';
import {
  Paper,
  Box,
  Typography,
  CircularProgress,
  Button,
  Stack,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useGhostOCR } from '../../hooks/useGhostOCR';

const GlassCard = styled(Paper)(({ theme }) => ({
  background: 'rgba(16, 18, 27, 0.85)',
  // backdropFilter: 'blur(12px)',
  border: '1px solid rgba(0, 242, 254, 0.3)',
  // boxShadow: '0 0 20px rgba(0, 0, 0, 0.5), 0 0 10px rgba(0, 242, 254, 0.1)',
  padding: theme.spacing(3),
  color: '#E0E6ED',
  borderRadius: '12px',
  width: '450px',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    // The Neon Top Border
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    background: 'linear-gradient(90deg, transparent, #00F2FE, transparent)',
  },
}));

export default function ResultCard() {
  // 2. Keyboard Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape')
        window.electron.ipcRenderer.sendMessage('close-result');
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const { runOCR, isProcessing } = useGhostOCR();
  const [aiResponse, setAiResponse] = useState('');
  const [img, setImg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for the image data from Main process
    window.electron.ipcRenderer.on('process-image', async (data: any) => {
      setLoading(true);
      console.log('process-image called');
      const { image, rect, scaleFactor, tesseractPath } = data;

      // 1. Crop the image (as defined in Day 3)
      const croppedBase64 = await processCapture(image, rect, scaleFactor);
      setImg(croppedBase64 as string);

      // 2. Run OCR
      const text = await runOCR(
        croppedBase64 as string,
        tesseractPath as string,
      );
      console.log(text);
      setLoading(false);

      // 3. Call AI Service (We'll build this on Day 5)
      if (text) {
        setAiResponse(text);
        // const response = await callGemini(text);
        // setAiResponse(response);
      }
    });
  }, [runOCR]);

  return (
    <GlassCard>
      <Stack spacing={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography
            variant="overline"
            sx={{ color: '#00F2FE', letterSpacing: 2 }}
          >
            GhostWriter AI // {loading ? 'Analyzing' : 'Ready'}
          </Typography>
          {loading && (
            <CircularProgress
              size={18}
              thickness={6}
              sx={{ color: '#00F2FE' }}
            />
          )}
        </Box>

        <Box sx={{ minHeight: '100px', maxHeight: '300px', overflowY: 'auto' }}>
          {loading ? (
            <Typography sx={{ fontStyle: 'italic', opacity: 0.7 }}>
              Consulting the digital ghost...
            </Typography>
          ) : (
            <Typography
              variant="body2"
              sx={{
                fontFamily: '"Fira Code", monospace',
                whiteSpace: 'pre-wrap',
              }}
            >
              {aiResponse || 'No text detected. Try snipping a clearer area.'}
            </Typography>
          )}
        </Box>

        {!loading && (
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button
              size="small"
              variant="outlined"
              color="primary"
              sx={{ borderColor: 'rgba(0, 242, 254, 0.5)' }}
            >
              Explain
            </Button>
            <Button
              size="small"
              variant="contained"
              sx={{ bgcolor: '#00F2FE', color: '#0A0B10' }}
            >
              Copy Fix
            </Button>
          </Stack>
        )}
      </Stack>
    </GlassCard>
  );
}

/**
 * 
 * @param base64FullImage - Full screen capture
 * @param rect - User selection coordinates
 * @param scaleFactor - Device pixel scale factor
 * @returns Promise<string> - The cropped image
 */
export const processCapture = (
  base64FullImage: string,
  rect: any,
  scaleFactor: number,
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      rect.y += 30; // correction
      rect.height += 10;

      // Adjust coordinates for High-DPI screens
      const cropX = rect.x * scaleFactor;
      const cropY = rect.y * scaleFactor;
      const cropW = rect.width * scaleFactor;
      const cropH = rect.height * scaleFactor;

      canvas.width = cropW;
      canvas.height = cropH;

      ctx?.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = base64FullImage;
  });
};
