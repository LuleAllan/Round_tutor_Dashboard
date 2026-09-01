import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { PlatformTotals, TeacherWallet } from '@/gql/type';
import { fetchPlatformTotals, fetchTeacherWallets } from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const TEACHER_WALLET_PAGE_SIZE = 20;

type FinanceState = {
  totals: PlatformTotals | null;
  totalsError: string | null;
  isLoadingTotals: boolean;
  wallets: TeacherWallet[];
  hasMore: boolean;
  offset: number;
  isLoadingWallets: boolean;
  isLoadingMore: boolean;
  walletsError: string | null;
  search: string;
};

const initialState: FinanceState = {
  totals: null,
  totalsError: null,
  isLoadingTotals: false,
  wallets: [],
  hasMore: false,
  offset: 0,
  isLoadingWallets: false,
  isLoadingMore: false,
  walletsError: null,
  search: '',
};

const financeSlice = createSlice({
  name: 'financeSlice',
  initialState,
  reducers: {
    walletSearchChanged: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlatformTotals.pending, (state) => {
        state.isLoadingTotals = true;
        state.totalsError = null;
      })
      .addCase(fetchPlatformTotals.fulfilled, (state, action) => {
        state.isLoadingTotals = false;
        state.totals = action.payload;
      })
      .addCase(fetchPlatformTotals.rejected, (state, action) => {
        state.isLoadingTotals = false;
        state.totalsError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load the platform totals.';
      })
      .addCase(fetchTeacherWallets.pending, (state, action) => {
        if ((action.meta.arg.offset ?? 0) > 0) {
          state.isLoadingMore = true;
        } else {
          state.isLoadingWallets = true;
        }
        state.walletsError = null;
      })
      .addCase(fetchTeacherWallets.fulfilled, (state, action) => {
        const { items, offset } = action.payload;
        state.isLoadingWallets = false;
        state.isLoadingMore = false;
        state.wallets = offset > 0 ? [...state.wallets, ...items] : items;
        state.offset = offset;
        // The query returns a page, not a count, so a full page is the only
        // signal that more may be waiting.
        state.hasMore = items.length === TEACHER_WALLET_PAGE_SIZE;
      })
      .addCase(fetchTeacherWallets.rejected, (state, action) => {
        state.isLoadingWallets = false;
        state.isLoadingMore = false;
        state.walletsError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load the tutor wallets.';
      });
  },
});

export const { walletSearchChanged } = financeSlice.actions;
export const financeReducer = financeSlice.reducer;

export const selectFinance = (state: RootState) => state.finance;
export const selectPlatformTotals = (state: RootState) => state.finance.totals;
/** What RoundTutor keeps: takings less MarzPay's cut and the tutors' share. */
export const platformShareOf = (totals: PlatformTotals) =>
  totals.totalCollected - totals.totalFees - totals.totalTutorEarnings;

export const selectTeacherWallets = (state: RootState) => state.finance.wallets;

/**
 * What the merchant wallet has to be able to cover, less what is already on its
 * way out. A tutor's reserved withdrawal has left their spendable balance but
 * has not left the platform until the transfer settles.
 */
export const selectSpendableWalletTotal = (state: RootState) =>
  state.finance.wallets.reduce(
    (sum, wallet) => sum + (wallet.balance - wallet.pendingPayoutAmount),
    0,
  );
