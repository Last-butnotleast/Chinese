import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { Dialog, type Dismissible } from '../../../shared/ui/Dialog';
import { FieldErrors, getErrorMessage } from '../../../shared/ui/form-feedback';
import { useCreateProject } from '../data/project-commands';
import { newProjectSchema } from './new-project-form-schema';

type ProjectDialogProps = Dismissible & { connected: boolean; onCreated: (projectId: string) => void };

export function NewProjectDialog({ connected, onCreated, onDismiss }: ProjectDialogProps) {
  const createProject = useCreateProject();
  const [error, setError] = useState<string>();
  const form = useForm({
    defaultValues: { name: '', projectId: '' },
    validators: { onSubmit: newProjectSchema },
    onSubmit: async ({ value }) => {
      setError(undefined);
      try {
        const project = newProjectSchema.parse(value);
        await createProject(project);
        onCreated(project.projectId);
      } catch (cause) {
        setError(getErrorMessage(cause));
      }
    },
  });

  return (
    <Dialog title="New project" onDismiss={onDismiss}>
      <p className="dialog-intro">Projects you create are private to your account.</p>
      <form
        className="fields"
        onSubmit={event => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <form.Field name="name">
          {field => (
            <div className="field">
              <label htmlFor="project-name">Project name</label>
              <input
                id="project-name"
                value={field.state.value}
                onChange={event => field.handleChange(event.currentTarget.value)}
                onBlur={field.handleBlur}
                aria-invalid={!field.state.meta.isValid}
                aria-describedby={field.state.meta.isValid ? undefined : 'project-name-error'}
                data-dialog-focus
              />
              <FieldErrors errors={field.state.meta.errors} id="project-name-error" />
            </div>
          )}
        </form.Field>
        <form.Field name="projectId">
          {field => (
            <div className="field">
              <label htmlFor="project-id">Project ID</label>
              <input
                id="project-id"
                value={field.state.value}
                onChange={event => field.handleChange(event.currentTarget.value)}
                onBlur={field.handleBlur}
                aria-invalid={!field.state.meta.isValid}
                aria-describedby={field.state.meta.isValid ? undefined : 'project-id-error'}
                autoCapitalize="none"
                spellCheck={false}
              />
              <FieldErrors errors={field.state.meta.errors} id="project-id-error" />
            </div>
          )}
        </form.Field>
        {error && <p className="action-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onDismiss}>Cancel</button>
          <form.Subscribe selector={state => state.isSubmitting}>
            {pending => (
              <button type="submit" className="button button-primary" disabled={!connected || pending}>
                {pending ? 'Saving…' : 'Save project'}
              </button>
            )}
          </form.Subscribe>
        </div>
      </form>
    </Dialog>
  );
}
