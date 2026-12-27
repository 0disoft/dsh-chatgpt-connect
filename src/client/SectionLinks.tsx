export function SectionLinks({
  label,
  links,
}: {
  label: string;
  links: ([string, string] | false)[];
}) {
  return (
    <nav className="cg-section-links" aria-label={label}>
      {links.map((link) => {
        if (!link) return null;
        const [selector, text] = link;
        return (
          <button
            type="button"
            key={selector}
            onClick={(event) => {
              const target = event.currentTarget
                .closest(".cgpc")
                ?.querySelector<HTMLElement>(selector);
              if (!target) return;
              target.tabIndex = -1;
              target.focus({ preventScroll: true });
              target.scrollIntoView({ block: "start" });
            }}
          >
            {text}
          </button>
        );
      })}
    </nav>
  );
}
