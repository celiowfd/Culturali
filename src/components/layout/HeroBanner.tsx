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
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-pill" style={{ background: 'rgba(201,166,91,.18)', color: '#C9A65B' }}>
            {eyebrow}
          </span>
          <span className="text-[10px] text-muted">Da criação ao impacto</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted mt-2 max-w-2xl">{description}</p>
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {badges.map((badge) => (
              <span key={badge} className="text-[10px] font-semibold px-2.5 py-1 rounded-pill" style={{ background: 'rgba(51,216,238,.15)', color: '#33D8EE' }}>
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
