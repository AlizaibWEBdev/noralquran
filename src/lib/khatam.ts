// The Khatam planner's arithmetic, shared by the page (first render) and its script (every change).
// Days start and end on whole pages of the 15-line IndoPak mushaf, where every page begins with a new ayah,
// and are measured in paras, so 30 days come out as exactly one para a day.

export interface KhatamData {
  pages: [number, number][]; // the first ayah [surah, ayah] of each printed page
  paraPages: number[]; // the page each para starts on
  surahs: [string, string][]; // slug and name of each surah
  counts: number[]; // ayat in each surah
}

export interface Day {
  day: number;
  from: number; // first page
  to: number; // last page
  start: [number, number];
  end: [number, number];
  ayat: number;
  para?: number; // the day is exactly this para
}

export const MAX_DAYS = 365;

export function plan(d: KhatamData, days: number): Day[] {
  const total = d.pages.length;
  const paraPages = [...d.paraPages, total + 1];
  const first = [0];
  d.counts.forEach((n, i) => first.push(first[i] + n));
  const index = ([s, a]: [number, number]) => first[s - 1] + a - 1;
  const at = (x: number) => {
    const p = Math.min(Math.floor(x), 29);
    return Math.round(paraPages[p] + (x - p) * (paraPages[p + 1] - paraPages[p]));
  };
  const starts = Array.from({ length: days }, (_, i) => at((i * 30) / days));
  return starts.map((from, i) => {
    const next = starts[i + 1] ?? total + 1;
    const start = d.pages[from - 1];
    const after = next > total ? null : d.pages[next - 1];
    const end: [number, number] = !after ? [114, d.counts[113]] : after[1] > 1 ? [after[0], after[1] - 1] : [after[0] - 1, d.counts[after[0] - 2]];
    const para = paraPages.indexOf(from);
    return {
      day: i + 1,
      from,
      to: next - 1,
      start,
      end,
      ayat: (after ? index(after) : first[114]) - index(start),
      para: para >= 0 && paraPages[para + 1] === next ? para + 1 : undefined,
    };
  });
}

const ref = (d: KhatamData, [s, a]: [number, number]) => `${d.surahs[s - 1][1]} ${a}`;

// One day of the plan. The date is filled in by the script, which knows the reader's start date.
export function dayHtml(d: KhatamData, x: Day, date = '') {
  const [slug] = d.surahs[x.start[0] - 1];
  const pages = x.from === x.to ? `Page ${x.from}` : `Pages ${x.from}–${x.to}`;
  return `<li class="khatam-day card flex gap-3 p-4" data-day="${x.day}">
  <input type="checkbox" class="mt-1 h-5 w-5 shrink-0" aria-label="Day ${x.day} done">
  <div class="min-w-0 flex-1">
    <p class="flex flex-wrap items-baseline gap-x-2"><span class="font-bold">Day ${x.day}</span><span class="khatam-date text-sm text-muted">${date}</span></p>
    <p class="mt-1"><a href="/surah/${slug}#ayah-${x.start[1]}" class="link">${ref(d, x.start)}</a> to ${ref(d, x.end)}</p>
    <p class="mt-1 text-sm text-muted">${pages} · ${x.ayat} ayat${x.para ? ` · <a href="/para/${x.para}" class="hover:text-accent">Para ${x.para}</a>` : ''}</p>
  </div>
</li>`;
}
