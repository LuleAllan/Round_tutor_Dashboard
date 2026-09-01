'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import { RTField } from '@/components/RTField';
import { RTLogo } from '@/components/RTLogo';
import { RTNotice } from '@/components/RTNotice';
import { RTThemeToggle } from '@/components/RTThemeToggle';
import { fetchProfile, signInAdmin } from '@/lib/features/action';
import { authErrorCleared, selectAuth } from '@/lib/features/slices/authSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

export default function SignInPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isSigningIn, authError, isAuthenticated } = useAppSelector(selectAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    dispatch(authErrorCleared());

    const result = await dispatch(
      signInAdmin({ email: email.trim(), password }),
    );

    if (signInAdmin.fulfilled.match(result)) {
      // Load the full profile before leaving, so the shell has a name and a
      // headshot on first paint instead of filling them in a beat later.
      await dispatch(fetchProfile());
      router.replace('/dashboard');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex justify-end p-4">
        <RTThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3 text-center">
            <RTLogo size={48} />
            <h1 className="text-2xl font-extrabold tracking-tight">
              RoundTutor Admin
            </h1>
            <p className="text-sm text-(--rt-muted)">
              Sign in with the email address on your administrator account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="rt-card flex flex-col gap-4 p-6">
            {authError ? <RTNotice tone="error">{authError}</RTNotice> : null}

            <RTField
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="admin@roundtutor.app"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <RTField
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <RTButton
              type="submit"
              loading={isSigningIn}
              disabled={!email.trim() || !password}
              className="mt-1 w-full"
            >
              Sign in
            </RTButton>
          </form>
        </div>
      </div>
    </div>
  );
}
