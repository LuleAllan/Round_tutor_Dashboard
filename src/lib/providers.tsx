'use client';

import { ApolloProvider } from '@apollo/client/react';
import { useState } from 'react';
import { Provider } from 'react-redux';

import { apolloClient } from '@/lib/apollo-client';
import { makeStore } from '@/lib/store';

/**
 * One store per browser session. A lazy `useState` initialiser rather than
 * module scope, so nothing leaks between requests if this ever evaluates on
 * the server, and rather than a ref, which must not be read during render.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <ApolloProvider client={apolloClient}>{children}</ApolloProvider>
    </Provider>
  );
}
