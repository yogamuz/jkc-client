const FieldError = ({ C, message }) =>
  message ? (
    <div
      style={{
        marginTop: "4px",
        fontSize: "0.62rem",
        fontWeight: 700,
        color: C.magenta,
        fontFamily: "'Courier New', monospace",
        letterSpacing: "0.5px",
      }}
    >
      ⚠ {message}
    </div>
  ) : null;

export default FieldError;
