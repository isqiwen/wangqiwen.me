"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type EquationNumberingProps = {
  rootSelector?: string;
  startAt?: number;
};

const AUTO_EQUATION_SELECTOR =
  '[data-equation-id]:not([data-equation-numbering="manual"])';

export function EquationNumbering({
  rootSelector = '[data-equation-root="true"]',
  startAt = 1,
}: EquationNumberingProps) {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;

    const getRoot = () =>
      document.querySelector<HTMLElement>(rootSelector) ?? document.body;

    const applyNumbering = () => {
      const root = getRoot();
      const equations = Array.from(
        root.querySelectorAll<HTMLElement>(AUTO_EQUATION_SELECTOR),
      );

      equations.forEach((equation, index) => {
        const number = startAt + index;
        const label = `(${number})`;

        if (equation.getAttribute("data-equation-number") !== String(number)) {
          equation.setAttribute("data-equation-number", String(number));
        }

        if (equation.getAttribute("data-equation-label") !== label) {
          equation.setAttribute("data-equation-label", label);
        }

        const slot = equation.querySelector<HTMLElement>(
          "[data-equation-label-slot]",
        );

        if (slot && slot.textContent !== label) {
          slot.textContent = label;
        }
      });

      return equations.length;
    };

    const count = applyNumbering();
    if (count === 0) {
      return;
    }

    const scheduleApply = () => {
      cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(applyNumbering);
    };

    const root = getRoot();
    const observer = new MutationObserver(scheduleApply);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "data-equation-id",
        "data-equation-numbering",
      ],
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname, rootSelector, startAt]);

  return null;
}
