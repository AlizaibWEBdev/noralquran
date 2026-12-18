// The zakat calculator pages: one calculator, a page for each thing people search for, each with its own guide.
// Hadith cited here were checked against their collections; the methods are common opinions, not rulings.

export const GOLD_NISAB_G = 87.48; // 20 mithqal of gold
export const SILVER_NISAB_G = 612.36; // 200 dirhams of silver
const TROY_OUNCE_G = 31.1034768;

export interface MetalPrices { gold: number; silver: number; date: string } // USD per gram of pure metal

let prices: Promise<MetalPrices | null> | undefined;
// Gold and silver prices at build time, so the page works even if the live price cannot be fetched in the browser.
export function buildPrices() {
  return (prices ??= (async () => {
    try {
      const get = async (sym: string) => {
        const r = await fetch(`https://api.gold-api.com/price/${sym}`, { signal: AbortSignal.timeout(10000) });
        const j = await r.json();
        if (!(j.price > 0)) throw new Error('no price');
        return { perGram: j.price / TROY_OUNCE_G, date: String(j.updatedAt).slice(0, 10) };
      };
      const [g, s] = await Promise.all([get('XAU'), get('XAG')]);
      return { gold: g.perGram, silver: s.perGram, date: g.date };
    } catch {
      return null;
    }
  })());
}

export type Focus = 'all' | 'retirement' | 'stocks' | 'crypto' | 'fitr';

interface Section { h: string; p: string[] }
export interface ZakatPage {
  slug: string; // the page is /<slug>-calculator
  focus: Focus;
  short: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: Section[];
  faq: { q: string; a: string }[];
}

const NISAB = `The nisab is the least amount of wealth on which zakat is due. The Prophet ﷺ set it at 200 dirhams of silver or 20 dinars of gold, held for a full year, with a fortieth (2.5%) payable (Sunan Abi Dawud 1573; Sahih al-Bukhari 1447). Today that is about ${GOLD_NISAB_G} grams of gold or ${SILVER_NISAB_G} grams of silver.`;
const SCHOLAR = 'This calculator follows common opinions and explains its method, but it is not a fatwa. Where scholars differ it lets you choose, and you should ask a scholar you trust about your own situation.';

export const ZAKAT_PAGES: ZakatPage[] = [
  {
    slug: 'zakat',
    focus: 'all',
    short: 'Zakat Calculator',
    title: 'Zakat Calculator – Cash, Gold, Stocks, Crypto & 401(k) in USD',
    description: 'Free zakat calculator in US dollars with live gold and silver prices: cash, gold, silver, stocks, crypto, 401(k) and IRA, business assets and debts, with the nisab and 2.5% worked out.',
    h1: 'Zakat Calculator',
    intro: 'Enter what you own on your zakat date, in US dollars. The calculator checks it against the nisab using today\'s gold and silver prices and shows the zakat due, with a breakdown.',
    sections: [
      { h: 'How zakat is calculated', p: [NISAB, 'Add up the zakatable wealth you own on your zakat date: cash, bank balances, gold and silver, investments, crypto, business stock and money owed to you that you expect to get back. Take away debts you have to pay now. If what is left is at or above the nisab, and you have held at least the nisab for a lunar year, 2.5% of it is due.'] },
      { h: 'Gold or silver nisab?', p: ['Both are from the hadith, but silver is now worth far less than gold, so the silver nisab is much lower and brings more people into paying zakat. Many scholars and US zakat organisations recommend the silver nisab for cash and mixed wealth because it is better for the poor. Others use gold because it is closer to the value the nisab had at the time of the Prophet ﷺ. The calculator lets you choose.'] },
      { h: 'What is not zakatable', p: ['Your home, car, furniture, clothes, tools for work and other things for personal use are not zakatable, whatever their value. Neither is property you rent out, though the rent you have saved counts as cash. Scholars differ on gold and silver jewellery that is worn: the Hanafi school counts it, the other schools do not.'] },
      { h: 'Who receives zakat', p: ['Surah At-Tawbah 9:60 names the eight groups: the poor, the needy, those who collect zakat, those whose hearts are to be reconciled, freeing captives, those in debt, in the cause of Allah, and the stranded traveller.'] },
    ],
    faq: [
      { q: 'What is the nisab for zakat today?', a: `${GOLD_NISAB_G} grams of gold or ${SILVER_NISAB_G} grams of silver. The calculator above shows its value in US dollars at today's price.` },
      { q: 'Is zakat 2.5%?', a: 'Yes, on cash, gold, silver, investments and trade goods. If you keep your zakat year by the Gregorian calendar, which is 11 days longer than the lunar year, some scholars advise 2.577% instead.' },
      { q: 'Do I deduct my mortgage from zakat?', a: 'Most contemporary scholars deduct only what is due now, such as this month\'s payment, and not the whole loan.' },
      { q: 'When should I pay zakat?', a: 'When a lunar year has passed since your wealth first reached the nisab. Many people choose a fixed date, often in Ramadan, and calculate every year on that day.' },
    ],
  },
  {
    slug: '401k-zakat',
    focus: 'retirement',
    short: '401(k) Zakat Calculator',
    title: '401(k) & IRA Zakat Calculator – How to Pay Zakat on Retirement',
    description: 'Calculate zakat on a 401(k), IRA or Roth IRA: on the full balance, or on what you could withdraw after the 10% penalty and tax. The scholarly views explained in plain English.',
    h1: '401(k) and IRA Zakat Calculator',
    intro: 'Scholars differ on zakat on retirement accounts, because you own the money but cannot freely take it out before 59½ without a penalty. Choose the method you follow below and the calculator does the rest.',
    sections: [
      { h: 'The three common views', p: [
        'Full balance: you own the vested balance, so zakat is due on all of it every year. This is the most cautious view.',
        'What you could take out: zakat is due only on what you would receive if you withdrew today, after the 10% early-withdrawal penalty and income tax. Many US scholars hold this view, and it is the calculator\'s default.',
        'Not until you can take it: since the money is out of reach, zakat is due only once you can withdraw it freely. Some who hold this view say to pay for one year when you receive it.',
      ] },
      { h: 'An example', p: ['A $100,000 401(k) balance, owner aged 40, 22% income tax. On the full balance the zakat is $2,500. After the 10% penalty and 22% tax, $68,000 could be withdrawn, and the zakat on that is $1,700.'] },
      { h: 'Roth IRA, employer match and loans', p: ['Roth IRA contributions (not earnings) can be taken out at any time without tax or penalty, so many scholars count at least the contributions in full. An employer match that has not yet vested is not yours, so leave it out. If you have borrowed from your 401(k), count only the balance left in the account.', NISAB] },
    ],
    faq: [
      { q: 'Do I pay zakat on my 401(k) every year?', a: 'On the first two views, yes, each year on your zakat date. On the third, only when you can withdraw the money.' },
      { q: 'Is zakat due on a 401(k) if I am over 59½?', a: 'Yes, by all three views, because the money is now within your reach. There is no penalty to deduct, only the tax you would pay on withdrawal.' },
      { q: 'What about the stocks inside my 401(k)?', a: 'Some scholars allow paying zakat only on the zakatable part of long-term stock funds, about 30% of their value. The stock zakat calculator explains this method.' },
    ],
  },
  {
    slug: 'stock-zakat',
    focus: 'stocks',
    short: 'Stock Zakat Calculator',
    title: 'Stock Zakat Calculator – Zakat on Shares, ETFs & Mutual Funds',
    description: 'How to calculate zakat on stocks, ETFs and mutual funds: full market value for shares you trade, or the zakatable part (about 30%) of long-term holdings. Free calculator in USD.',
    h1: 'Zakat on Stocks, ETFs and Mutual Funds',
    intro: 'How zakat is worked out on shares depends on why you hold them. Enter shares you trade and shares you hold for the long term separately, and choose the method for the long-term ones.',
    sections: [
      { h: 'Shares you trade', p: ['Shares bought to sell for a profit are trade goods, so zakat is 2.5% of their full market value on your zakat date. This includes shares you plan to sell within the year.'] },
      { h: 'Shares you hold for the long term', p: [
        'Many contemporary scholars say a long-term shareholder owes zakat only on their share of the company\'s zakatable assets: its cash, money owed to it and stock for sale, not its buildings and machinery. That can be worked out from the company\'s balance sheet.',
        'When that is not practical, as with index funds holding hundreds of companies, a common estimate is about 30% of the market value. Other scholars say to pay on the full market value to be safe. The calculator offers both.',
      ] },
      { h: 'An example', p: ['$20,000 in a long-term index fund. On the full value the zakat is $500. Using the 30% estimate, $6,000 is zakatable and the zakat is $150. Dividends you have received are cash and count in full.', NISAB] },
    ],
    faq: [
      { q: 'Is zakat due on stocks?', a: 'Yes. Shares are wealth that you own, so they count towards the nisab and zakat.' },
      { q: 'Do I pay zakat on stocks that have fallen in value?', a: 'Zakat is on the value on your zakat date, not on what you paid. If they are worth less, the zakat is less.' },
      { q: 'Is zakat due on non-halal stocks?', a: 'Scholars advise selling shares in companies whose main business is unlawful and giving away the impure part of any gain. Zakat is still worked out on what you own.' },
    ],
  },
  {
    slug: 'crypto-zakat',
    focus: 'crypto',
    short: 'Crypto Zakat Calculator',
    title: 'Crypto Zakat Calculator – Zakat on Bitcoin, Ethereum & Crypto',
    description: 'Calculate zakat on Bitcoin, Ethereum, stablecoins and other crypto in US dollars: market value on your zakat date, plus cash and other wealth, against the gold or silver nisab.',
    h1: 'Crypto Zakat Calculator',
    intro: 'Contemporary scholars who accept cryptocurrency as wealth treat it like cash or trade goods: 2.5% of its market value on your zakat date, added to your other zakatable wealth.',
    sections: [
      { h: 'How to value your crypto', p: ['Use the market price in US dollars on your zakat date, for every coin and token you own, including those on exchanges and in your own wallets. Stablecoins count at their dollar value. Coins you have staked count, along with the rewards you have received.'] },
      { h: 'Coins you cannot reach', p: ['Crypto on a failed exchange or in a wallet whose keys are lost is not within your reach. Most scholars say zakat is not due on it until you get it back, and some then say to pay for one year.'] },
      { h: 'An example', p: ['On your zakat date you hold 0.5 BTC worth $25,000 and $2,000 of USDC, with $3,000 in the bank. Your zakatable wealth is $30,000, which is above the nisab, so the zakat is $750.', NISAB] },
    ],
    faq: [
      { q: 'Is zakat due on Bitcoin?', a: 'Yes, according to the scholars who accept it as wealth: 2.5% of its value on your zakat date, if your total wealth reaches the nisab.' },
      { q: 'Do I pay zakat on crypto I am holding long term?', a: 'Yes. Unlike shares, a coin has no company assets behind it, so the full market value is used.' },
      { q: 'Can I pay zakat in crypto?', a: 'Many scholars allow it if the recipient can use it, but most zakat organisations ask for cash.' },
    ],
  },
  {
    slug: 'zakat-al-fitr',
    focus: 'fitr',
    short: 'Zakat al-Fitr Calculator',
    title: 'Zakat al-Fitr Calculator – Fitrana for Your Family',
    description: 'Calculate Zakat al-Fitr (fitrana) for your whole family: the number of people times the amount per person, with who has to pay it, how much, and the deadline before Eid prayer.',
    h1: 'Zakat al-Fitr (Fitrana) Calculator',
    intro: 'Zakat al-Fitr is paid at the end of Ramadan for every member of the family, young and old. Enter the number of people and the amount per person announced by your mosque.',
    sections: [
      { h: 'Who pays and how much', p: ['The Prophet ﷺ made it due on every Muslim, male or female, young or old: one sa\' of dates or barley, about three kilograms, to be paid before people go out to the Eid prayer (Sahih al-Bukhari 1503). The head of the household pays for the family members they support, including children.', 'The Hanafi school allows paying its value in money, which is what most US mosques collect. They announce an amount per person each Ramadan based on local food prices, so use that figure.'] },
      { h: 'When to pay', p: ['Before the Eid prayer, and many give it a day or two earlier so it reaches the poor in time for Eid. Paid after the prayer it counts only as ordinary charity.'] },
    ],
    faq: [
      { q: 'How much is Zakat al-Fitr per person in the USA?', a: 'Your local mosque or zakat organisation announces the amount each Ramadan. It is the price of about three kilograms of a staple food.' },
      { q: 'Do I pay fitrana for a baby?', a: 'Yes. It is due for every member of the household who is alive before sunset on the last day of Ramadan. Some scholars recommend paying for an unborn child too, but it is not required.' },
      { q: 'Is Zakat al-Fitr the same as zakat?', a: 'No. Zakat al-Fitr is a small fixed amount per person at the end of Ramadan. Zakat on wealth is 2.5% of what you own above the nisab, paid once a year.' },
    ],
  },
];

export { SCHOLAR };

// Ayat about zakat and Ramadan reading link to the matching tool.
export const AYAH_TOOLS: Record<string, { href: string; text: string }> = Object.fromEntries([
  ...['2:43', '2:110', '2:177', '2:267', '9:34', '9:35', '9:60', '9:103'].map((k) => [k, { href: '/zakat-calculator', text: 'Work out your zakat with the zakat calculator' }]),
  ...['2:183', '2:185', '73:20'].map((k) => [k, { href: '/quran-khatam-planner', text: 'Plan to finish the Quran with the khatam planner' }]),
]);
