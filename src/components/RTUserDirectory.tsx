'use client';

import { Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { RTAvatar } from '@/components/RTAvatar';
import { RTButton } from '@/components/RTButton';
import { RTDataTable, type RTColumn } from '@/components/RTDataTable';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTPagination } from '@/components/RTPagination';
import { RTSearchInput } from '@/components/RTSearchInput';
import { Badge } from '@/components/ui/badge';
import { RTUserFormModal } from '@/components/RTUserFormModal';
import type { AdminUser, ManagedRole } from '@/gql/type';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { deleteAdminUser, fetchAdminUsers } from '@/lib/features/action';
import {
  USER_PAGE_SIZE,
  selectUserList,
} from '@/lib/features/slices/usersSlice';
import {
  formatDate,
  formatRelative,
  schoolName,
  tutorName,
} from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

type Props = {
  role: ManagedRole;
  title: string;
  description: string;
  /** Singular noun for counts and prompts: "teacher", "student". */
  noun: string;
  /** Where a name links to, when the role has a profile page. */
  profileHref?: (user: AdminUser) => string;
  /** One role-specific column, such as a teacher's wallet balance. */
  extraColumn?: { header: string; render: (user: AdminUser) => ReactNode };
  emptyDescription: string;
};

/**
 * The account list behind both the Teachers and Students pages: searchable,
 * paged, and with edit and delete on every row.
 */
export function RTUserDirectory({
  role,
  title,
  description,
  noun,
  profileHref,
  extraColumn,
  emptyDescription,
}: Props) {
  const dispatch = useAppDispatch();
  const { items, total, isLoading, error } = useAppSelector((state) =>
    selectUserList(state, role),
  );
  const [term, setTerm] = useState('');
  const debouncedTerm = useDebouncedValue(term.trim());
  // The page is remembered against the search it was chosen under, so a new
  // search starts again from the first page — page 3 of everyone is rarely
  // page 3 of the matches.
  const [paging, setPaging] = useState({ search: '', page: 0 });
  const page = paging.search === debouncedTerm ? paging.page : 0;
  const setPage = useCallback(
    (next: number) => setPaging({ search: debouncedTerm, page: next }),
    [debouncedTerm],
  );
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(
    (pageIndex: number, search: string) =>
      dispatch(
        fetchAdminUsers({
          role,
          limit: USER_PAGE_SIZE,
          offset: pageIndex * USER_PAGE_SIZE,
          ...(search ? { search } : {}),
        }),
      ),
    [dispatch, role],
  );

  useEffect(() => {
    void load(page, debouncedTerm);
  }, [load, page, debouncedTerm]);

  const pageCount = Math.ceil(total / USER_PAGE_SIZE);

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { message } = await dispatch(
        deleteAdminUser({ id: deleting.id, role }),
      ).unwrap();
      setDeleting(null);
      setNotice(message);
      // Refill the page so it does not sit a row short, and step back if the
      // last row of the last page just went.
      const nextPage = items.length === 1 && page > 0 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      else void load(page, debouncedTerm);
    } catch (message) {
      setDeleteError(
        typeof message === 'string'
          ? message
          : 'Unable to delete this account.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: RTColumn<AdminUser>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: (user) => (
        <div className="flex items-center gap-3">
          <RTAvatar
            firstName={user.firstName}
            lastName={user.lastName}
            headshotUrl={user.headshotUrl}
            size={36}
          />
          {profileHref ? (
            <Link
              href={profileHref(user)}
              className="font-bold hover:text-primary hover:underline"
            >
              {tutorName(user)}
            </Link>
          ) : (
            <span className="font-bold">{tutorName(user)}</span>
          )}
        </div>
      ),
    },
    {
      key: 'school',
      header: 'School',
      cell: (user) => (
        <div className="flex w-48 items-center gap-2">
          <span className="truncate">{schoolName(user)}</span>
          <Badge variant="secondary" className="shrink-0">
            {user.className}
          </Badge>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      // A fixed width rather than a cap: the pair has to truncate so the row
      // always leaves room for the actions at the end.
      cell: (user) => (
        <div className="flex w-[16rem] items-center gap-1.5">
          <Badge variant="outline" className="rt-numeric shrink-0">
            <Phone aria-hidden />
            {user.phoneNumber}
          </Badge>
          <Badge
            variant="outline"
            className="min-w-0 flex-1"
            title={user.email}
          >
            <Mail aria-hidden className="shrink-0" />
            <span className="truncate">{user.email}</span>
          </Badge>
        </div>
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      className: 'text-muted-foreground',
      cell: (user) => (
        <span title={formatDate(user.createdAt)}>
          {formatRelative(user.createdAt)}
        </span>
      ),
    },
    ...(extraColumn
      ? [
          {
            key: 'extra',
            header: extraColumn.header,
            cell: extraColumn.render,
          } satisfies RTColumn<AdminUser>,
        ]
      : []),
    {
      key: 'actions',
      header: 'Actions',
      align: 'end' as const,
      cell: (user) => (
        <div className="flex justify-end gap-2">
          <RTButton
            variant="secondary"
            size="sm"
            onClick={() => setEditing(user)}
          >
            <Pencil size={14} aria-hidden />
            Edit
          </RTButton>
          <RTButton
            variant="danger"
            size="sm"
            onClick={() => {
              setDeleteError(null);
              setDeleting(user);
            }}
          >
            <Trash2 size={14} aria-hidden />
            Delete
          </RTButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <RTPageHeader
        title={title}
        description={description}
        actions={
          <div className="w-[16rem] shrink-0">
            <RTSearchInput
              label={`Search ${noun}s`}
              placeholder="Name, email or school"
              value={term}
              onChange={setTerm}
            />
          </div>
        }
      />

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}
      {notice ? (
        <RTNotice
          tone="success"
          action={
            <RTButton variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </RTButton>
          }
        >
          {notice}
        </RTNotice>
      ) : null}

      <RTDataTable<AdminUser>
        label={title}
        rows={items}
        rowKey={(user) => user.id}
        isLoading={isLoading}
        minWidth="60rem"
        columns={columns}
        empty={{
          title: debouncedTerm ? `No ${noun} matches that` : `No ${noun}s yet`,
          description: debouncedTerm
            ? 'Try part of a name, a phone number, an email or a school.'
            : emptyDescription,
        }}
        footer={
          pageCount > 1 ? (
            <RTPagination
              page={page}
              pageCount={pageCount}
              onChange={setPage}
              disabled={isLoading}
              label={`${noun}s`}
            />
          ) : null
        }
      />

      <RTUserFormModal
        user={editing}
        onClose={() => setEditing(null)}
        onSaved={(user) => {
          setEditing(null);
          setNotice(`${tutorName(user)} was updated.`);
        }}
      />

      <RTModal
        open={Boolean(deleting)}
        title={`Delete this ${noun}?`}
        onClose={() => setDeleting(null)}
      >
        {deleting ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-(--rt-muted)">
              <span className="font-bold text-rt-text">
                {tutorName(deleting)}
              </span>{' '}
              ({deleting.email}) will be removed for good and can no longer sign
              in.{' '}
              {role === 'TEACHER'
                ? 'Their subjects and lessons go with them.'
                : 'Their likes, views and feedback go with them.'}{' '}
              An account with payment history cannot be deleted, to keep the
              money records intact — edit it instead.
            </p>

            {deleteError ? (
              <RTNotice tone="error">{deleteError}</RTNotice>
            ) : null}

            <div className="flex justify-end gap-2">
              <RTButton variant="secondary" onClick={() => setDeleting(null)}>
                Cancel
              </RTButton>
              <RTButton
                variant="danger"
                loading={isDeleting}
                onClick={handleDelete}
              >
                Delete for good
              </RTButton>
            </div>
          </div>
        ) : null}
      </RTModal>
    </>
  );
}
