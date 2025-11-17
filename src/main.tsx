import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PublicClientApplication, EventType } from '@azure/msal-browser';
import { msalConfig } from '../authConfig.ts';

const msalInstance = new PublicClientApplication(msalConfig);

// Default to using the first account if no account is active on page load
if (!msalInstance.getActiveAccount() && msalInstance.getAllAccounts().length > 0) {
    // Account selection logic is app dependent. Adjust as needed for different use cases.
    msalInstance.setActiveAccount(msalInstance.getAllAccounts()[0]);
}

// Listen for sign-in event and set active account
msalInstance.addEventCallback((event) => {
    if (
        event.eventType === EventType.LOGIN_SUCCESS &&
        event.payload &&
        (event.payload as any).account
    ) {
        const account = (event.payload as { account: any }).account;
        msalInstance.setActiveAccount(account);
    }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App instance={msalInstance}/>
  </StrictMode>,
)
