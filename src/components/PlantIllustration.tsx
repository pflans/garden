type Props = {
  slug: string | null;
  emoji: string;
  size?: number;
  className?: string;
};

export function PlantIllustration({ slug, emoji, size = 32, className = '' }: Props) {
  if (slug) {
    return (
      <img
        src={`/illustrations/${slug}.svg`}
        alt=""
        width={size}
        height={size}
        className={className}
        style={{ color: 'currentColor' }}
      />
    );
  }
  return (
    <span aria-hidden className={`inline-flex items-center justify-center ${className}`} style={{ fontSize: size * 0.85 }}>
      {emoji}
    </span>
  );
}
