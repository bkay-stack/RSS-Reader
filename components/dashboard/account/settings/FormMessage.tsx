type FormMessageProps = { error: string | null; success: string | null };

// The result of the last save: a red error or a green success.
export default function FormMessage({ error, success }: FormMessageProps) {
  if (error) {
    return (
      <p
        role="alert"
        className="rise-in rounded-md border border-error bg-error/10 p-3 text-xs text-error">
        {error}
      </p>
    );
  }

  if (success) {
    return (
      <p
        role="status"
        className="rise-in rounded-md border border-success bg-success/10 p-3 text-xs text-success">
        {success}
      </p>
    );
  }

  return null;
}
