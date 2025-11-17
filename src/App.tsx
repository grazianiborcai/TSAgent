import './App.css'
import { MyRuntimeProvider } from './MyRuntimeProvider';
import { Thread } from "./components/thread";
import { Header } from "./components/header";
import { Footer } from "./components/footer";
import { MsalProvider, MsalAuthenticationTemplate } from '@azure/msal-react';
import type { IPublicClientApplication } from "@azure/msal-browser";
import { InteractionType } from "@azure/msal-browser";

interface AppProps {
  instance: IPublicClientApplication;
}

import type { AuthError } from "@azure/msal-browser";
import { ThreadList } from './components/thread-list';

function ErrorComponent({ error }: { error: AuthError | null }) {
    return <p>An Error Occurred: {error ? error.message : "Unknown error"}</p>;
}

function LoadingComponent() {
    return <p>Authentication in progress...</p>;
}

function App ({instance}: AppProps) {

    const authRequest = {
        scopes: ["openid", "profile"]
    };
  return (
    <MsalProvider instance={instance}>
    <MsalAuthenticationTemplate 
            interactionType={InteractionType.Popup} 
            authenticationRequest={authRequest} 
            errorComponent={ErrorComponent} 
            loadingComponent={LoadingComponent}
        >
    <MyRuntimeProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-row min-h-0">
          <div className="w-full max-w-xs flex-shrink-0 border-r bg-muted/40 overflow-y-auto">
            <ThreadList />
          </div>
          <div className="flex-1 min-w-0 overflow-y-auto">
            <Thread />
          </div>
        </main>
        <Footer />
      </div>
    </MyRuntimeProvider>
    </MsalAuthenticationTemplate>
    </MsalProvider>
  );
}

export default App
