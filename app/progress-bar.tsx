"use client";

import { AppProgressBar } from "next-nprogress-bar";

export default function ProgressBar() {
  return (
    <AppProgressBar
      color="var(--accent)"
      height="2px"
      options={{ showSpinner: false }}
    />
  );
}
