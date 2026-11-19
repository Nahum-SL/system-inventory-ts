import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
// animation
import { AnimatePresence, MotionConfig, motion } from "motion/react";
// util
import { cn } from "@/shared/lib/utils";

interface AccordionItemProps {
  /** Stable id; links the trigger with its panel (aria-controls / aria-labelledby). */
  id: string;
  open: boolean;
  onToggle: () => void;
  /** Left side of the trigger (name, count…). Phrasing content only: it lives inside a <button>. */
  title: ReactNode;
  /** Right side of the trigger; wraps below the title on narrow screens. Phrasing content only. */
  aside?: ReactNode;
  children: ReactNode;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/** Controlled disclosure item, so a parent can implement "expand all / collapse all". */
export default function AccordionItem({
  id,
  open,
  onToggle,
  title,
  aside,
  children,
  headingLevel = 3,
  className,
}: AccordionItemProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  return (
    <MotionConfig reducedMotion="user">
      <div className={className}>
        <Heading>
          <button
            id={triggerId}
            type="button"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={onToggle}
            className={cn(
              "flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-2",
              "px-4 py-3.5 text-left sm:px-5 sm:py-4",
              "transition-colors hover:bg-slate-50 dark:hover:bg-gray-800/60",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500",
            )}
          >
            <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <ChevronRight
                size={16}
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-amber-600 transition-transform duration-200 dark:text-amber-400",
                  open && "rotate-90",
                )}
              />
              {title}
            </span>
            {aside}
          </button>
        </Heading>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="panel"
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="overflow-hidden"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
