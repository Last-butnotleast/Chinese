import { useSpacetimeDBQuery } from 'spacetimedb/tanstack';
import { tables } from '../../../module_bindings/index';

export function useVisibleProjects() {
  return useSpacetimeDBQuery(tables.visibleProjects);
}
