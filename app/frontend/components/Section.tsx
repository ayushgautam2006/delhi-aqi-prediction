export default function Section({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="max-w-6xl mx-auto px-6 md:px-10 py-10 border-t border-ink/10">
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h2 className="font-display text-2xl md:text-[2rem] mb-2">{title}</h2>
      {description && <p className="text-ink-soft text-[15px] max-w-2xl mb-6">{description}</p>}
      {!description && <div className="mb-6" />}
      {children}
    </section>
  );
}
