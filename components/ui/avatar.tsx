import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

const sizes = { xs: "size-7 text-[11px]", sm: "size-9 text-xs", md: "size-12 text-sm", lg: "size-16 text-lg", xl: "size-24 text-2xl" };

const palettes = [
  "bg-peach text-peach-ink",
  "bg-mint text-mint-ink",
  "bg-lavender text-lavender-ink",
  "bg-butter text-butter-ink",
  "bg-sky text-sky-ink"
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return h;
}

interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: keyof typeof sizes;
  ring?: boolean;
  className?: string;
}

export function Avatar({ name, src, size = "md", ring, className }: AvatarProps) {
  const cls = cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold",
    sizes[size],
    ring && "ring-4 ring-canvas",
    className
  );
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name ?? ""} className={cn(cls, "object-cover")} />;
  }
  return (
    <span className={cn(cls, palettes[hash(name ?? "") % palettes.length])} aria-label={name ?? undefined} role="img">
      {initials(name)}
    </span>
  );
}
