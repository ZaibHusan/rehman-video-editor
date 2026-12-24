import './PageRouteSkeleton.css';

export default function PageRouteSkeleton() {
  return (
    <div className="route-skeleton">
      <div className="route-skeleton__nav" />
      <div className="route-skeleton__hero container">
        <div className="route-skeleton__col">
          <div className="route-skeleton__pill" />
          <div className="route-skeleton__line route-skeleton__line--lg" />
          <div className="route-skeleton__line route-skeleton__line--md" />
          <div className="route-skeleton__btns" />
        </div>
        <div className="route-skeleton__phones" />
      </div>
    </div>
  );
}
