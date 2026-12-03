import type { ComponentPropsWithoutRef } from "react";
import { getHeadingData, withHeadingAnchor } from "./utils";

export function H3({
  children,
  className = "",
  id: explicitId,
  ...props
}: ComponentPropsWithoutRef<"h3">) {
  const {
    children: headingChildren,
    id,
    title,
  } = getHeadingData(children, explicitId);

  return (
    <h3
      {...props}
      id={id}
      data-heading-title={title}
      className={`group relative mt-9 mb-3 scroll-mt-40 text-lg font-semibold tracking-tight ${className}`.trim()}
    >
      {withHeadingAnchor(headingChildren, id)}
    </h3>
  );
}
