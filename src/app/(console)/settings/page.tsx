'use client';

import { useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import { RTField } from '@/components/RTField';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTSkeleton } from '@/components/RTSkeleton';
import type { UserProfile } from '@/gql/type';
import {
  changeAdminPassword,
  fetchHealth,
  fetchProfile,
  updateAdminProfile,
} from '@/lib/features/action';
import {
  noticesCleared,
  selectProfile,
} from '@/lib/features/slices/profileSlice';
import { graphqlUrl } from '@/lib/features/utils/auth';
import { formatDateTime } from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const {
    profile,
    isLoading,
    error,
    isSaving,
    saveError,
    savedMessage,
    isChangingPassword,
    passwordError,
    passwordMessage,
    health,
    healthError,
  } = useAppSelector(selectProfile);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [syncedProfile, setSyncedProfile] = useState<UserProfile | null>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    void dispatch(fetchProfile());
    void dispatch(fetchHealth());
    return () => {
      dispatch(noticesCleared());
    };
  }, [dispatch]);

  // Seed the form from whatever the server last told us, and re-seed after a
  // save. React's own "adjusting state when a prop changes" pattern: doing it
  // during render rather than in an effect avoids a pass of stale fields.
  // Redux hands back a new object only when the profile actually changed, so
  // this settles in one extra render and never loops.
  if (profile && profile !== syncedProfile) {
    setSyncedProfile(profile);
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setEmail(profile.email);
    setPhoneNumber(profile.phoneNumber);
  }

  // The server demands the current password before it will move the sign-in
  // number or the address reset codes go to, so the field only appears then.
  const contactChanged =
    Boolean(profile) &&
    (email !== profile?.email || phoneNumber !== profile?.phoneNumber);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile) return;

    void dispatch(
      updateAdminProfile({
        ...(firstName !== profile.firstName ? { firstName } : {}),
        ...(lastName !== profile.lastName ? { lastName } : {}),
        ...(email !== profile.email ? { email } : {}),
        ...(phoneNumber !== profile.phoneNumber ? { phoneNumber } : {}),
        ...(contactChanged ? { currentPassword } : {}),
      }),
    );
    setCurrentPassword('');
  };

  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (passwordsMismatch) return;

    const result = await dispatch(
      changeAdminPassword({ currentPassword: oldPassword, newPassword }),
    );

    if (changeAdminPassword.fulfilled.match(result)) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <>
      <RTPageHeader
        title="Settings"
        description="Your administrator account and the API this console is talking to."
      />

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rt-card p-6" aria-label="Your details">
          <h2 className="mb-4 text-base font-bold">Your details</h2>

          {isLoading && !profile ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }, (_, index) => (
                <RTSkeleton key={index} className="h-10" />
              ))}
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              {saveError ? <RTNotice tone="error">{saveError}</RTNotice> : null}
              {savedMessage ? (
                <RTNotice tone="success">{savedMessage}</RTNotice>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <RTField
                  label="First name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  autoComplete="given-name"
                />
                <RTField
                  label="Last name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  autoComplete="family-name"
                />
              </div>

              <RTField
                label="Email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                hint="Your sign-in credential, and where password reset codes are sent."
              />

              <RTField
                label="Phone number"
                type="tel"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
                autoComplete="tel"
                hint="Contact number on the account. The mobile apps sign in with this; the console signs in with your email."
              />

              {contactChanged ? (
                <RTField
                  label="Current password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  autoComplete="current-password"
                  hint="Required to change your email or phone number."
                  required
                />
              ) : null}

              <RTButton
                type="submit"
                loading={isSaving}
                disabled={contactChanged && !currentPassword}
                className="self-start"
              >
                Save changes
              </RTButton>
            </form>
          )}
        </section>

        <section className="rt-card p-6" aria-label="Password">
          <h2 className="mb-4 text-base font-bold">Change password</h2>

          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            {passwordError ? (
              <RTNotice tone="error">{passwordError}</RTNotice>
            ) : null}
            {passwordMessage ? (
              <RTNotice tone="success">{passwordMessage}</RTNotice>
            ) : null}

            <RTField
              label="Current password"
              type="password"
              value={oldPassword}
              onChange={(event) => setOldPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
            <RTField
              label="New password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
            <RTField
              label="Confirm new password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              error={passwordsMismatch ? 'These do not match.' : null}
              required
            />

            <RTButton
              type="submit"
              loading={isChangingPassword}
              disabled={
                !oldPassword || !newPassword || passwordsMismatch
              }
              className="self-start"
            >
              Change password
            </RTButton>
          </form>
        </section>
      </div>

      <section className="rt-card p-6" aria-label="Connection">
        <h2 className="mb-4 text-base font-bold">Connection</h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <dt className="text-[12px] font-semibold tracking-wide text-[var(--rt-muted)] uppercase">
              GraphQL endpoint
            </dt>
            <dd className="rt-numeric text-sm break-all">{graphqlUrl}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-[12px] font-semibold tracking-wide text-[var(--rt-muted)] uppercase">
              API status
            </dt>
            <dd className="text-sm">
              {healthError ? (
                <span className="font-semibold text-[#b91c1c]">
                  Unreachable
                </span>
              ) : health ? (
                <span className="font-semibold text-[#15803d]">
                  {health.status}
                </span>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-[12px] font-semibold tracking-wide text-[var(--rt-muted)] uppercase">
              Last checked
            </dt>
            <dd className="text-sm">
              {health ? formatDateTime(health.timestamp) : '—'}
            </dd>
          </div>
        </dl>
        {healthError ? (
          <p className="mt-4 text-[13px] text-[var(--rt-muted)]">
            {healthError}
          </p>
        ) : null}
      </section>

      <section className="rt-card p-6" aria-label="Role note">
        <h2 className="mb-2 text-base font-bold">What this console can do</h2>
        <p className="text-sm text-[var(--rt-muted)]">
          The API exposes three admin-only operations —{' '}
          <span className="rt-numeric">pendingCashRequests</span>,{' '}
          <span className="rt-numeric">approveCashRequest</span> and{' '}
          <span className="rt-numeric">rejectCashRequest</span>. Tutors and
          lessons are read through the same queries the student app uses, which
          an admin token is allowed to call. There is no query for listing
          students or for platform-wide revenue yet, so those figures are not
          shown rather than guessed at.
        </p>
      </section>
    </>
  );
}
