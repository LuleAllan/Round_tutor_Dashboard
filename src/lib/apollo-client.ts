import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';

import { getAccessToken, graphqlUrl } from '@/lib/features/utils/auth';

const httpLink = new HttpLink({ uri: graphqlUrl });

const authLink = new SetContextLink((previousContext) => {
  const accessToken = getAccessToken();

  return {
    headers: {
      ...previousContext.headers,
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : undefined),
    },
  };
});

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache({
    typePolicies: {
      // Payouts and payments are keyed by `reference`, not `id`, so the cache
      // would otherwise treat every fetch as a new object.
      Payout: { keyFields: ['reference'] },
      Query: {
        fields: {
          // Paged lists are re-fetched per filter combination rather than
          // merged; the admin lists are small and always freshly filtered.
          pendingCashRequests: { keyArgs: false, merge: false },
        },
      },
    },
  }),
  link: authLink.concat(httpLink),
});
