import type { ComponentPropsWithoutRef } from "react";

export const Code = ({
  children,
  className = "",
  ...props
}: ComponentPropsWithoutRef<"code">) => {
  return (
    <code {...props} className={className || undefined}>
      {children}
    </code>
  );
};
