// Verses of the Quran by subject, for /quran-verses-about/patience and so on.
// `verses` are written "surah:ayah" or "surah:from-to", in the order of the Quran.
import { passagesOf } from './quran';

export interface Topic {
  slug: string;
  name: string; // "Quran verses about …"
  urdu: string;
  intro: string;
  verses: string;
}

export const TOPICS: Topic[] = [
  { slug: 'patience', name: 'Patience (Sabr)', urdu: 'صبر', intro: 'The Quran ties patience to prayer, promises that Allah is with the patient, and says their reward will be given without account.', verses: '2:45 2:153 2:155-157 3:200 8:46 11:115 16:127 39:10 70:5 103:1-3' },
  { slug: 'marriage', name: 'Marriage', urdu: 'نکاح', intro: 'These verses describe marriage as a sign of Allah, a source of tranquillity, affection and mercy, and give the duties of husband and wife.', verses: '2:187 4:1 4:4 4:19 7:189 16:72 24:32 25:74 30:21' },
  { slug: 'parents', name: 'Parents', urdu: 'والدین', intro: 'The Quran places kindness to parents straight after the worship of Allah, and reminds us of the mother who carried her child in weakness upon weakness.', verses: '2:83 4:36 6:151 14:41 17:23-24 29:8 31:14-15 46:15 71:28' },
  { slug: 'children', name: 'Children and Family', urdu: 'اولاد', intro: 'Children are called an adornment of this life, a gift and also a trial. These verses cover raising them, praying for them and protecting them.', verses: '3:38 8:28 17:31 18:46 20:132 25:74 31:13 31:17 37:100 42:49-50 64:14-15 66:6' },
  { slug: 'women', name: 'Women', urdu: 'عورت', intro: 'These verses speak of the equal reward of believing men and women, the rights of women in inheritance and marriage, and women the Quran holds up as examples.', verses: '3:195 4:1 4:7 4:19 4:32 4:124 9:71 16:97 33:35 40:40 66:11-12' },
  { slug: 'love', name: 'Love', urdu: 'محبت', intro: 'The Quran speaks of the love of Allah for those who do good, the love of the believers for Allah, and the affection He places between people.', verses: '2:165 3:31 3:134 5:54 11:90 19:96 30:21 85:14' },
  { slug: 'forgiveness', name: 'Forgiveness', urdu: 'معافی', intro: 'Allah calls Himself the Forgiving and tells His servants never to despair. Other verses here ask people to pardon one another.', verses: '3:133-135 4:48 4:110 7:199 8:33 20:82 24:22 39:53 42:25 42:40' },
  { slug: 'repentance', name: 'Repentance (Tawbah)', urdu: 'توبہ', intro: 'These verses explain what sincere repentance is, when it is accepted, and how Allah turns bad deeds into good ones for those who return to Him.', verses: '2:222 3:135-136 4:17-18 5:39 9:104 11:3 25:70-71 39:53-54 42:25 66:8' },
  { slug: 'hope', name: 'Hope', urdu: 'امید', intro: 'Despair of the mercy of Allah is forbidden in the Quran. These verses promise ease after hardship and a way out for those who fear Him.', verses: '2:214 2:286 12:87 15:56 39:53 65:2-3 93:3-5 94:5-6' },
  { slug: 'anxiety', name: 'Anxiety and Peace of Heart', urdu: 'دل کا سکون', intro: 'Verses people read in worry and grief: hearts find rest in the remembrance of Allah, and no soul is burdened beyond what it can bear.', verses: '2:286 3:139 9:40 10:62 13:28 20:46 48:4 65:3 94:5-6' },
  { slug: 'hardship', name: 'Hardship and Tests', urdu: 'آزمائش', intro: 'The Quran says believers will be tested with fear, hunger and loss, and that hardship comes together with ease.', verses: '2:155-157 2:214 3:186 21:35 29:2-3 47:31 64:11 67:2 94:5-6' },
  { slug: 'trust-in-allah', name: 'Trust in Allah (Tawakkul)', urdu: 'توکل', intro: 'Whoever relies upon Allah, He is sufficient for him. These verses ask believers to decide, act and then put their trust in Allah.', verses: '3:159-160 5:23 8:2 9:51 9:129 14:12 25:58 33:3 39:38 64:13 65:3' },
  { slug: 'gratitude', name: 'Gratitude (Shukr)', urdu: 'شکر', intro: 'Gratitude brings increase, and whoever is grateful is grateful for his own good. The blessings of Allah are too many to count.', verses: '2:152 2:172 14:7 16:18 16:78 16:114 27:40 31:12 34:13 46:15' },
  { slug: 'dua', name: 'Dua', urdu: 'دعا', intro: 'Allah says He is near and answers the one who calls on Him. These verses teach how to make dua and show the prophets doing so.', verses: '2:186 3:38 7:55-56 17:110 19:4 21:89-90 25:77 27:62 40:60' },
  { slug: 'prayer', name: 'Prayer (Salah)', urdu: 'نماز', intro: 'The command to establish prayer runs through the whole Quran. These verses cover its times, its purpose and its humility.', verses: '2:43 2:45 2:238 4:103 11:114 17:78 20:14 20:132 23:1-2 29:45 62:9 107:4-5' },
  { slug: 'charity', name: 'Charity (Sadaqah and Zakat)', urdu: 'صدقہ و زکوٰۃ', intro: 'Spending in the way of Allah is compared to a grain that grows seven ears. These verses say what to give, how, and to whom.', verses: '2:215 2:261-262 2:267 2:271 2:274 3:92 9:60 57:18 63:10 64:16-17 76:8-9' },
  { slug: 'fasting', name: 'Fasting and Ramadan', urdu: 'روزہ اور رمضان', intro: 'Fasting in Ramadan was prescribed in Surah Al-Baqarah, 2:183 to 187. The other verses here speak of the night in which the Quran was sent down.', verses: '2:183-187 33:35 44:3 97:1-5' },
  { slug: 'rizq', name: 'Rizq (Provision)', urdu: 'رزق', intro: 'There is no creature on earth whose provision is not upon Allah. These verses link rizq to taqwa, seeking forgiveness and giving.', verses: '2:212 11:6 17:30-31 29:60 34:39 51:22 51:58 62:10-11 65:2-3 67:15 71:10-12' },
  { slug: 'knowledge', name: 'Knowledge', urdu: 'علم', intro: 'The first words revealed were "Read". These verses raise those who have knowledge and teach the dua "My Lord, increase me in knowledge".', verses: '2:269 3:18 16:43 17:36 20:114 29:43 35:28 39:9 58:11 96:1-5' },
  { slug: 'justice', name: 'Justice', urdu: 'عدل و انصاف', intro: 'Believers are told to stand firm in justice even against themselves, their parents or people they dislike.', verses: '4:58 4:135 5:8 6:152 7:29 16:90 49:9 55:9 57:25 60:8' },
  { slug: 'honesty', name: 'Honesty and Truth', urdu: 'سچائی', intro: 'Be with those who are true, speak words that are straight, and do not mix truth with falsehood: the Quran on honesty.', verses: '2:42 5:119 9:119 22:30 33:24 33:70-71 39:33 61:2-3' },
  { slug: 'good-character', name: 'Kindness and Good Character', urdu: 'حسنِ اخلاق', intro: 'Speak kindly, repel evil with what is better, walk gently and do not mock or backbite: verses on how to treat people.', verses: '2:83 2:263 3:134 4:36 16:90 17:53 25:63 31:18-19 41:34 49:11-12 68:4' },
  { slug: 'anger', name: 'Anger', urdu: 'غصہ', intro: 'The Quran praises those who hold back anger and forgive when they are angry, and shows how to answer harm with something better.', verses: '3:134 3:159 7:199-200 41:34-36 42:37 42:43' },
  { slug: 'arrogance', name: 'Pride and Arrogance', urdu: 'تکبر', intro: 'Pride was the fault of Iblis. These verses warn that Allah does not like the arrogant and that the Hereafter belongs to the humble.', verses: '7:13 7:146 16:23 17:37 25:63 28:83 31:18 39:60 40:60 57:23' },
  { slug: 'unity', name: 'Unity and Brotherhood', urdu: 'اتحاد اور بھائی چارہ', intro: 'The believers are brothers, told to hold to the rope of Allah together and not to divide.', verses: '3:103 5:2 6:159 8:46 8:63 9:71 21:92 49:10 49:13 59:9-10' },
  { slug: 'peace', name: 'Peace', urdu: 'امن و سلامتی', intro: 'As-Salam, the source of peace, is a name of Allah, and He invites to the Home of Peace. These verses speak of peace between people and in Paradise.', verses: '5:16 8:61 10:25 13:28 25:63 36:58 49:9-10 56:25-26 59:23 97:5' },
  { slug: 'success', name: 'Success', urdu: 'کامیابی', intro: 'The Quran describes success (falah) as the result of faith, humble prayer, purity of soul and generosity.', verses: '3:104 3:200 5:35 23:1-11 24:51-52 31:4-5 59:9 62:10 64:16 87:14-15 91:9-10' },
  { slug: 'life', name: 'Life of This World', urdu: 'دنیا کی زندگی', intro: 'The life of this world is compared to rain that makes plants grow and then turn to dust. These verses set it beside the life to come.', verses: '3:185 6:32 10:24 18:45-46 28:77 29:64 40:39 57:20 63:9 67:2 87:16-17' },
  { slug: 'death', name: 'Death', urdu: 'موت', intro: 'Every soul will taste death. These verses speak of its certainty, the moment it comes and the return to Allah.', verses: '3:185 4:78 21:35 23:99-100 29:57 31:34 32:11 39:42 50:19 56:83-85 62:8 63:10-11' },
  { slug: 'day-of-judgement', name: 'the Day of Judgement', urdu: 'قیامت کا دن', intro: 'The earth will shake, the records will be opened and an atom\'s weight of good or evil will be seen: the Quran on the Last Day.', verses: '18:49 21:47 22:1-2 36:65 39:68 50:20 75:1-12 80:33-37 82:17-19 99:1-8 101:1-11' },
  { slug: 'jannah', name: 'Jannah (Paradise)', urdu: 'جنت', intro: 'Gardens beneath which rivers flow, and what no soul knows of the comfort hidden for it: how the Quran describes Paradise and who will enter it.', verses: '2:25 3:133 9:72 13:35 18:107-108 32:17 36:55-58 39:73 43:70-71 47:15 55:46 76:12-14' },
  { slug: 'angels', name: 'Angels', urdu: 'فرشتے', intro: 'Belief in the angels is part of faith. The Quran speaks of their worship, the records they keep, and their coming at death and in Laylatul Qadr.', verses: '2:285 13:11 16:2 32:11 35:1 41:30 42:5 50:17-18 66:6 82:10-12 97:4' },
  { slug: 'creation', name: 'Nature and Creation', urdu: 'کائنات کی تخلیق', intro: 'Rain, stars, mountains and living things are signs for people who think. Every living thing was made from water.', verses: '2:164 3:190-191 16:10-11 21:30 24:45 30:24 36:38-40 41:53 50:6-7 51:47-49 67:3-4 88:17-20' },
];

export const topicUrl = (t: Topic) => `/quran-verses-about/${t.slug}`;

const topicsOf = new Map<string, Topic[]>();
for (const t of TOPICS) {
  for (const a of passagesOf(t.verses).flatMap((p) => p.ayahs)) {
    const key = `${a.surah}:${a.number}`;
    topicsOf.set(key, [...(topicsOf.get(key) ?? []), t]);
  }
}
export const topicsOfAyah = (surah: number, ayah: number) => topicsOf.get(`${surah}:${ayah}`) ?? [];
