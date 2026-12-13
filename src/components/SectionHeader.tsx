import { useRef, type ReactNode } from "react";
import { usePageReveal } from "@/hooks/usePageReveal";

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
  const root = useRef<HTMLDivElement>(null);
  return as === "h1" ? (
    <PageTitle root={root} label={label} title={title} description={description} id={id} action={action} />
  ) : (
    <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {label && <p className="mb-3 text-sm text-subtle-foreground">{label}</p>}
        <Heading
          id={id}
          className="text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl"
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

/** The h1 variant: same look, plus the page entrance. */
function PageTitle({
  root,
  label,
  title,
  description,
  id,
  action,
}: Omit<SectionHeaderProps, "as"> & { root: React.RefObject<HTMLDivElement | null> }) {
  usePageReveal(root);
  return (
    <div ref={root} className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {label && <p data-reveal className="mb-3 text-sm text-subtle-foreground">{label}</p>}
        <h1 id={id} data-reveal-title className="text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-5xl">
          {title}
        </h1>
        {description && <p data-reveal className="mt-4 text-lg leading-[1.6] text-muted-foreground">{description}</p>}
      </div>
      {action && <div data-reveal className="shrink-0">{action}</div>}
    </div>
  );
}
