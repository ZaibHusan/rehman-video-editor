import { useSelector } from 'react-redux';
import './Toast.css';

export default function Toast() {
  const toast = useSelector((s) => s.auth.toast);
  if (!toast) return null;

  return (
    <div className={`adm-toast adm-toast--${toast.type || 'success'}`} role="status">
      {toast.message}
    </div>
  );
}
