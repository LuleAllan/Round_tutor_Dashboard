'use client';

import { RTUserDirectory } from '@/components/RTUserDirectory';

export default function StudentsPage() {
  return (
    <RTUserDirectory
      role="STUDENT"
      title="Students"
      noun="student"
      description="Everyone who has signed up in the student app."
      emptyDescription="Students appear here once they sign up in the student app."
    />
  );
}
