import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import icon from '../../assets/icon.svg';
import SnipWin from './windows/snip-window/Snip';
import { ThemeProvider } from '@mui/material/styles';
import Button from "@mui/material/Button";
import { ghostTheme } from '.';

function Hello() {
  return (
    <div>
      <div className="Hello">
        <img width="200" alt="icon" src={icon} />
      </div>
      <h1>GhostWriter</h1>
      <div className="Hello">
        <a
          href="https://electron-react-boilerplate.js.org/"
          target="_blank"
          rel="noreferrer"
        >
          <Button variant="contained" >
            <span role="img" aria-label="books">
              📚
            </span>
            Read our docs
          </Button>
        </a>
        <a
          href="https://github.com/sponsors/electron-react-boilerplate"
          target="_blank"
          rel="noreferrer"
        >
          <Button variant="contained" >
            <span role="img" aria-label="folded hands">
              🙏
            </span>
            Donate
          </Button>
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={ghostTheme} defaultMode='dark'>
    <Router>
      <Routes>
        <Route path="/snip" element={<SnipWin />} />
        <Route path="/" element={<Hello />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}
