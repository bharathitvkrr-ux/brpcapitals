type PageHeroProps = {
  eyebrow?: string;
  title: string;
  secondaryTitle?: string;
  text: string;
};

export default function PageHero({
  eyebrow,
  title,
  secondaryTitle,
  text,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {secondaryTitle && (
          <h2 className="page-hero-secondary-title" lang="ta">
            {secondaryTitle}
          </h2>
        )}
        <p>{text}</p>
      </div>
    </section>
  );
}
