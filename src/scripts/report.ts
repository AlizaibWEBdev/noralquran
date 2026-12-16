// "Report a mistake" on an ayah. With PUBLIC_REPORT_URL set (any form service that accepts a JSON POST,
// such as Formspree) the report is sent from the page. Without it, a filled-in email opens.
import { toast } from './toast';

const EMAIL = 'alizaib.web.dev@gmail.com';
const root = document.documentElement;
const dialog = document.getElementById('report') as HTMLDialogElement | null;

if (dialog) {
  const form = dialog.querySelector('form')!;
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const endpoint = submit.dataset.endpoint;
  let ayah: HTMLElement;

  document.addEventListener('click', (e) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>('[data-report]')?.dataset.report;
    if (!key) return;
    ayah = document.querySelector<HTMLElement>(`[data-ayah="${key}"]`)!;
    document.getElementById('report-ayah')!.textContent = ayah.dataset.label!;
    dialog.showModal();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const pages = root.classList.contains('paged');
    const report = {
      ayah: ayah.dataset.ayah!,
      mistake: String(data.get('kind')),
      details: String(data.get('note')).trim(),
      page: location.origin + location.pathname,
      view: pages ? `${root.classList.contains('lines-13') ? 13 : 15}-line pages` : root.classList.contains('script-madinah') ? 'Madinah script' : 'IndoPak script',
    };
    if (!endpoint) {
      const body = Object.entries(report).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\r\n');
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Mistake in ${report.ayah}: ${report.mistake}`)}&body=${encodeURIComponent(body)}`;
      dialog.close();
      return toast(`Send the email that opened, or write to ${EMAIL}`);
    }
    submit.disabled = true;
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(report) });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      dialog.close();
      toast('Thank you. Your report was sent.');
    } catch {
      toast('The report could not be sent. Please try again.');
    } finally {
      submit.disabled = false;
    }
  });
}
