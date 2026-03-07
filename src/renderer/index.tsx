import { createRoot } from 'react-dom/client';
import { createTheme } from '@mui/material/styles';
import App from './App';

const container = document.getElementById('root') as HTMLElement;
if(container){
  const root = createRoot(container);
  root.render(<App />);
}


// calling IPC exposed from preload script
window.electron?.ipcRenderer.once('ipc-example', (arg) => {
  // eslint-disable-next-line no-console
  console.log(arg);
});
window.electron?.ipcRenderer.sendMessage('ipc-example', ['ping']);

export const ghostTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00F2FE', // Electric Cyan
    },
    secondary: {
      main: '#FF0055', // Neon Magenta
    },
    background: {
      default: '#0A0B10',
      paper: 'rgba(16, 18, 27, 0.8)',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0, // Angular geometry
          textTransform: 'none',
          boxShadow: '0 0 5px #00F2FE',
          '&:hover': {
            boxShadow: '0 0 15px #00F2FE',
          },
        },
      },
    },
  },
});