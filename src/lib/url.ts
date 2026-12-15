import { goto } from '$app/navigation';

/** Swaps the query string in place, so a page's filters can be shared without a navigation */
export const setQuery = (search: string) =>
  goto(`${location.pathname}${search}`, { shallow: true, replace: true, state: {} });
