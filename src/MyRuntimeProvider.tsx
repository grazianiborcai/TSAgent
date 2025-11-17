import type { ReactNode } from "react";
import { useMsal } from "@azure/msal-react";
import { getAccessToken } from "./lib/msal-token";
import {
  AssistantRuntimeProvider,
  useLocalRuntime,
  type ChatModelAdapter,
} from "@assistant-ui/react";

function useMsalModelAdapter(): ChatModelAdapter {
  const { instance, accounts } = useMsal();
  return {
    async *run({ messages, abortSignal }) {
    // Ensure messages are in OpenAI format: [{ role: 'user'|'assistant'|'system', content: string }]
    const openAIMessages = messages.map((msg) => ({
      role: msg.role,
      content:
        msg.content.find((part) => part.type === "text") && typeof (msg.content.find((part) => part.type === "text") as any).text === "string"
          ? (msg.content.find((part) => part.type === "text") as { text: string }).text
          : "",
    }));

    // Get access token using msal-react
    let accessToken = "";
    if (instance && accounts && accounts.length > 0) {
      accessToken = await getAccessToken(instance, accounts[0], ["api://717ff7de-e840-41db-bf45-e43dc4f3680e/user_impersonation"]);
    }

    const response = await fetch("https://dtp-dnai-apim-pme.azure-api.net/agentApi/ConversationalAgent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({
        messages: openAIMessages,
        sources: ["TSG", "Cases", "ICM", "Web", "SelfHelp"],
        stream: true,
      }),
      signal: abortSignal,
    });

    if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        if (!response.body) {
            throw new Error("Response body is null.");
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let text = "";
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                console.log('Stream complete');
                break;
            }

            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split('\n\n'); // SSE events are separated by double newlines
            buffer = events.pop() ?? ""; // Keep any incomplete event in the buffer

            for (const eventString of events) {
                if (eventString.trim() === '') continue; // Skip empty strings

                const lines = eventString.split('\n');
                let event = {
                    id: undefined,
                    event: 'message', // Default event type
                    data: '',
                    retry: undefined
                };

                for (const line of lines) {
                    if (line.startsWith('event:')) event.event = line.substring(6).trim();
                    else if (line.startsWith('data:')) event.data += line.substring(5).trim() + '\n';
                }
                event.data = event.data.trim(); // Remove trailing newline from data

                // Process the event
                try {
                  const parsed = JSON.parse(event.data);
                  if (parsed && typeof parsed.Content === "string") {
                  text += parsed.Content;
                  yield {
                    content: [{ type: "text", text }],
                  };
                  }
                } catch (e) {
                  // Optionally handle JSON parse errors
                  console.error("Failed to parse SSE event data:", e);
                }
                // You can dispatch custom events or update UI here based on event.event and event.data
            }
        }
    },
  };
}

export function MyRuntimeProvider({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const runtime = useLocalRuntime(useMsalModelAdapter());
  return (
      <AssistantRuntimeProvider runtime={runtime}>{children}</AssistantRuntimeProvider>
  );
}