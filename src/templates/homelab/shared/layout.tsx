import { useId, type ReactNode } from 'react';

// Internal page shells for the homelab templates (not exported from the package).

/** A small centered card on the page background: sign-in and similar one-task screens. */
export const CenteredCard = ({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) => (
  <main className="grid min-h-dvh place-items-center bg-background px-3 py-10 font-sans text-foreground">
    <div className="grid w-full max-w-sm gap-6 rounded-xl border border-border bg-surface-1 p-6 sm:p-8">
      <header className="grid gap-1">
        <h1 className="text-2xl leading-heading font-medium text-heading">{title}</h1>
        {description && <p className="text-fg-3">{description}</p>}
      </header>
      {children}
    </div>
  </main>
);

/** A page with a title and stacked sections: profile, devices, members. */
export const PageShell = ({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) => (
  <main className="min-h-dvh bg-background font-sans text-foreground">
    <div className="grid w-full max-w-3xl gap-6 px-3 py-8 md:mx-auto">
      <header className="grid gap-1">
        <h1 className="text-3xl leading-heading font-medium text-heading">{title}</h1>
        {description && <p className="text-fg-3">{description}</p>}
      </header>
      {children}
    </div>
  </main>
);

/** A titled card inside a page. */
export const Section = ({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-4 rounded-xl border border-border bg-surface-1 p-6">
      <header className="grid gap-1">
        <h2 id={id} className="text-xl leading-heading font-medium text-heading">
          {title}
        </h2>
        {description && <p className="text-fg-3">{description}</p>}
      </header>
      {children}
    </section>
  );
};
