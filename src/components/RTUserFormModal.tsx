'use client';

import { useEffect, useMemo, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import { RTField } from '@/components/RTField';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTSelect } from '@/components/RTSelect';
import type {
  AdminUpdateUserInput,
  AdminUser,
  Gender,
  Title,
} from '@/gql/type';
import { fetchSchools, updateAdminUser } from '@/lib/features/action';
import { selectSchools } from '@/lib/features/slices/schoolsSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

type Values = {
  title: Title | '';
  firstName: string;
  lastName: string;
  gender: Gender | '';
  phoneNumber: string;
  email: string;
  /** A registered school's id; empty when the account has none. */
  schoolId: string;
  className: string;
};

const toValues = (user: AdminUser): Values => ({
  title: user.title ?? '',
  firstName: user.firstName,
  lastName: user.lastName,
  gender: user.gender ?? '',
  phoneNumber: user.phoneNumber,
  email: user.email,
  schoolId: user.schoolId ?? '',
  className: user.className,
});

/**
 * Only what changed is sent. The API treats every field as optional, so an
 * untouched phone number is never re-validated or checked for collisions.
 */
function changedFields(user: AdminUser, values: Values): AdminUpdateUserInput {
  const before = toValues(user);
  const input: AdminUpdateUserInput = {};

  if (values.title && values.title !== before.title) input.title = values.title;
  if (values.gender && values.gender !== before.gender) {
    input.gender = values.gender;
  }

  // A school can be switched but not cleared, so an empty pick sends nothing.
  if (values.schoolId && values.schoolId !== before.schoolId) {
    input.schoolId = values.schoolId;
  }

  const textKeys = [
    'firstName',
    'lastName',
    'phoneNumber',
    'email',
    'className',
  ] as const;
  textKeys.forEach((key) => {
    if (values[key].trim() !== before[key]) input[key] = values[key].trim();
  });

  return input;
}

export function RTUserFormModal({
  user,
  onClose,
  onSaved,
}: {
  /** The account being edited; null keeps the dialog shut. */
  user: AdminUser | null;
  onClose: () => void;
  onSaved: (user: AdminUser) => void;
}) {
  const roleLabel = user?.role === 'TEACHER' ? 'teacher' : 'student';

  return (
    <RTModal
      open={Boolean(user)}
      title={user ? `Edit ${roleLabel}` : 'Edit account'}
      onClose={onClose}
    >
      {/*
        Keyed by account, so each opening starts from that account's saved
        values and a cancelled edit never leaks into the next.
      */}
      {user ? (
        <UserForm
          key={user.id}
          user={user}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </RTModal>
  );
}

function UserForm({
  user,
  onClose,
  onSaved,
}: {
  user: AdminUser;
  onClose: () => void;
  onSaved: (user: AdminUser) => void;
}) {
  const dispatch = useAppDispatch();
  const schools = useAppSelector(selectSchools);
  const [values, setValues] = useState<Values>(() => toValues(user));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The school is picked from the registered schools by id. The account's
  // saved school stays an option even before the list loads.
  useEffect(() => {
    void dispatch(fetchSchools({ limit: 500 }));
  }, [dispatch]);

  const schoolOptions = useMemo(() => {
    const nameKey = (name: string) => name.trim().toLowerCase();
    const nameCounts = new Map<string, number>();
    schools.items.forEach(({ name }) => {
      const key = nameKey(name);
      nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
    });

    // One name can belong to schools in two towns; those carry the town.
    const options = schools.items.map(({ id, name, location }) => {
      const isShared = (nameCounts.get(nameKey(name)) ?? 0) > 1;
      return { value: id, label: isShared ? `${name} (${location})` : name };
    });

    const saved = user.school;
    if (saved && !options.some((option) => option.value === saved.id)) {
      options.unshift({ value: saved.id, label: saved.name });
    }
    return options;
  }, [schools.items, user.school]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const input = changedFields(user, values);
    if (Object.keys(input).length === 0) {
      onClose();
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const saved = await dispatch(
        updateAdminUser({ id: user.id, input }),
      ).unwrap();
      onSaved(saved);
    } catch (message) {
      setError(
        typeof message === 'string' ? message : 'Unable to save this account.',
      );
      setIsSaving(false);
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-3">
        <RTSelect
          label="Title"
          value={values.title}
          onValueChange={(title) => set('title', title)}
          placeholder="Not set"
          options={[
            { value: 'MR', label: 'Mr' },
            { value: 'MS', label: 'Ms' },
            { value: 'MRS', label: 'Mrs' },
          ]}
        />
        <RTSelect
          label="Gender"
          value={values.gender}
          onValueChange={(gender) => set('gender', gender)}
          placeholder="Not set"
          options={[
            { value: 'MALE', label: 'Male' },
            { value: 'FEMALE', label: 'Female' },
            { value: 'OTHER', label: 'Other' },
          ]}
        />
        <RTField
          label="First name"
          required
          value={values.firstName}
          onChange={(event) => set('firstName', event.target.value)}
        />
        <RTField
          label="Last name"
          required
          value={values.lastName}
          onChange={(event) => set('lastName', event.target.value)}
        />
      </div>

      <RTField
        label="Phone number"
        type="tel"
        required
        hint="International format, e.g. +256700000000"
        value={values.phoneNumber}
        onChange={(event) => set('phoneNumber', event.target.value)}
      />
      <RTField
        label="Email"
        type="email"
        required
        value={values.email}
        onChange={(event) => set('email', event.target.value)}
      />

      <div className="grid grid-cols-2 gap-3">
        <RTSelect
          label="School"
          value={values.schoolId}
          onValueChange={(schoolId) => set('schoolId', schoolId)}
          placeholder="Choose a school"
          options={schoolOptions}
        />
        <RTField
          label="Class"
          required
          value={values.className}
          onChange={(event) => set('className', event.target.value)}
        />
      </div>

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}

      <div className="flex justify-end gap-2">
        <RTButton variant="secondary" onClick={onClose}>
          Cancel
        </RTButton>
        <RTButton type="submit" loading={isSaving}>
          Save changes
        </RTButton>
      </div>
    </form>
  );
}
