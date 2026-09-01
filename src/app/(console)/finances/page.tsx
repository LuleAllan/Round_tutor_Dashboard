'use client';

import {
  ArrowDownToLine,
  Percent,
  Receipt,
  RefreshCw,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import {
  RTDataTable,
  RTTableCount,
  type RTColumn,
} from '@/components/RTDataTable';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTSearchInput } from '@/components/RTSearchInput';
import { RTAvatar } from '@/components/RTAvatar';
import { RTMoneyFlow } from '@/components/finance/RTMoneyFlow';
import { RTOwedCard } from '@/components/finance/RTOwedCard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { TeacherWallet } from '@/gql/type';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  fetchPlatformTotals,
  fetchTeacherWallets,
} from '@/lib/features/action';
import {
  TEACHER_WALLET_PAGE_SIZE,
  platformShareOf,
  selectFinance,
  walletSearchChanged,
} from '@/lib/features/slices/financeSlice';
import { formatMoney, formatNumber } from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

function MoneyCard({
  label,
  amount,
  note,
  icon: Icon,
  tone,
  currency,
  isLoading,
}: {
  label: string;
  amount: number | undefined;
  note: string;
  icon: LucideIcon;
  tone: string;
  currency: string;
  isLoading: boolean;
}) {
  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-1.5 px-4">
        <div className="flex items-center gap-2.5">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: `var(--rt-tint-${tone})`,
              color: `var(--rt-ink-${tone})`,
            }}
          >
            <Icon aria-hidden size={16} strokeWidth={2.2} />
          </span>
          <span className="text-[13px] font-semibold text-muted-foreground">
            {label}
          </span>
        </div>
        {isLoading && amount === undefined ? (
          <Skeleton className="h-7 w-28" />
        ) : (
          <span
            className="rt-numeric text-xl leading-tight font-extrabold tracking-tight"
          >
            {amount === undefined ? '—' : formatMoney(amount, currency)}
          </span>
        )}
        <span className="text-[12px] text-muted-foreground">{note}</span>
      </CardContent>
    </Card>
  );
}

export default function FinancesPage() {
  const dispatch = useAppDispatch();
  const {
    totals,
    totalsError,
    isLoadingTotals,
    wallets,
    hasMore,
    isLoadingWallets,
    isLoadingMore,
    walletsError,
  } = useAppSelector(selectFinance);

  const [term, setTerm] = useState('');
  const debouncedTerm = useDebouncedValue(term.trim());

  const loadTotals = useCallback(
    () => void dispatch(fetchPlatformTotals()),
    [dispatch],
  );
  const loadWallets = useCallback(
    () =>
      void dispatch(
        fetchTeacherWallets({
          limit: TEACHER_WALLET_PAGE_SIZE,
          ...(debouncedTerm ? { search: debouncedTerm } : {}),
        }),
      ),
    [dispatch, debouncedTerm],
  );

  useEffect(() => {
    loadTotals();
  }, [loadTotals]);

  useEffect(() => {
    dispatch(walletSearchChanged(debouncedTerm));
    loadWallets();
  }, [dispatch, debouncedTerm, loadWallets]);

  const isRefreshing = isLoadingTotals || isLoadingWallets;
  const currency = totals?.currency ?? 'UGX';

  const walletColumns: RTColumn<TeacherWallet>[] = [
    {
      key: 'tutor',
      header: 'Tutor',
      cell: (wallet) => (
        <Link
          href={`/tutors/${wallet.teacherId}`}
          className="group flex items-center gap-3"
        >
          <RTAvatar
            firstName={wallet.firstName}
            lastName={wallet.lastName}
            size={36}
          />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-bold group-hover:underline">
              {wallet.firstName} {wallet.lastName}
            </span>
            <span className="truncate text-[12px] text-muted-foreground">
              {wallet.phoneNumber}
            </span>
          </span>
        </Link>
      ),
    },
    {
      key: 'balance',
      header: 'Balance',
      align: 'end' as const,
      className: 'rt-numeric font-extrabold',
      cell: (wallet) => formatMoney(wallet.balance, wallet.currency),
    },
    {
      key: 'reserved',
      header: 'Reserved',
      align: 'end' as const,
      className: 'rt-numeric text-muted-foreground',
      cell: (wallet) =>
        wallet.pendingPayoutAmount > 0
          ? (
              <Badge
                className="rt-numeric font-bold"
                style={{
                  backgroundColor: 'var(--rt-tint-amber)',
                  color: 'var(--rt-ink-amber)',
                }}
              >
                {formatMoney(wallet.pendingPayoutAmount, wallet.currency)}
              </Badge>
            )
          : '—',
    },
    {
      key: 'earned',
      header: 'Earned all time',
      align: 'end' as const,
      className: 'rt-numeric text-muted-foreground',
      cell: (wallet) => formatMoney(wallet.totalEarned, wallet.currency),
    },
    {
      key: 'withdrawn',
      header: 'Withdrawn',
      className: 'w-44',
      cell: (wallet) => {
        // The balance still includes reserved money, so what is missing from
        // it is what has been withdrawn, MarzPay's charges included.
        const withdrawn = Math.max(wallet.totalEarned - wallet.balance, 0);
        const share =
          wallet.totalEarned > 0
            ? Math.round((withdrawn / wallet.totalEarned) * 100)
            : 0;

        return (
          <div
            className="flex items-center gap-2.5"
            title={`${formatMoney(withdrawn, wallet.currency)} withdrawn, charges included`}
          >
            <Progress
              value={share}
              aria-label={`Share of earnings withdrawn by ${wallet.firstName} ${wallet.lastName}`}
              className="h-1.5 flex-1"
            />
            <span className="rt-numeric w-9 text-right text-[12px] text-muted-foreground">
              {share}%
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <RTPageHeader
        title="Finances"
        description="What students have paid, what RoundTutor and MarzPay kept, and what tutors are still owed."
        actions={
          <RTButton
            variant="secondary"
            size="sm"
            loading={isRefreshing}
            onClick={() => {
              loadTotals();
              loadWallets();
            }}
          >
            {isRefreshing ? null : <RefreshCw size={14} aria-hidden />}
            Refresh
          </RTButton>
        }
      />

      {totalsError ? <RTNotice tone="error">{totalsError}</RTNotice> : null}

      <RTOwedCard totals={totals} isLoading={isLoadingTotals} />

      <section
        aria-label="Money"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MoneyCard
          label="Students paid"
          amount={totals?.totalCollected}
          note={
            totals
              ? `${formatNumber(totals.collectionCount)} completed ${totals.collectionCount === 1 ? 'payment' : 'payments'}`
              : 'All-time, fees included'
          }
          icon={Receipt}
          tone="sky"
          currency={currency}
          isLoading={isLoadingTotals}
        />
        <MoneyCard
          label="Credited to tutors"
          amount={totals?.totalTutorEarnings}
          note="Their 70% share, after MarzPay fees"
          icon={Wallet}
          tone="violet"
          currency={currency}
          isLoading={isLoadingTotals}
        />
        <MoneyCard
          label="RoundTutor’s share"
          amount={totals ? platformShareOf(totals) : undefined}
          note="The 30% kept, after MarzPay fees"
          icon={Percent}
          tone="amber"
          currency={currency}
          isLoading={isLoadingTotals}
        />
        <MoneyCard
          label="Paid out"
          amount={totals?.totalWithdrawn}
          note="Delivered withdrawals, failed ones excluded"
          icon={ArrowDownToLine}
          tone="mint"
          currency={currency}
          isLoading={isLoadingTotals}
        />
      </section>

      <RTMoneyFlow totals={totals} isLoading={isLoadingTotals} />

      {walletsError ? <RTNotice tone="error">{walletsError}</RTNotice> : null}

      <RTDataTable<TeacherWallet>
        label="Tutor wallets"
        rows={wallets}
        rowKey={(wallet) => wallet.teacherId}
        isLoading={isLoadingWallets}
        minWidth="56rem"
        columns={walletColumns}
        toolbar={
          <>
            <RTTableCount>
              {isLoadingWallets && !wallets.length
                ? 'Loading…'
                : 'Tutor wallets, largest balance first'}
            </RTTableCount>
            <RTSearchInput
              label="Search tutor wallets"
              placeholder="Name, phone or email"
              value={term}
              onChange={setTerm}
            />
          </>
        }
        empty={{
          title: debouncedTerm
            ? 'No tutor wallet matches that'
            : 'No wallets yet',
          description: debouncedTerm
            ? 'Try part of a name, a phone number or an email.'
            : 'Wallets appear here once tutors start earning.',
        }}
        footer={
          hasMore ? (
            <div className="text-center">
              <RTButton
                variant="secondary"
                size="sm"
                loading={isLoadingMore}
                onClick={() =>
                  dispatch(
                    fetchTeacherWallets({
                      limit: TEACHER_WALLET_PAGE_SIZE,
                      offset: wallets.length,
                      ...(debouncedTerm ? { search: debouncedTerm } : {}),
                    }),
                  )
                }
              >
                Load more wallets
              </RTButton>
            </div>
          ) : null
        }
      />
    </>
  );
}
