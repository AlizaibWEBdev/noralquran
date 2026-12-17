// The 25 prophets named in the Quran. The verses and counts are found in the Arabic text itself, see prophetVerses().
import { getSurahs, type Ayah } from './quran';

export interface Prophet {
  slug: string;
  name: string;
  english: string | null; // name in the Bible, when it has one
  urdu: string;
  arabic: string; // pattern for the name in the Madinah text without its vowel signs
  // How often the name occurs, to check the search against
  count: number;
  only?: string[]; // for names that are also ordinary words: the verses where it is the prophet
  intro: string;
}

const P = (slug: string, name: string, english: string | null, urdu: string, arabic: string, count: number, intro: string, only?: string[]): Prophet => ({ slug, name, english, urdu, arabic, count, intro, only });

export const PROPHETS: Prophet[] = [
  P('adam', 'Adam', 'Adam', 'آدم', 'ي?ء?ادم', 25, 'Adam is the first human being and the father of mankind. The Quran tells of his creation, the names he was taught, the prostration of the angels and his repentance.'),
  P('idris', 'Idris', 'Enoch', 'ادریس', 'إدريس', 2, 'Idris is named twice in the Quran, which calls him a man of truth, raised to a high station, and one of the patient.'),
  P('nuh', 'Nuh', 'Noah', 'نوح', 'نوح', 43, 'Nuh called his people to Allah for nine hundred and fifty years and built the ark by the command of Allah. Surah 71 carries his name.'),
  P('hud', 'Hud', null, 'ہود', 'هود', 7, 'Hud was sent to the people of Aad. Surah 11 carries his name.', ['7:65', '11:50', '11:53', '11:58', '11:60', '11:89', '26:124']),
  P('salih', 'Salih', null, 'صالح', 'صلح', 9, 'Salih was sent to the people of Thamud, with the she-camel as a sign from Allah.', ['7:73', '7:75', '7:77', '11:61', '11:62', '11:66', '11:89', '26:142', '27:45']),
  P('ibrahim', 'Ibrahim', 'Abraham', 'ابراہیم', 'إبرهي?م', 69, 'Ibrahim is called the friend of Allah. He broke the idols of his people, was saved from the fire and raised the foundations of the Kaaba with his son Ismail. Surah 14 carries his name.'),
  P('lut', 'Lut', 'Lot', 'لوط', 'لوط', 27, 'Lut lived in the time of Ibrahim and was sent to a people who committed an indecency no one had committed before them.'),
  P('ismail', 'Ismail', 'Ishmael', 'اسماعیل', 'إسمعيل', 12, 'Ismail, the son of Ibrahim, helped his father build the Kaaba. The Quran calls him true to his promise.'),
  P('ishaq', 'Ishaq', 'Isaac', 'اسحاق', 'إسحق', 17, 'Ishaq, the son of Ibrahim, was given as good news to his parents in their old age.'),
  P('yaqub', 'Yaqub', 'Jacob', 'یعقوب', 'يعقوب', 16, 'Yaqub is the son of Ishaq and the father of Yusuf, known for his beautiful patience when Yusuf was lost to him.'),
  P('yusuf', 'Yusuf', 'Joseph', 'یوسف', 'يوسف', 27, 'The story of Yusuf is told from beginning to end in Surah Yusuf (12), which the Quran calls the best of stories.'),
  P('ayyub', 'Ayyub', 'Job', 'ایوب', 'أيوب', 4, 'Ayyub is an example of patience in illness and loss. He called on his Lord and his hardship was removed.'),
  P('shuaib', 'Shuaib', null, 'شعیب', 'شعيب', 11, 'Shuaib was sent to the people of Madyan and told them to give full measure and weight.'),
  P('musa', 'Musa', 'Moses', 'موسیٰ', 'موسى', 136, 'Musa is named more often than any other person in the Quran. His story runs from the river and Pharaoh to Mount Tur and the Torah.'),
  P('harun', 'Harun', 'Aaron', 'ہارون', 'هرون', 20, 'Harun is the brother of Musa, made a prophet and his helper when Musa asked for support.'),
  P('dhul-kifl', 'Dhul-Kifl', null, 'ذوالکفل', 'ذا الكفل', 2, 'Dhul-Kifl is named twice in the Quran, among the patient and the outstanding.', ['21:85', '38:48']),
  P('dawud', 'Dawud', 'David', 'داؤد', 'داود', 16, 'Dawud was given the Zabur, a kingdom and wisdom. The mountains and birds praised Allah with him, and iron was made soft for him.'),
  P('sulaiman', 'Sulaiman', 'Solomon', 'سلیمان', 'سليمن', 17, 'Sulaiman, the son of Dawud, was given a kingdom like no other, with the wind and the jinn at his service and the language of the birds.'),
  P('ilyas', 'Ilyas', 'Elijah', 'الیاس', 'إلياس', 2, 'Ilyas called his people away from worshipping Baal.'),
  P('al-yasa', 'Al-Yasa', 'Elisha', 'الیسع', 'اليسع', 2, 'Al-Yasa is named twice in the Quran, among those favoured above the worlds and among the outstanding.'),
  P('yunus', 'Yunus', 'Jonah', 'یونس', 'يونس', 4, 'Yunus called on Allah from inside the fish with the dua "La ilaha illa anta subhanaka inni kuntu minaz zalimin" (21:87). He is also called Dhun-Nun. Surah 10 carries his name.'),
  P('zakariya', 'Zakariya', 'Zechariah', 'زکریا', 'زكريا', 7, 'Zakariya cared for Maryam and prayed for a child in old age. He was given Yahya.'),
  P('yahya', 'Yahya', 'John the Baptist', 'یحییٰ', 'يحيى', 5, 'Yahya, the son of Zakariya, was given a name no one had before him, and wisdom while still a child.', ['3:39', '6:85', '19:7', '19:12', '21:90']),
  P('isa', 'Isa', 'Jesus', 'عیسیٰ', 'عيسى', 25, 'Isa, the son of Maryam, was born without a father, spoke in the cradle and was given the Injil. The Quran says he was not killed but raised up by Allah.'),
  P('muhammad', 'Muhammad', null, 'محمد', 'محمد', 4, 'Muhammad ﷺ is the Messenger of Allah and the seal of the prophets. The Quran names him four times as Muhammad and once as Ahmad (61:6), and addresses him in many other verses. Surah 47 carries his name.'),
];

const bare = (t: string) => t.replace(/[\u0640\u064B-\u0670\u06D6-\u06ED]/g, '').replace(/ٱ/g, 'ا');
const key = (a: Ayah) => `${a.surah}:${a.number}`;

export function prophetVerses(p: Prophet): { ayahs: Ayah[]; count: number } {
  const all = getSurahs().flatMap((s) => s.ayahs);
  if (p.only) {
    const ayahs = all.filter((a) => p.only!.includes(key(a)));
    return { ayahs, count: p.count };
  }
  // A joined "and", "to" or "O" may stand before the name, and a case ending after it.
  const word = new RegExp(`(?:^|\\s)(?:[أء]?[وف]?[بلك]?|[وف]?ي)${p.arabic}ا?(?=\\s|$)`, 'g');
  let count = 0;
  const ayahs = all.filter((a) => {
    const n = (bare(a.arabic).match(word) ?? []).length;
    count += n;
    return n > 0;
  });
  if (count !== p.count) throw new Error(`prophets.ts: found ${p.name} ${count} times, expected ${p.count}`);
  return { ayahs, count };
}

export const prophetUrl = (p: Prophet) => `/prophets-in-quran/${p.slug}`;
