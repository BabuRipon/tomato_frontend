import "leaflet/dist/leaflet.css";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from "@react-oauth/google"
import './index.css'
import App from './App.tsx'
import { AppContextProvider } from './context/ApplicationDataContext.tsx'
import { config } from './config/env.js';
import { SocketContextProvider } from "./context/SocketContext.tsx";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={config.googleClientId}>
      <AppContextProvider>
        <SocketContextProvider>
          <App />
        </SocketContextProvider>
      </AppContextProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)
