"use client";

import { useState } from "react";

export function ShareCertificate({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="share">
      <button type="button" className="btn amber" onClick={() => window.print()}>
        Print or save
      </button>
      <button
        type="button"
        className="ghost"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {
            window.prompt("Copy this link", url);
          }
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
