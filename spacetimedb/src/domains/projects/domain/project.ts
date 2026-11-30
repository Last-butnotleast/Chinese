export const demoProjectId = 'demo';

export function isDemoProject(projectId: string) {
  return projectId === demoProjectId;
}

export function validateProject(projectId: string, name: string) {
  if (projectId.length > 48 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectId)) {
    return {
      valid: false,
      message:
        'Use up to 48 lowercase letters or numbers, separated by hyphens.',
    } as const;
  }

  const trimmedName = name.trim();
  if (trimmedName.length === 0 || trimmedName.length > 80) {
    return {
      valid: false,
      message: 'Enter a project name between 1 and 80 characters.',
    } as const;
  }

  return { valid: true, value: { id: projectId, name: trimmedName } } as const;
}
