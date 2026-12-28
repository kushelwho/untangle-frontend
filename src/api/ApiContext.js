import { createContext, useContext } from 'react';
import { groups, expenses, balances, settlements } from './client';

/** Group screens read their API from here, so the demo can swap in sample data. */
export const ApiContext = createContext({ groups, expenses, balances, settlements });

export function useApi() {
  return useContext(ApiContext);
}
