import { useProcedure, useReducer } from 'spacetimedb/tanstack';
import { procedures, reducers } from '../../../module_bindings/index';

export function useCreateIssue() {
  return useReducer(reducers.createIssue);
}

export function useIssueActions() {
  return {
    closeIssue: useReducer(reducers.closeIssue),
    reopenIssue: useReducer(reducers.reopenIssue),
  };
}

export function useScheduleIssueReminder() {
  return useProcedure(procedures.scheduleIssueReminder);
}
