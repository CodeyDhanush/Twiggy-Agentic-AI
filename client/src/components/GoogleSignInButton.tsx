import React, { useEffect, useRef } from "react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with";
              shape?: "pill" | "rectangular";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

interface Props {
  clientId: string;
  onCredential: (credential: string) => void;
  text?: "signin_with" | "signup_with" | "continue_with";
}

export const GoogleSignInButton: React.FC<Props> = ({
  clientId,
  onCredential,
  text = "continue_with",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  useEffect(() => {
    let cancelled = false;

    const mountButton = () => {
      if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;
      containerRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (res) => {
          if (res?.credential) callbackRef.current(res.credential);
        },
      });
      const maxWidth = Math.min(312, Math.max(200, Math.floor((containerRef.current.clientWidth || 260) - 4)));
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        text,
        shape: "pill",
        width: maxWidth,
      });
    };

    const existing = document.getElementById("google-gsi-script") as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.id) mountButton();
      else existing.addEventListener("load", mountButton, { once: true });
    } else {
      const script = document.createElement("script");
      script.id = "google-gsi-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = mountButton;
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, text]);

  return <div ref={containerRef} className="w-full max-w-full overflow-hidden flex justify-center min-h-[40px]" />;
};
