import type { ReactNode } from "react";
import { preload } from "react-dom";

export default function Layout({ children }: { children: ReactNode }) {
  preload("/fonts/literata-latin-opsz-normal.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return <>{children}</>;
}
