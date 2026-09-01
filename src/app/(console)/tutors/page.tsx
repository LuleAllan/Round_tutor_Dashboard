'use client';

import { useEffect } from 'react';

import { RTUserDirectory } from '@/components/RTUserDirectory';
import { fetchTeacherWallets } from '@/lib/features/action';
import { selectTeacherWallets } from '@/lib/features/slices/financeSlice';
import { selectUserList } from '@/lib/features/slices/usersSlice';
import { formatMoney } from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

/**
 * Every registered teacher — including ones who have not created a subject
 * yet, whom the public tutor directory leaves out. The route stays `/tutors`
 * so the profile pages under it, and links into them, keep working.
 */
export default function TeachersPage() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => selectUserList(state, 'TEACHER'));
  const wallets = useAppSelector(selectTeacherWallets);

  const walletByTeacher = new Map(
    wallets.map((wallet) => [wallet.teacherId, wallet]),
  );

  // Balances are fetched for exactly the teachers on screen, and refetched as
  // the page changes. Earnings are admin-only, so they cannot ride on the
  // account list itself without widening what that query means.
  const teacherIds = items.map((teacher) => teacher.id).join(',');
  useEffect(() => {
    if (!teacherIds) return;
    void dispatch(
      fetchTeacherWallets({ teacherIds: teacherIds.split(','), limit: 100 }),
    );
  }, [dispatch, teacherIds]);

  return (
    <RTUserDirectory
      role="TEACHER"
      title="Teachers"
      noun="teacher"
      description="Everyone registered in the teacher app. Open a name for their subjects and lessons."
      emptyDescription="Teachers appear here once they register in the teacher app."
      profileHref={(teacher) => `/tutors/${teacher.id}`}
      extraColumn={{
        header: 'Wallet',
        render: (teacher) => {
          const wallet = walletByTeacher.get(teacher.id);
          return wallet ? (
            <span className="rt-numeric font-bold">
              {formatMoney(wallet.balance, wallet.currency)}
            </span>
          ) : (
            <span className="text-(--rt-muted)">—</span>
          );
        },
      }}
    />
  );
}
