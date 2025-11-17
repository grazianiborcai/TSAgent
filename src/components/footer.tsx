import React from "react";

export const Footer: React.FC = () => (
  <footer className="app-footer bg-muted text-muted-foreground p-4 text-center border-t">
    <span>&copy; {new Date().getFullYear()} Troubleshooting Agent. All rights reserved.</span>
  </footer>
);
