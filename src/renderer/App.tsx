import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import SnipWin from './windows/snip-window/Snip';
import { ThemeProvider } from '@mui/material/styles';
import { ghostTheme } from '.';
import ResultCard from './windows/result-window/Result';

export default function App() {
  return (
    <ThemeProvider theme={ghostTheme} defaultMode="dark">
      <Router>
        <Routes>
          <Route path="/snip" element={<SnipWin />} />
          <Route
            path="/result"
            element={
              <ResultCard
                ocrText={undefined}
                aiResponse={undefined}
                loading={false}
              />
            }
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}
