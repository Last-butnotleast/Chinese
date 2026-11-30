export function FieldErrors({ errors, id }: { errors: unknown[]; id: string }) {
  const messages = errors.flatMap(error => {
    if (typeof error === 'string') return [error];
    if (error && typeof error === 'object' && 'message' in error) return [String(error.message)];
    return [];
  });

  return messages.length ? <p id={id} className="field-error">{messages.join(' ')}</p> : null;
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed. Try again.';
}
