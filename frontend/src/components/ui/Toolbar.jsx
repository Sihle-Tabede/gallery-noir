/** Sticky filter bar shown under the site header. Children are filter groups; `count` sits at the end. */
export function Toolbar({ children, count }) {
  return (
    <div className="toolbar">
      <div className="container toolbar__inner">
        <div className="toolbar__groups">{children}</div>
        {count && <p className="toolbar__count" aria-live="polite">{count}</p>}
      </div>
    </div>
  );
}
