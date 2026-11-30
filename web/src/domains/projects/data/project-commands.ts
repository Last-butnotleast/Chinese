import { useReducer } from 'spacetimedb/tanstack';
import { reducers } from '../../../module_bindings/index';

export function useCreateProject() {
  return useReducer(reducers.createProject);
}
