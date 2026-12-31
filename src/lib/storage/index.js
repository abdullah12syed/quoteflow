import { createLocalStorageAdapter } from './localStorageAdapter.js';

/**
 * Active Data Store
 * To plug in Supabase or Firebase later, implement the adapter contract
 * from `./adapter.js` and swap the line below.
 */
export const dataStore = createLocalStorageAdapter();
