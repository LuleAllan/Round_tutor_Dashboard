import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { apiOrigin } from '@/lib/features/utils/auth';
import { initials } from '@/lib/features/utils/format';

/** Headshots come back as `/uploads/profiles/...`, relative to the API host. */
function toAbsolute(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith('http') ? url : `${apiOrigin}${url}`;
}

/**
 * shadcn's `Avatar` at any pixel size. Initials stand in until the photo loads,
 * or for good when there is none, on the brand's soft pink.
 */
export function RTAvatar({
  firstName,
  lastName,
  headshotUrl,
  size = 40,
}: {
  firstName: string;
  lastName: string;
  headshotUrl?: string | null;
  size?: number;
}) {
  const source = toAbsolute(headshotUrl);

  return (
    <Avatar style={{ width: size, height: size }} className="shrink-0">
      {source ? <AvatarImage src={source} alt="" /> : null}
      <AvatarFallback
        style={{ fontSize: Math.round(size * 0.36) }}
        className="bg-[var(--rt-accent)] font-bold text-[var(--rt-accent-ink)]"
      >
        {initials(firstName, lastName)}
      </AvatarFallback>
    </Avatar>
  );
}
