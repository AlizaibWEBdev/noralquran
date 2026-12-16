let timer = 0;

export function toast(message: string) {
  const el = document.getElementById('toast')!;
  el.textContent = message;
  el.style.opacity = '1';
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.style.opacity = '0'), 2200);
}
