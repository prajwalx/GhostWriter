// src/renderer/hooks/useGhostOCR.ts
import { createWorker } from 'tesseract.js';
import { useState } from 'react';

export const useGhostOCR = () => {
  const [ocrText, setOcrText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const runOCR = async (imageBuffer: string, tesseractPath: string) => {
    setIsProcessing(true);
    console.log(tesseractPath);
    console.log('workerPath: ', `${tesseractPath}/v7/worker.min.js`);
    try {
      const worker = await createWorker('eng', 1, {
        // This tells Tesseract to look for the worker script locally
        // You may need to copy these files to your 'assets' or 'public' folder
        // during the build process if using ERB
        workerPath: `${tesseractPath}/v7/worker.min.js`,
        langPath: `${tesseractPath}/v4.0.0`,
        corePath: `${tesseractPath}/v7/tesseract-core.wasm.js`,
      });

      const {
        data: { text },
      } = await worker.recognize(imageBuffer);
      setOcrText(text);
      await worker.terminate();
      return text;
    } catch (err) {
      console.error('OCR Error:', err);
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  return { runOCR, ocrText, isProcessing };
};
