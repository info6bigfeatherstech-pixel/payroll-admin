export default function WorkspacePicker({ label, items, active, onChange, disabled }) {
  return <nav aria-label={label} className="page-tabs">
    {items.map((title, index) => (
      <button key={title} type="button" disabled={disabled} aria-pressed={active === index}
        onClick={() => onChange(index)}>
        {title}
      </button>
    ))}
  </nav>;
}
