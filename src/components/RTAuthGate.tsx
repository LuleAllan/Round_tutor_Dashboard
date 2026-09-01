'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { RTSkeleton } from '@/components/RTSkeleton';
import { fetchProfile, restoreSession } from '@/lib/features/action';
import { selectAuth } from '@/lib/features/slices/authSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

/**
 * Every console route sits behind this. It reads the stored token, then asks
 * `me` whether it is still valid and still an admin's — the token itself is
 * never trusted for the role, since an account can be demoted after the token
 * was issued. The real enforcement is server-side on each admin resolver.
 */
export function RTAuthGate({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isRestoring, isAuthenticated, accessToken } =
    useAppSelector(selectAuth);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    void dispatch(restoreSession())
      .unwrap()
      .then(() => dispatch(fetchProfile()))
      .catch(() => undefined);
  }, [dispatch]);

  useEffect(() => {
    if (!isRestoring && !isAuthenticated) router.replace('/sign-in');
  }, [isRestoring, isAuthenticated, accessToken, router]);

  if (isRestoring || (!isAuthenticated && accessToken)) {
    return (
      <div className="flex min-h-dvh flex-col gap-4 p-8">
        <RTSkeleton className="h-8 w-48" />
        <RTSkeleton className="h-4 w-72" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <RTSkeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
        <span className="sr-only">Restoring your session…</span>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}
