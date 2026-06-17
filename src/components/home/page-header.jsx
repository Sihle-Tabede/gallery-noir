export function PageHeader({ eyebrow, title, description }) {
  return (
    <header className="page-header section--divider">
      <div className="container container--wide page-header__inner">
        <p className="eyebrow page-header__eyebrow">
          {eyebrow}
        </p>
        <h1 className="page-header__title">
          {title}
        </h1>
        {description && (
          <p className="page-header__description">
            {description}
          </p>
        )}
      </div>
    </header>
  );
}