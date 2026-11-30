import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { Dialog, type Dismissible } from '../../../shared/ui/Dialog';
import { FieldErrors, getErrorMessage } from '../../../shared/ui/form-feedback';
import { useCreateIssue } from '../data/issue-commands';
import { newIssueSchema } from './new-issue-form-schema';

type NewIssueDialogProps = Dismissible & { connected: boolean; projectId: string };

export function NewIssueDialog({ connected, projectId, onDismiss }: NewIssueDialogProps) {
  const createIssue = useCreateIssue();
  const [error, setError] = useState<string>();
  const form = useForm({
    defaultValues: { title: '', description: '' },
    validators: { onSubmit: newIssueSchema },
    onSubmit: async ({ value }) => {
      setError(undefined);
      try {
        const issue = newIssueSchema.parse(value);
        await createIssue({ ...issue, projectId });
        onDismiss();
      } catch (cause) {
        setError(getErrorMessage(cause));
      }
    },
  });

  return (
    <Dialog title="New issue" onDismiss={onDismiss}>
      <form
        className="fields"
        onSubmit={event => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <form.Field name="title">
          {field => (
            <div className="field">
              <label htmlFor="issue-title">Title</label>
              <input
                id="issue-title"
                value={field.state.value}
                onChange={event => field.handleChange(event.currentTarget.value)}
                onBlur={field.handleBlur}
                aria-invalid={!field.state.meta.isValid}
                aria-describedby={field.state.meta.isValid ? undefined : 'issue-title-error'}
                data-dialog-focus
              />
              <FieldErrors errors={field.state.meta.errors} id="issue-title-error" />
            </div>
          )}
        </form.Field>
        <form.Field name="description">
          {field => (
            <div className="field">
              <label htmlFor="issue-description">Description <span className="optional">Optional</span></label>
              <textarea
                id="issue-description"
                rows={5}
                value={field.state.value}
                onChange={event => field.handleChange(event.currentTarget.value)}
                onBlur={field.handleBlur}
                aria-invalid={!field.state.meta.isValid}
                aria-describedby={field.state.meta.isValid ? undefined : 'issue-description-error'}
              />
              <FieldErrors errors={field.state.meta.errors} id="issue-description-error" />
            </div>
          )}
        </form.Field>
        {error && <p className="action-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onDismiss}>Cancel</button>
          <form.Subscribe selector={state => state.isSubmitting}>
            {pending => (
              <button type="submit" className="button button-primary" disabled={!connected || pending}>
                {pending ? 'Creating…' : 'Create issue'}
              </button>
            )}
          </form.Subscribe>
        </div>
      </form>
    </Dialog>
  );
}
