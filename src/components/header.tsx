
import { TroubleshootingAgentIcon } from "./troubleshooting-agent-icon";
import { UserImage } from "./user-image";

export const Header: React.FC = () => (
  <header className="app-header bg-primary text-primary-foreground p-4 shadow flex items-center gap-3 relative">
    <TroubleshootingAgentIcon className="w-8 h-8" />
     <div className="flex items-baseline gap-2">
       <h1 className="text-xl font-bold leading-tight">Troubleshooting Agent</h1>
       <span className="text-sm font-semibold text-indigo-200 tracking-wide ml-2">Playground</span>
     </div>
    <div className="absolute right-4 top-1/2 -translate-y-1/2">
      <UserImage />
    </div>
  </header>
);
