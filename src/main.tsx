import {createRoot} from 'react-dom/client';
import {StrictMode} from 'react';
import App from './App';
import LiveApp from './LiveApp';
import {GlobalStyle} from './styles/components';
createRoot(document.getElementById('root')!).render(<StrictMode><GlobalStyle/>{import.meta.env.VITE_APP_MODE==='live'?<LiveApp/>:<App/>}</StrictMode>);
