import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { CashRequest, Payout } from '@/gql/type';
import {
  approveCashRequest,
  fetchPayout,
  fetchPendingCashRequests,
  rejectCashRequest,
} from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const CASH_REQUEST_PAGE_SIZE = 20;

type CashRequestsState = {
  items: CashRequest[];
  total: number;
  hasMore: boolean;
  offset: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  /** The request currently being approved or rejected, if any. */
  actioningId: string | null;
  actionError: string | null;
  /** Last request an admin acted on, kept so the result panel can explain it. */
  lastReviewed: CashRequest | null;
  /** Payouts being polled, keyed by reference. */
  payouts: Record<string, Payout>;
  selectedId: string | null;
};

const initialState: CashRequestsState = {
  items: [],
  total: 0,
  hasMore: false,
  offset: 0,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  actioningId: null,
  actionError: null,
  lastReviewed: null,
  payouts: {},
  selectedId: null,
};

const cashRequestsSlice = createSlice({
  name: 'cashRequestsSlice',
  initialState,
  reducers: {
    requestSelected: (state, action: PayloadAction<string | null>) => {
      state.selectedId = action.payload;
      state.actionError = null;
    },
    actionErrorCleared: (state) => {
      state.actionError = null;
    },
    reviewDismissed: (state) => {
      state.lastReviewed = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPendingCashRequests.pending, (state, action) => {
        if ((action.meta.arg.offset ?? 0) > 0) {
          state.isLoadingMore = true;
        } else {
          state.isLoading = true;
        }
        state.error = null;
      })
      .addCase(fetchPendingCashRequests.fulfilled, (state, action) => {
        const { items, offset } = action.payload;
        state.isLoading = false;
        state.isLoadingMore = false;
        state.items = offset > 0 ? [...state.items, ...items] : items;
        state.offset = offset;
        // The query returns a page, not a count, so a full page is the only
        // signal that more may be waiting.
        state.hasMore = items.length === CASH_REQUEST_PAGE_SIZE;
        state.total = state.items.length;
      })
      .addCase(fetchPendingCashRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.isLoadingMore = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load the withdrawal queue.';
      })
      .addCase(fetchPayout.fulfilled, (state, action) => {
        state.payouts[action.payload.reference] = action.payload;

        // Reflect the settled transfer back onto the request it belongs to.
        const owner = state.items.find(
          (item) => item.payout?.reference === action.payload.reference,
        );
        if (owner) owner.payout = action.payload;
        if (state.lastReviewed?.payout?.reference === action.payload.reference) {
          state.lastReviewed.payout = action.payload;
        }
      });

    // Approve and reject differ only in which mutation ran; both remove the
    // request from a queue that, by definition, only holds PENDING rows.
    for (const thunk of [approveCashRequest, rejectCashRequest]) {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.actioningId =
            typeof action.meta.arg === 'string'
              ? action.meta.arg
              : action.meta.arg.id;
          state.actionError = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          const reviewed = action.payload as CashRequest;
          state.actioningId = null;
          state.lastReviewed = reviewed;
          state.items = state.items.filter((item) => item.id !== reviewed.id);
          state.total = state.items.length;
          if (state.selectedId === reviewed.id) state.selectedId = null;
          if (reviewed.payout) {
            state.payouts[reviewed.payout.reference] = reviewed.payout;
          }
        })
        .addCase(thunk.rejected, (state, action) => {
          state.actioningId = null;
          state.actionError =
            (action.payload as string | null) ??
            action.error.message ??
            'That review did not go through.';
        });
    }
  },
});

export const { requestSelected, actionErrorCleared, reviewDismissed } =
  cashRequestsSlice.actions;
export const cashRequestsReducer = cashRequestsSlice.reducer;

export const selectCashRequests = (state: RootState) => state.cashRequests;
export const selectPendingTotal = (state: RootState) =>
  state.cashRequests.items.length;
/** What a request takes from the wallet: the amount sent plus its charge. */
export const walletCostOf = (request: CashRequest) =>
  request.amount + request.feeAmount;
/** Money reserved in teacher wallets, charges included, awaiting a decision. */
export const selectPendingAmount = (state: RootState) =>
  state.cashRequests.items.reduce((sum, item) => sum + walletCostOf(item), 0);
export const selectSelectedRequest = (state: RootState) =>
  state.cashRequests.items.find(
    (item) => item.id === state.cashRequests.selectedId,
  ) ?? null;
