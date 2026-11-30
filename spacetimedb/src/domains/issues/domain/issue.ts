export type IssueStatus = 'open' | 'closed';

export function validateIssue(title: string, description: string) {
  const trimmedTitle = title.trim();
  const trimmedDescription = description.trim();

  if (trimmedTitle.length === 0 || trimmedTitle.length > 120) {
    return {
      valid: false,
      message: 'Enter a title between 1 and 120 characters.',
    } as const;
  }
  if (trimmedDescription.length > 2_000) {
    return {
      valid: false,
      message: 'Use at most 2,000 characters for the description.',
    } as const;
  }

  return {
    valid: true,
    value: { title: trimmedTitle, description: trimmedDescription },
  } as const;
}

export function nextIssueStatus(current: string, requested: IssueStatus) {
  return current === requested ? undefined : requested;
}
