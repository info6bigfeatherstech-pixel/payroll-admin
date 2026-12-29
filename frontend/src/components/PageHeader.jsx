export default function PageHeader({ section, icon: Icon, title, description, children }) {
  return <header className="page-hero">
    <div className="min-w-0">
      <div className="page-kicker">
        {Icon ? <Icon size={14} aria-hidden="true" /> : <span className="size-2 rounded-full bg-[var(--color-accent-dark)]" />}
        {section}
      </div>
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
    </div>
    {children && <div className="page-actions">{children}</div>}
  </header>;
}
