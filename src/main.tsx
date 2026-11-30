import { createRoot } from 'react-dom/client';
import { CssBaseline } from '@mui/material';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <>
    <CssBaseline />
    <App />
  </>
);
