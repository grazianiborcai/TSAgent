import React, { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";

export const UserImage: React.FC = () => {
  const { instance, accounts } = useMsal();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!accounts || accounts.length === 0) return;
      try {
        let response;
        try {
          response = await instance.acquireTokenSilent({
            account: accounts[0],
            scopes: ["User.Read"]
          });
        } catch (silentError) {
          // If silent fails, try interactive
          response = await instance.acquireTokenPopup({
            account: accounts[0],
            scopes: ["User.Read"]
          });
        }
        const token = response.accessToken;
        // Fetch user photo
        const graphResponse = await fetch(
          "https://graph.microsoft.com/v1.0/me/photo/$value",
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        if (graphResponse.ok) {
          const blob = await graphResponse.blob();
          setImageUrl(URL.createObjectURL(blob));
        }
        // Fetch user displayName
        const userResponse = await fetch(
          "https://graph.microsoft.com/v1.0/me",
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        if (userResponse.ok) {
          const userData = await userResponse.json();
          setDisplayName(userData.displayName || null);
        }
      } catch (e) {
        setImageUrl(null);
        setDisplayName(null);
      }
    };
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts, instance]);

  return (
    <div className="flex items-center gap-2">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt="User"
          className="w-10 h-10 rounded-full object-cover border-2 border-primary shadow"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-primary-foreground">
          ?
        </div>
      )}
      {displayName && (
        <span className="font-medium text-primary-foreground whitespace-nowrap max-w-[160px] truncate">{displayName}</span>
      )}
    </div>
  );
};
