import type { ComponentPropsWithoutRef } from "react";
import { getHeadingData, withHeadingAnchor } from "./utils";

export function H2({
  children,
  className = "",
  id: explicitId,
  ...props
}: ComponentPropsWithoutRef<"h2">) {
  const {
    children: headingChildren,
    id,
    title,
  } = getHeadingData(children, explicitId);

  return (
    <h2
      {...props}
      id={id}
      data-heading-title={title}
      className={`group relative mt-12 mb-4 scroll-mt-40 text-xl font-semibold tracking-tight ${className}`.trim()}
    >
      {withHeadingAnchor(headingChildren, id)}
    </h2>
  );
}
