import { RTAppShell } from '@/components/RTAppShell';
import { RTAuthGate } from '@/components/RTAuthGate';

export default function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RTAuthGate>
      <RTAppShell>{children}</RTAppShell>
    </RTAuthGate>
  );
}
