// wrapper for global shortcuts
// OS specific logic can be added here

import { globalShortcut } from 'electron';

export const registerGlobalShortcut = (keyCombo: string, callback: () => void) => {
  // Unregister first to avoid double-binding during hot-reloads
  globalShortcut.unregister(keyCombo);
  
  const isRegistered = globalShortcut.register(keyCombo, () => {
    callback();
  });

  if (!isRegistered) {
    console.error(`Failed to register shortcut: ${keyCombo}`);
  }
};