import { schema } from 'spacetimedb/server';
import { radicals } from './domains/radicals/spacetime/tables';

export const app = schema({ radicals });
