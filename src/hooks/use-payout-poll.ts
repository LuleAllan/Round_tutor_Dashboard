'use client';

import { useEffect } from 'react';

import type { Payout } from '@/gql/type';
import { fetchPayout } from '@/lib/features/action';
import { useAppDispatch } from '@/lib/hooks';

const POLL_INTERVAL_MS = 5000;
const MAX_ATTEMPTS = 24; // Two minutes, then the admin can refresh by hand.

/**
 * MarzPay confirms a transfer out of band, so an approved request sits at
 * PROCESSING until the webhook lands. Polling `payout` also reconciles against
 * MarzPay directly, so a late webhook does not leave the row stuck.
 */
export function usePayoutPoll(payout: Payout | null | undefined) {
  const dispatch = useAppDispatch();
  const reference = payout?.reference;
  const status = payout?.status;
  const settled = status !== 'PENDING' && status !== 'PROCESSING';

  useEffect(() => {
    if (!reference || settled) return;

    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > MAX_ATTEMPTS) {
        clearInterval(timer);
        return;
      }
      void dispatch(fetchPayout({ reference }));
    }, POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [dispatch, reference, settled]);
}
