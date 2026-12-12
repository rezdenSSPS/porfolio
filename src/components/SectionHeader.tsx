import type { ReactNode } from "react";

interface SectionHeaderProps {
  /** Only when it tells the reader something the title does not. */
  label?: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}

/** One heading style for every section: quiet label, medium-weight title, left aligned. */
export function SectionHeader({ label, title, description, id, action, as = "h2" }: SectionHeaderProps) {
  const Heading = as;
  return (
    <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {label && <p className="mb-3 text-sm text-subtle-foreground">{label}</p>}
        <Heading
          id={id}
          className={`font-medium tracking-[-0.02em] text-foreground ${
            as === "h1" ? "text-4xl leading-[1.1] sm:text-5xl" : "text-3xl leading-[1.15] sm:text-4xl"
          }`}
        >
          {title}
        </Heading>
        {description && (
          <p className="mt-4 text-lg leading-[1.6] text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
