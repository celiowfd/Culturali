interface HeroBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
  badges?: string[];
}

export function HeroBanner({ eyebrow = 'PALCO & FOMENTO', title, description, badges = [] }: HeroBannerProps) {
  return (
    <section className="glass rounded-card p-6 mb-5 relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-label text-label-sm px-md py-xs rounded-pill" style={{ background: 'rgba(201,166,91,.18)', color: '#F4C66D' }}>
            {eyebrow}
          </span>
          <span className="font-body text-label-sm text-secondary-text">Da criação ao impacto</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted mt-2 max-w-2xl">{description}</p>
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {badges.map((badge) => (
              <span key={badge} className="font-label text-label-sm px-md py-xs rounded-pill" style={{ background: 'rgba(0,255,255,.15)', color: '#00FFFF' }}>
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
