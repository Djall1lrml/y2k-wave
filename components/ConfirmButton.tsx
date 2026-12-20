"use client";

// Submits a server action after a browser confirm prompt.
export default function ConfirmButton({
  action,
  fields,
  message,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string>;
  message: string;
  label: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className="btn ghost" style={{ padding: "4px 0", border: 0, color: "#b00000" }}>
        {label}
      </button>
    </form>
  );
}
