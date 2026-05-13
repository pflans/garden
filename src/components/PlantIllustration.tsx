type Props = {
  slug: string | null;
  emoji: string;
  size?: number;
  className?: string;
};

export function PlantIllustration({ slug, emoji, size = 32, className = '' }: Props) {
  if (slug) {
    return (
      <span
        aria-hidden
        className={`inline-block ${className}`}
        style={{
          width: size,
          height: size,
          backgroundColor: 'currentColor',
          WebkitMaskImage: `url(/illustrations/${slug}.svg)`,
          maskImage: `url(/illustrations/${slug}.svg)`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
    );
  }
  return (
    <span aria-hidden className={`inline-flex items-center justify-center ${className}`} style={{ fontSize: size * 0.85 }}>
      {emoji}
    </span>
  );
}
