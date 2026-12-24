import './AdminSkeleton.css';

export default function AdminSkeleton() {
  return (
    <div className="adm-sk">
      <div className="adm-sk__kpis">
        <div className="adm-sk__box" />
        <div className="adm-sk__box" />
        <div className="adm-sk__box" />
        <div className="adm-sk__box" />
      </div>
      <div className="adm-sk__panel" />
    </div>
  );
}
