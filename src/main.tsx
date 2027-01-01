import {createRoot} from 'react-dom/client';
import {StrictMode} from 'react';
import App from './App';
import {GlobalStyle} from './styles/components';
createRoot(document.getElementById('root')!).render(<StrictMode><GlobalStyle/><App/></StrictMode>);
