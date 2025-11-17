import type { IPublicClientApplication, AccountInfo } from "@azure/msal-browser";

export async function getAccessToken(
  instance: IPublicClientApplication,
  account: AccountInfo,
  scopes: string[] = ["api://717ff7de-e840-41db-bf45-e43dc4f3680e/user_impersonation"]
) {
  try {
    // Try silent first
    return (
      await instance.acquireTokenSilent({
        account,
        scopes,
      })
    ).accessToken;
  } catch {
    // Fallback to interactive
    return (
      await instance.acquireTokenPopup({
        account,
        scopes,
      })
    ).accessToken;
  }
}
