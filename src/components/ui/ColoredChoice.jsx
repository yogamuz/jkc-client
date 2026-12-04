const ColoredChoice = ({ label, color, checked, onChange, disabled, name, type = "checkbox", size = 16 }) => (
  <label className="inline-flex items-center gap-1.5">
    <input type={type} name={name} className="peer sr-only" checked={checked} disabled={disabled} onChange={onChange} />
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-full border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:opacity-50"
      style={{ width: size, height: size, borderColor: color, background: checked ? color : "transparent" }}
    />
    {label}
  </label>
);

export default ColoredChoice;
