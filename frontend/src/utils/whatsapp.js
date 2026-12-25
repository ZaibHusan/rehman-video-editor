export function cleanPhoneDigits(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone, message = '') {
  const clean = cleanPhoneDigits(phone);
  if (!clean) return undefined;
  const textParam = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${clean}${textParam}`;
}

export function greeting(brand) {
  const name = brand?.shortName || brand?.name;
  return name ? `Hi ${name}!` : 'Hi!';
}

export function getVisitorSessionId() {
  if (typeof window === 'undefined') return 'ssr';
  const key = 'rehman_visitor_sid';
  let sid = window.localStorage.getItem(key);
  if (!sid) {
    sid = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(key, sid);
  }
  return sid;
}

export function scrollToSection(sectionId) {
  if (typeof document === 'undefined') return;
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
