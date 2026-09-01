'use client';

import {
  CircleCheckBig,
  Clock,
  Hourglass,
  RefreshCw,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { RTAvatar } from '@/components/RTAvatar';
import { RTButton } from '@/components/RTButton';
import {
  RTDataTable,
  RTTableCount,
  type RTColumn,
} from '@/components/RTDataTable';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTStatusBadge } from '@/components/RTStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import type { CashRequest } from '@/gql/type';
import { usePayoutPoll } from '@/hooks/use-payout-poll';
import {
  approveCashRequest,
  fetchPendingCashRequests,
  rejectCashRequest,
} from '@/lib/features/action';
import {
  CASH_REQUEST_PAGE_SIZE,
  actionErrorCleared,
  reviewDismissed,
  selectCashRequests,
  selectPendingAmount,
  walletCostOf,
} from '@/lib/features/slices/cashRequestsSlice';
import {
  formatDateTime,
  formatMoney,
  formatNumber,
  formatRelative,
} from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

/** Past this, a request is called out rather than just listed. */
const WAITING_ALERT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

function daysWaiting(createdAt: string): number {
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime())
    ? 0
    : Math.floor((Date.now() - date.getTime()) / DAY_MS);
}

const teacherName = (request: CashRequest) =>
  request.teacher
    ? `${request.teacher.firstName} ${request.teacher.lastName}`
    : 'Unknown teacher';

function SummaryCard({
  label,
  value,
  note,
  icon: Icon,
  tone,
  isLoading,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Wallet;
  tone: string;
  isLoading: boolean;
}) {
  return (
    <Card
      className="gap-2 border-0 py-5 ring-0"
      style={{ backgroundColor: `var(--rt-tint-${tone})` }}
    >
      <CardContent className="flex flex-col gap-2 px-5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex size-9 items-center justify-center rounded-lg bg-card"
            style={{ color: `var(--rt-ink-${tone})` }}
          >
            <Icon aria-hidden size={17} strokeWidth={2.2} />
          </span>
          <span className="text-[13px] font-semibold text-muted-foreground">
            {label}
          </span>
        </div>
        {isLoading ? (
          <Skeleton className="h-8 w-28" />
        ) : (
          <span className="rt-numeric text-[1.6rem] leading-tight font-extrabold tracking-tight">
            {value}
          </span>
        )}
        <span className="text-[12px] text-muted-foreground">{note}</span>
      </CardContent>
    </Card>
  );
}

export default function CashRequestsPage() {
  const dispatch = useAppDispatch();
  const {
    items,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    actioningId,
    actionError,
    lastReviewed,
  } = useAppSelector(selectCashRequests);
  const pendingAmount = useAppSelector(selectPendingAmount);
  const [approving, setApproving] = useState<CashRequest | null>(null);
  const [rejecting, setRejecting] = useState<CashRequest | null>(null);
  const [reason, setReason] = useState('');

  // Follow the transfer the admin just started until it settles.
  usePayoutPoll(lastReviewed?.payout);

  useEffect(() => {
    void dispatch(fetchPendingCashRequests({ limit: CASH_REQUEST_PAGE_SIZE }));
  }, [dispatch]);

  const currency = items[0]?.currency ?? 'UGX';
  const stale = items.filter(
    (request) => daysWaiting(request.createdAt) >= WAITING_ALERT_DAYS,
  ).length;

  const handleApprove = async () => {
    if (!approving) return;
    const result = await dispatch(approveCashRequest(approving.id));
    if (approveCashRequest.fulfilled.match(result)) setApproving(null);
  };

  const handleReject = async () => {
    if (!rejecting || !reason.trim()) return;

    const result = await dispatch(
      rejectCashRequest({ id: rejecting.id, reason: reason.trim() }),
    );

    if (rejectCashRequest.fulfilled.match(result)) {
      setRejecting(null);
      setReason('');
    }
  };

  const payout = lastReviewed?.payout;
  const settling =
    payout?.status === 'PENDING' || payout?.status === 'PROCESSING';

  const queueColumns: RTColumn<CashRequest>[] = [
    {
      key: 'teacher',
      header: 'Teacher',
      cell: (request) => (
        <div className="flex items-start gap-3">
          <RTAvatar
            firstName={request.teacher?.firstName ?? '?'}
            lastName={request.teacher?.lastName ?? '?'}
            size={38}
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-bold">{teacherName(request)}</span>
            <span className="truncate text-[12px] text-muted-foreground">
              {request.teacher?.email ?? '—'}
            </span>
            {request.note ? (
              <span className="mt-1 max-w-xs text-[13px] text-muted-foreground italic">
                “{request.note}”
              </span>
            ) : null}
          </span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'end' as const,
      className: 'rt-numeric text-[15px] font-extrabold',
      cell: (request) => (
        <>
          {formatMoney(request.amount, request.currency)}
          {request.feeAmount > 0 ? (
            <span className="mt-1 block text-[12px] font-normal text-muted-foreground">
              + {formatMoney(request.feeAmount, request.currency)} charge
            </span>
          ) : null}
        </>
      ),
    },
    {
      key: 'phone',
      header: 'Send to',
      cell: (request) => (
        <span className="rt-numeric flex items-center gap-1.5 text-muted-foreground">
          <Smartphone aria-hidden size={14} />
          {request.phoneNumber}
        </span>
      ),
    },
    {
      key: 'waiting',
      header: 'Waiting',
      cell: (request) => {
        const days = daysWaiting(request.createdAt);
        return (
          <>
            {days >= WAITING_ALERT_DAYS ? (
              <Badge className="bg-(--rt-tint-amber) font-bold text-(--rt-ink-amber)">
                <Clock aria-hidden />
                {formatNumber(days)} days
              </Badge>
            ) : (
              <span className="text-muted-foreground">
                {formatRelative(request.createdAt)}
              </span>
            )}
            <span className="mt-1 block text-[12px] text-muted-foreground">
              {formatDateTime(request.createdAt)}
            </span>
          </>
        );
      },
    },
    {
      key: 'review',
      header: 'Review',
      align: 'end' as const,
      cell: (request) => (
        <div className="flex justify-end gap-2">
          <RTButton
            size="sm"
            disabled={Boolean(actioningId) && actioningId !== request.id}
            onClick={() => {
              dispatch(actionErrorCleared());
              setApproving(request);
            }}
          >
            Approve
          </RTButton>
          <RTButton
            size="sm"
            variant="danger"
            disabled={Boolean(actioningId)}
            onClick={() => {
              dispatch(actionErrorCleared());
              setReason('');
              setRejecting(request);
            }}
          >
            Reject
          </RTButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <RTPageHeader
        title="Withdrawals"
        description="Teachers asking to move earnings to mobile money. The money is reserved, not yet debited: approving starts the transfer, and rejecting releases the reservation."
        actions={
          <RTButton
            variant="secondary"
            size="sm"
            loading={isLoading}
            onClick={() =>
              dispatch(
                fetchPendingCashRequests({ limit: CASH_REQUEST_PAGE_SIZE }),
              )
            }
          >
            {isLoading ? null : <RefreshCw size={14} aria-hidden />}
            Refresh
          </RTButton>
        }
      />

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}
      {actionError && !approving && !rejecting ? (
        <RTNotice
          tone="error"
          action={
            <RTButton
              size="sm"
              variant="ghost"
              onClick={() => dispatch(actionErrorCleared())}
            >
              Dismiss
            </RTButton>
          }
        >
          {actionError}
        </RTNotice>
      ) : null}

      {/*
        What happened to the request just reviewed. An approval hands off to
        MarzPay, which confirms out of band, so the transfer keeps its own line
        here while it settles.
      */}
      {lastReviewed ? (
        <Card
          className="gap-3 border-0 py-5 ring-0 md:flex-row md:items-center md:justify-between"
          style={{
            backgroundColor:
              lastReviewed.status === 'REJECTED'
                ? 'var(--rt-tint-violet)'
                : 'var(--rt-tint-mint)',
          }}
        >
          <CardContent className="flex items-start gap-3 px-5">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card"
              style={{
                color:
                  lastReviewed.status === 'REJECTED'
                    ? 'var(--rt-ink-violet)'
                    : 'var(--rt-ink-mint)',
              }}
            >
              <CircleCheckBig aria-hidden size={17} strokeWidth={2.2} />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold">
                {teacherName(lastReviewed)}: {lastReviewed.message}
              </p>
              {payout ? (
                <p className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
                  <span className="rt-numeric">
                    Transfer {payout.reference}
                  </span>
                  <RTStatusBadge status={payout.status} />
                  {settling ? (
                    <span className="flex items-center gap-1.5">
                      <span
                        aria-hidden
                        className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent"
                      />
                      Checking with MarzPay every few seconds
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>
          </CardContent>
          <CardContent className="px-5">
            <RTButton
              size="sm"
              variant="ghost"
              onClick={() => dispatch(reviewDismissed())}
            >
              Dismiss
            </RTButton>
          </CardContent>
        </Card>
      ) : null}

      <section
        aria-label="Queue at a glance"
        className="grid gap-4 sm:grid-cols-3"
      >
        <SummaryCard
          label="Waiting on you"
          value={`${formatNumber(items.length)}${hasMore ? '+' : ''}`}
          note={
            stale
              ? `${formatNumber(stale)} over ${WAITING_ALERT_DAYS} days old`
              : 'Requests to review'
          }
          icon={Hourglass}
          tone={items.length ? 'pink' : 'mint'}
          isLoading={isLoading && !items.length}
        />
        <SummaryCard
          label="Reserved in wallets"
          value={formatMoney(pendingAmount, currency)}
          note="Charges included, not yet debited"
          icon={Wallet}
          tone="violet"
          isLoading={isLoading && !items.length}
        />
        <SummaryCard
          label="Longest wait"
          value={items.length ? formatRelative(items[0].createdAt) : '—'}
          note="Oldest request first"
          icon={Clock}
          tone="amber"
          isLoading={isLoading && !items.length}
        />
      </section>

      <RTDataTable<CashRequest>
        label="Pending withdrawals"
        rows={items}
        rowKey={(request) => request.id}
        isLoading={isLoading}
        columns={queueColumns}
        toolbar={
          <RTTableCount>
            {isLoading && !items.length
              ? 'Loading…'
              : `${formatNumber(items.length)}${hasMore ? '+' : ''} ${items.length === 1 ? 'request' : 'requests'}, oldest first`}
          </RTTableCount>
        }
        empty={{
          title: 'The queue is clear',
          description: 'No teacher is waiting on a withdrawal decision.',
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
                    fetchPendingCashRequests({
                      limit: CASH_REQUEST_PAGE_SIZE,
                      offset: items.length,
                    }),
                  )
                }
              >
                Load more
              </RTButton>
            </div>
          ) : null
        }
      />

      {/*
        Approving sends real money to a phone number, and nothing recalls it, so
        the amount and the destination are repeated before it goes.
      */}
      <RTModal
        open={Boolean(approving)}
        title="Send this withdrawal?"
        onClose={() => setApproving(null)}
      >
        {approving ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 rounded-xl bg-muted p-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] text-muted-foreground">
                  Tutor receives
                </span>
                <span className="rt-numeric text-lg font-extrabold">
                  {formatMoney(approving.amount, approving.currency)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] text-muted-foreground">
                  Transfer charge
                </span>
                <span className="rt-numeric font-bold">
                  {formatMoney(approving.feeAmount, approving.currency)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] text-muted-foreground">
                  Total from wallet
                </span>
                <span className="rt-numeric font-bold">
                  {formatMoney(walletCostOf(approving), approving.currency)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] text-muted-foreground">To</span>
                <span className="rt-numeric font-bold">
                  {approving.phoneNumber}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px] text-muted-foreground">
                  Teacher
                </span>
                <span className="font-bold">{teacherName(approving)}</span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              MarzPay starts the transfer straight away and confirms it a moment
              later, which is when the wallet is debited. It cannot be called
              back, so check the number against the teacher first.
            </p>

            {actionError ? (
              <RTNotice tone="error">{actionError}</RTNotice>
            ) : null}

            <div className="flex justify-end gap-2">
              <RTButton variant="secondary" onClick={() => setApproving(null)}>
                Cancel
              </RTButton>
              <RTButton
                loading={actioningId === approving.id}
                onClick={handleApprove}
              >
                Approve and send
              </RTButton>
            </div>
          </div>
        ) : null}
      </RTModal>

      <RTModal
        open={Boolean(rejecting)}
        title="Reject this withdrawal"
        onClose={() => setRejecting(null)}
      >
        {rejecting ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {teacherName(rejecting)} asked for{' '}
              <span className="rt-numeric font-bold text-foreground">
                {formatMoney(rejecting.amount, rejecting.currency)}
              </span>
              . Rejecting releases the reserved money back to their available
              balance and shows them the reason you give.
            </p>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="rt-reject-reason"
                className="text-[13px] font-semibold"
              >
                Reason, which the teacher reads
              </Label>
              <Textarea
                id="rt-reject-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={4}
                placeholder="e.g. The mobile money number does not match the name on the account."
              />
            </div>

            {actionError ? (
              <RTNotice tone="error">{actionError}</RTNotice>
            ) : null}

            <div className="flex justify-end gap-2">
              <RTButton variant="secondary" onClick={() => setRejecting(null)}>
                Cancel
              </RTButton>
              <RTButton
                variant="danger"
                disabled={!reason.trim()}
                loading={actioningId === rejecting.id}
                onClick={handleReject}
              >
                Reject request
              </RTButton>
            </div>
          </div>
        ) : null}
      </RTModal>
    </>
  );
}
