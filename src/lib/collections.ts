// Curated reading collections. Each is a well-known devotional grouping that
// people search for by name ("panj surah", "manzil", "4 qul", "ayatul kursi").

export interface Passage {
  surah: number;
  from: number;
  to: number;
}

export interface Collection {
  slug: string;
  short: string;
  title: string;
  h1: string;
  arabicTitle?: string;
  description: string;
  intro: string[];
  faq?: { q: string; a: string }[];
  passages: Passage[];
  list?: boolean; // single verses from many places: a plain list, not printed pages
}

const whole = (...surahs: number[]): Passage[] => surahs.map((surah) => ({ surah, from: 1, to: Infinity }));

export const COLLECTIONS: Collection[] = [
  {
    slug: 'ayatul-kursi',
    short: 'Ayatul Kursi',
    title: 'Ayatul Kursi – Arabic, Urdu & English Translation, Audio',
    h1: 'Ayatul Kursi (Al-Baqarah 2:255)',
    arabicTitle: 'آيَةُ الْكُرْسِيّ',
    description:
      'Read Ayatul Kursi (Surah Al-Baqarah 2:255), the Verse of the Throne, in Arabic with Urdu, English, Bangla and Hindi translation, audio and tafsir.',
    intro: [
      'Ayatul Kursi, "the Verse of the Throne", is ayah 255 of Surah Al-Baqarah. It sits in the third para (Tilkal Rusul) and describes the knowledge, power and sovereignty of Allah.',
      'The Prophet ﷺ called it the greatest verse in the Book of Allah (Sahih Muslim 810). Reciting it before sleep is mentioned in Sahih al-Bukhari (5010).',
    ],
    faq: [
      { q: 'In which para is Ayatul Kursi?', a: 'Ayatul Kursi is in the third para, Tilkal Rusul. It is ayah 255 of Surah Al-Baqarah.' },
      { q: 'Which surah is Ayatul Kursi in?', a: 'It is a single verse of Surah Al-Baqarah, the second surah: 2:255.' },
      { q: 'What does Ayatul Kursi mean?', a: 'The name means "the Verse of the Throne (Kursi)". The verse says that His Kursi extends over the heavens and the earth.' },
    ],
    passages: [{ surah: 2, from: 255, to: 255 }],
  },
  {
    slug: 'last-2-ayat-baqarah',
    short: 'Last 2 Ayat of Baqarah',
    title: 'Surah Baqarah Last 2 Ayat – Arabic, Urdu & English (285-286)',
    h1: 'Last Two Ayat of Surah Al-Baqarah (2:285–286)',
    arabicTitle: 'آمَنَ الرَّسُولُ',
    description:
      'Surah Baqarah last 2 ayat (285-286, "Amanar Rasool"): read online in clear Arabic with Urdu, English, Bangla and Hindi translation, audio and tafsir.',
    intro: [
      'The closing two verses of Surah Al-Baqarah, beginning "Amanar Rasool", are ayat 285 and 286 of the second surah. They are in the third para and end with the well-known supplication "Rabbana la tu\'akhidhna".',
      'The Prophet ﷺ said that whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him (Sahih al-Bukhari 5009).',
    ],
    faq: [
      { q: 'Which are the last 2 ayat of Surah Baqarah?', a: 'Ayah 285, which begins "Amanar Rasoolu bima unzila ilaihi", and ayah 286, which begins "La yukallifullahu nafsan illa wus\'aha".' },
      { q: 'When should the last 2 ayat of Surah Baqarah be recited?', a: 'At night. A hadith in Sahih al-Bukhari (5009) says that whoever recites them at night, they will suffice him.' },
      { q: 'In which para are the last 2 ayat of Surah Baqarah?', a: 'They are in the third para, Tilkal Rusul.' },
    ],
    passages: [{ surah: 2, from: 285, to: 286 }],
  },
  {
    slug: '4-qul',
    short: '4 Qul',
    title: '4 Qul – Read the Four Quls Online with Translation',
    h1: '4 Qul: The Four Quls of the Quran',
    arabicTitle: 'چار قل',
    description:
      'Read the 4 Qul – Surah Al-Kafirun, Al-Ikhlas, Al-Falaq and An-Nas – online in Arabic with Urdu and English translation and audio.',
    intro: [
      'The "4 Qul" (Char Qul) are the four short surahs that begin with the word "Qul" (Say): Al-Kafirun (109), Al-Ikhlas (112), Al-Falaq (113) and An-Nas (114). All four are in the 30th para.',
    ],
    passages: [
      { surah: 109, from: 1, to: 6 },
      { surah: 112, from: 1, to: 4 },
      { surah: 113, from: 1, to: 5 },
      { surah: 114, from: 1, to: 6 },
    ],
  },
  {
    slug: 'last-10-surahs',
    short: 'Last 10 Surahs',
    title: 'Last 10 Surahs of the Quran – Read Online with Translation',
    h1: 'Last 10 Surahs of the Quran (105–114)',
    description:
      'Read the last 10 surahs of the Quran (Al-Fil to An-Nas) online in Arabic with Urdu and English translation and audio – the surahs most often memorised for salah.',
    intro: [
      'The last ten surahs, from Al-Fil (105) to An-Nas (114), are short Makki and Madani surahs at the end of the 30th para. They are usually the first surahs memorised for daily prayers.',
    ],
    passages: [105, 106, 107, 108, 109, 110, 111, 112, 113, 114].map((surah) => ({ surah, from: 1, to: Infinity })),
  },
  {
    slug: 'manzil',
    short: 'Manzil',
    title: 'Manzil Read Online – Full Manzil Dua in Arabic with Urdu',
    h1: 'Manzil: Verses for Protection',
    arabicTitle: 'منزل',
    description:
      'Read the complete Manzil dua online in clear Arabic – verses from Al-Fatiha, Al-Baqarah, Al-Imran, Al-Araf and more – with Urdu and English translation and audio.',
    intro: [
      'The Manzil is a compilation of verses from across the Quran that is widely printed as a single booklet and recited for protection. The selection below follows the standard printed Manzil.',
      'Each passage is shown with its surah and ayah numbers so you can open it in context.',
    ],
    passages: [
      { surah: 1, from: 1, to: 7 },
      { surah: 2, from: 1, to: 5 },
      { surah: 2, from: 163, to: 164 },
      { surah: 2, from: 255, to: 257 },
      { surah: 2, from: 284, to: 286 },
      { surah: 3, from: 18, to: 18 },
      { surah: 3, from: 26, to: 27 },
      { surah: 7, from: 54, to: 56 },
      { surah: 17, from: 110, to: 111 },
      { surah: 23, from: 115, to: 118 },
      { surah: 37, from: 1, to: 11 },
      { surah: 55, from: 33, to: 40 },
      { surah: 59, from: 21, to: 24 },
      { surah: 72, from: 1, to: 4 },
      { surah: 109, from: 1, to: 6 },
      { surah: 112, from: 1, to: 4 },
      { surah: 113, from: 1, to: 5 },
      { surah: 114, from: 1, to: 6 },
    ],
  },
  {
    slug: 'panj-surah',
    short: 'Panj Surah',
    title: 'Panj Surah Online – All 5 Surahs with Urdu Translation',
    h1: 'Panj Surah: The Five Surahs',
    arabicTitle: 'پنج سورہ',
    description:
      'Read Panj Surah online – Surah Yaseen, Ar-Rahman, Al-Waqiah, Al-Mulk and Al-Muzzammil – with Arabic text, Urdu and English translation and audio.',
    intro: [
      'Panj Surah ("five surahs") is a popular devotional booklet in Pakistan and India. The most common edition contains Surah Yaseen, Ar-Rahman, Al-Waqi\'ah, Al-Mulk and Al-Muzzammil.',
      'Some publishers add other surahs (such as Al-Fath, Al-Kahf or the four Quls), so your printed copy may differ. Open any surah below to read it in full with translation and audio.',
    ],
    faq: [
      { q: 'Which surahs are in Panj Surah?', a: 'Most editions contain Surah Yaseen (36), Surah Rahman (55), Surah Waqiah (56), Surah Mulk (67) and Surah Muzammil (73). Some add Surah Fath, Surah Kahf or the four Quls.' },
      { q: 'What does Panj Surah mean?', a: 'Panj is the Persian and Urdu word for five, so Panj Surah means "five surahs".' },
    ],
    passages: whole(36, 55, 56, 67, 73),
  },
  {
    slug: 'first-10-ayat-kahf',
    short: 'First 10 Ayat of Kahf',
    title: 'First 10 Ayat of Surah Kahf – Arabic, Urdu & English',
    h1: 'First 10 Ayat of Surah Al-Kahf (18:1–10)',
    description:
      'Read the first 10 ayat of Surah Kahf (18:1-10) online in Arabic with Urdu and English translation and audio, and the hadith about memorising them.',
    intro: [
      'The first ten verses of Surah Al-Kahf open with praise of Allah for revealing the Book and lead into the story of the young men who took refuge in the cave. They end with the dua of the people of the cave, "Rabbana atina mil ladunka rahmah".',
      'The Prophet ﷺ said that whoever memorises ten verses from the beginning of Surah Al-Kahf will be protected from the Dajjal (Sahih Muslim 809).',
    ],
    faq: [
      { q: 'Which ayat are the first 10 of Surah Kahf?', a: 'Surah Al-Kahf (surah 18), ayah 1 to ayah 10. They are in the 15th para.' },
      { q: 'Why do people memorise the first 10 ayat of Surah Kahf?', a: 'Because of the hadith in Sahih Muslim (809) that whoever memorises ten verses from the beginning of Surah Al-Kahf will be protected from the Dajjal.' },
    ],
    passages: [{ surah: 18, from: 1, to: 10 }],
  },
  {
    slug: 'last-10-ayat-kahf',
    short: 'Last 10 Ayat of Kahf',
    title: 'Last 10 Ayat of Surah Kahf – Arabic, Urdu & English',
    h1: 'Last 10 Ayat of Surah Al-Kahf (18:101–110)',
    description:
      'Read the last 10 ayat of Surah Kahf (18:101-110) online in Arabic with Urdu and English translation and audio, one ayah at a time.',
    intro: [
      'The last ten verses of Surah Al-Kahf are ayat 101 to 110, in the 16th para. They describe those whose deeds are lost, the gardens of Firdaws, and the words of Allah that the sea could not write out as ink.',
    ],
    faq: [
      { q: 'Which ayat are the last 10 of Surah Kahf?', a: 'Surah Al-Kahf (surah 18) has 110 ayat, so the last ten are ayah 101 to ayah 110.' },
    ],
    passages: [{ surah: 18, from: 101, to: 110 }],
  },
  {
    slug: 'last-3-ayat-hashr',
    short: 'Last 3 Ayat of Hashr',
    title: 'Last 3 Ayat of Surah Hashr – Arabic, Urdu & English',
    h1: 'Last 3 Ayat of Surah Al-Hashr (59:22–24)',
    arabicTitle: 'هُوَ اللَّهُ الَّذِي',
    description:
      'Read the last 3 ayat of Surah Hashr (59:22-24, "Huwallahul lazi") online in Arabic with Urdu, English, Bangla and Hindi translation and audio.',
    intro: [
      'The last three verses of Surah Al-Hashr, ayat 22 to 24, begin "Huwallahul lazi la ilaha illa huwa". They bring together many of the beautiful names of Allah, among them Al-Malik, Al-Quddus, As-Salam, Al-Khaliq, Al-Bari and Al-Musawwir.',
    ],
    faq: [
      { q: 'Which ayat are the last 3 of Surah Hashr?', a: 'Surah Al-Hashr (surah 59), ayah 22, 23 and 24. They are in the 28th para.' },
    ],
    passages: [{ surah: 59, from: 22, to: 24 }],
  },
  {
    slug: 'last-2-ayat-tawbah',
    short: 'Last 2 Ayat of Tawbah',
    title: 'Last 2 Ayat of Surah Tawbah – Arabic, Urdu & English',
    h1: 'Last 2 Ayat of Surah At-Tawbah (9:128–129)',
    arabicTitle: 'لَقَدْ جَاءَكُمْ رَسُولٌ',
    description:
      'Read the last 2 ayat of Surah Tawbah (9:128-129, "Laqad jaakum rasool") online in Arabic with Urdu, English, Bangla and Hindi translation, audio and tafsir.',
    intro: [
      'The last two verses of Surah At-Tawbah, ayat 128 and 129, begin "Laqad jaakum rasoolum min anfusikum". The first describes the care of the Prophet ﷺ for the believers, and the second ends with "Hasbiyallahu la ilaha illa huwa".',
    ],
    faq: [
      { q: 'Which ayat are the last 2 of Surah Tawbah?', a: 'Surah At-Tawbah (surah 9), ayah 128 and ayah 129. They are in the 11th para.' },
      { q: 'Where is "Hasbiyallahu la ilaha illa huwa" in the Quran?', a: 'It is in Surah At-Tawbah, ayah 129, the last verse of the surah.' },
    ],
    passages: [{ surah: 9, from: 128, to: 129 }],
  },
  {
    slug: 'last-10-ayat-al-imran',
    short: 'Last 10 Ayat of Al-Imran',
    title: 'Last 10 Ayat of Surah Al-Imran – Arabic, Urdu & English',
    h1: 'Last Ayat of Surah Al-Imran (3:190–200)',
    arabicTitle: 'إِنَّ فِي خَلْقِ السَّمَاوَاتِ',
    description:
      'Read the last ayat of Surah Al-Imran (3:190-200, "Inna fi khalqis samawati") online in Arabic with Urdu and English translation and audio.',
    intro: [
      'This closing passage of Surah Al-Imran begins "Inna fi khalqis samawati wal ard" and contains several duas starting with "Rabbana". Al-Imran has 200 ayat, so the last ten are strictly 191 to 200; the passage is usually read from ayah 190, where the sentence begins.',
      'Ibn Abbas رضي الله عنهما related that the Prophet ﷺ recited the last ten verses of Surah Al-Imran when he woke at night (Sahih al-Bukhari 183).',
    ],
    faq: [
      { q: 'Which ayat are the last 10 of Surah Al-Imran?', a: 'Ayah 191 to ayah 200. Most people start from ayah 190, "Inna fi khalqis samawati wal ard", because the passage begins there.' },
    ],
    passages: [{ surah: 3, from: 190, to: 200 }],
  },
  {
    slug: 'first-5-ayat-baqarah',
    short: 'First 5 Ayat of Baqarah',
    title: 'First 5 Ayat of Surah Baqarah – Arabic, Urdu & English',
    h1: 'First 5 Ayat of Surah Al-Baqarah (2:1–5)',
    description: 'Read the first 5 ayat of Surah Baqarah (2:1-5), from "Alif Lam Meem" to "muflihoon", in Arabic with Urdu and English translation and audio.',
    intro: ['The first five verses of Surah Al-Baqarah, from "Alif Lam Meem" to "ulaaika humul muflihoon", describe the Book that has no doubt in it and the people it guides: those who believe in the unseen, establish prayer and spend from what they are given.'],
    faq: [{ q: 'Which para do the first 5 ayat of Surah Baqarah belong to?', a: 'The first para, Alif Lam Meem, which is named after the first verse of the surah.' }],
    passages: [{ surah: 2, from: 1, to: 5 }],
  },
  {
    slug: 'last-3-ayat-tariq',
    short: 'Last 3 Ayat of Tariq',
    title: 'Surah Tariq Last 3 Ayat – Arabic, Urdu & English (86:15–17)',
    h1: 'Last 3 Ayat of Surah At-Tariq (86:15–17)',
    description: 'Read the last 3 ayat of Surah Tariq (86:15-17, "Innahum yakeedoona kaida") in Arabic with Urdu, English, Bangla and Hindi translation and audio.',
    intro: ['Surah At-Tariq ends with three short verses, ayat 15 to 17, beginning "Innahum yakeedoona kaida". They say that the disbelievers are planning, that Allah is planning too, and that they should be given a little time.'],
    passages: [{ surah: 86, from: 15, to: 17 }],
  },
  {
    slug: 'surah-qalam-ayat-51-52',
    short: 'Qalam 51–52',
    title: 'Surah Qalam Ayat 51–52 – Nazar Ayat in Urdu & English',
    h1: 'Surah Al-Qalam Ayat 51–52 (Wa iy yakadul lazeena kafaru)',
    description: 'Read Surah Qalam ayat 51-52, "Wa iy yakadul lazeena kafaru", often recited against nazar (the evil eye), in Arabic with Urdu, English, Bangla and Hindi translation and tafsir.',
    intro: ['The last two verses of Surah Al-Qalam, ayat 51 and 52, speak of those who almost made the Prophet ﷺ slip with their eyes when they heard the Reminder. Many people recite them against nazar, the evil eye.'],
    faq: [{ q: 'Where is the nazar ayat in the Quran?', a: 'The verses most people mean are Surah Al-Qalam (surah 68), ayat 51 and 52, in the 29th para. Surah Falaq and Surah Nas are also recited for protection.' }],
    passages: [{ surah: 68, from: 51, to: 52 }],
  },
  {
    slug: 'last-4-ayat-muminun',
    short: 'Last 4 Ayat of Muminun',
    title: 'Last 4 Ayat of Surah Muminun – Arabic, Urdu & English',
    h1: 'Last 4 Ayat of Surah Al-Mu\'minun (23:115–118)',
    description: 'Read the last 4 ayat of Surah Muminun (23:115-118, "Afahasibtum annama khalaqnakum abasa") in Arabic with Urdu and English translation and audio.',
    intro: ['The closing verses of Surah Al-Mu\'minun, ayat 115 to 118, begin "Afahasibtum annama khalaqnakum abasa" and end with the dua "Rabbighfir warham wa anta khairur rahimeen". They are part of the Manzil.'],
    passages: [{ surah: 23, from: 115, to: 118 }],
  },
  {
    slug: 'last-3-ayat-saffat',
    short: 'Last 3 Ayat of Saffat',
    title: 'Last 3 Ayat of Surah Saffat – Subhana Rabbika (37:180–182)',
    h1: 'Last 3 Ayat of Surah As-Saffat (37:180–182)',
    description: 'Read the last 3 ayat of Surah Saffat (37:180-182, "Subhana Rabbika Rabbil izzati") in Arabic with Urdu, English, Bangla and Hindi translation and audio.',
    intro: ['"Subhana Rabbika Rabbil izzati amma yasifoon" opens the last three verses of Surah As-Saffat, ayat 180 to 182. Many people recite them to close a dua or a gathering.'],
    passages: [{ surah: 37, from: 180, to: 182 }],
  },
  {
    slug: 'last-3-ayat-baqarah',
    short: 'Last 3 Ayat of Baqarah',
    title: 'Last 3 Ayat of Surah Baqarah – Arabic, Urdu & English',
    h1: 'Last 3 Ayat of Surah Al-Baqarah (2:284–286)',
    description: 'Read the last 3 ayat of Surah Baqarah (2:284-286), from "Lillahi ma fis samawati" to the end of the surah, in Arabic with Urdu, English, Bangla and Hindi translation.',
    intro: ['The last three verses of Surah Al-Baqarah, ayat 284 to 286, are its 40th and last ruku. They begin "Lillahi ma fis samawati wa ma fil ard", followed by "Amanar Rasool" and the closing dua. The hadith about reciting at night speaks of the last two.'],
    passages: [{ surah: 2, from: 284, to: 286 }],
  },
  {
    slug: '3-qul',
    short: '3 Qul',
    title: '3 Qul Surah – Ikhlas, Falaq & Nas with Urdu & English',
    h1: '3 Qul: Surah Ikhlas, Falaq and Nas',
    description: 'Read the 3 Qul, Surah Ikhlas, Surah Falaq and Surah Nas, in Arabic with Urdu and English translation and audio, and when the Prophet ﷺ recited them.',
    intro: [
      'The 3 Qul are the last three surahs of the Quran: Al-Ikhlas (112), Al-Falaq (113) and An-Nas (114). Each begins with "Qul", say. With Al-Kafirun they make up the 4 Qul.',
      'The Prophet ﷺ recited them three times before sleeping (Sahih al-Bukhari 5017), and told a companion to recite them three times in the morning and evening (Sunan Abi Dawud 5082).',
    ],
    faq: [{ q: 'Which surahs are the 3 Qul?', a: 'Surah Ikhlas, Surah Falaq and Surah Nas, numbers 112, 113 and 114.' }],
    passages: whole(112, 113, 114),
  },
  {
    slug: 'last-20-surahs',
    short: 'Last 20 Surahs',
    title: 'Last 20 Surahs of the Quran – Read Online with Translation',
    h1: 'Last 20 Surahs of the Quran (95–114)',
    description: 'Read the last 20 surahs of the Quran, from Surah Tin to Surah Nas, online in Arabic with Urdu and English translation and audio. Short surahs for prayer.',
    intro: ['The last twenty surahs run from At-Tin (95) to An-Nas (114), all in the 30th para. Except for Al-Alaq they have eleven ayat or fewer, so they are widely learned for prayer.'],
    passages: whole(...Array.from({ length: 20 }, (_, i) => 95 + i)),
  },
  {
    slug: '7-salam',
    list: true,
    short: '7 Salam',
    title: '7 Salam in the Quran – All 7 Verses with Urdu & English',
    h1: '7 Salam: Seven Verses of Peace in the Quran',
    description: 'Read the 7 Salam of the Quran (36:58, 37:79, 37:109, 37:120, 37:130, 39:73 and 97:5) in Arabic with Urdu and English translation and audio.',
    intro: ['The 7 Salam are seven verses with the word "salam", peace: one in Surah Yaseen, four in Surah Saffat, one in Surah Zumar and one in Surah Qadr. Grouping them, and the benefits people mention for them, is a later practice and does not come from a known authentic hadith.'],
    faq: [{ q: 'Where are the 7 Salam in the Quran?', a: 'Surah Yaseen 36:58, Surah Saffat 37:79, 37:109, 37:120 and 37:130, Surah Zumar 39:73 and Surah Qadr 97:5.' }],
    passages: [
      { surah: 36, from: 58, to: 58 },
      { surah: 37, from: 79, to: 79 },
      { surah: 37, from: 109, to: 109 },
      { surah: 37, from: 120, to: 120 },
      { surah: 37, from: 130, to: 130 },
      { surah: 39, from: 73, to: 73 },
      { surah: 97, from: 5, to: 5 },
    ],
  },
  {
    slug: '7-mubeen-surah-yaseen',
    list: true,
    short: '7 Mubeen of Yaseen',
    title: '7 Mubeen of Surah Yaseen – The 7 Ayat in Arabic & Urdu',
    h1: '7 Mubeen of Surah Yaseen',
    description: 'The 7 mubeen of Surah Yaseen: ayat 12, 17, 24, 47, 60, 69 and 77, each ending with the word "mubeen", in Arabic with Urdu and English translation and audio.',
    intro: ['Seven ayat of Surah Yaseen end with the word "mubeen", clear: 12, 17, 24, 47, 60, 69 and 77. In a practice known as Yaseen with 7 mubeen, readers stop at each of them for dua. It is a custom of later teachers and not a method from a known authentic hadith.'],
    faq: [{ q: 'Which ayat are the 7 mubeen in Surah Yaseen?', a: 'Ayah 12, 17, 24, 47, 60, 69 and 77 of Surah Yaseen.' }],
    passages: [12, 17, 24, 47, 60, 69, 77].map((n) => ({ surah: 36, from: n, to: n })),
  },
  {
    slug: 'ayat-e-karima',
    short: 'Ayat-e-Karima',
    title: 'Ayat-e-Karima – Arabic, Urdu & English Translation',
    h1: 'Ayat-e-Karima: the Dua of Prophet Yunus (21:87)',
    arabicTitle: 'آيتِ کريمہ',
    description:
      'Read Ayat-e-Karima, "La ilaha illa anta subhanaka inni kuntu minaz zalimin" (Surah Anbiya 21:87), in Arabic with Urdu, English, Bangla and Hindi translation and tafsir.',
    intro: [
      'Ayat-e-Karima is the dua of Prophet Yunus عليه السلام from inside the fish: "La ilaha illa anta subhanaka inni kuntu minaz zalimin". The words are part of ayah 87 of Surah Al-Anbiya, in the 17th para.',
      'The Prophet ﷺ said that no Muslim calls upon Allah with this dua for anything without being answered (Jami at-Tirmidhi 3505).',
    ],
    faq: [
      { q: 'Where is Ayat-e-Karima in the Quran?', a: 'In Surah Al-Anbiya (surah 21), ayah 87, in the 17th para. The dua itself is the last part of the verse.' },
      { q: 'Whose dua is Ayat-e-Karima?', a: 'It is the dua of Prophet Yunus (Jonah) عليه السلام, who is called Dhun-Nun in this verse.' },
    ],
    passages: [{ surah: 21, from: 87, to: 87 }],
  },
  {
    slug: 'ayat-e-shifa',
    list: true,
    short: 'Ayat-e-Shifa',
    title: 'Ayat-e-Shifa – 6 Verses of Healing, Urdu & English',
    h1: 'Ayat-e-Shifa: Six Verses of Healing',
    arabicTitle: 'آياتِ شفاء',
    description:
      'Read Ayat-e-Shifa, the six verses of the Quran that mention healing (9:14, 10:57, 16:69, 17:82, 26:80 and 41:44), in Arabic with Urdu and English translation and audio.',
    intro: [
      'Ayat-e-Shifa are six verses of the Quran that mention shifa, healing: At-Tawbah 14, Yunus 57, An-Nahl 69, Al-Isra 82, Ash-Shuara 80 and Fussilat 44. They are widely printed together and read by people who are ill. The grouping is a traditional one; each verse is shown here in full.',
    ],
    faq: [
      { q: 'Which are the six Ayat-e-Shifa?', a: 'Surah Tawbah 9:14, Surah Yunus 10:57, Surah Nahl 16:69, Surah Isra (Bani Israel) 17:82, Surah Shuara 26:80 and Surah Fussilat (Ha Meem Sajdah) 41:44.' },
    ],
    passages: [
      { surah: 9, from: 14, to: 14 },
      { surah: 10, from: 57, to: 57 },
      { surah: 16, from: 69, to: 69 },
      { surah: 17, from: 82, to: 82 },
      { surah: 26, from: 80, to: 80 },
      { surah: 41, from: 44, to: 44 },
    ],
  },
  {
    slug: 'rabbana-duas',
    list: true,
    short: 'Rabbana Duas',
    title: 'Rabbana Duas from the Quran – Arabic, Urdu & English',
    h1: 'Rabbana Duas from the Quran',
    arabicTitle: 'رَبَّنَا',
    description:
      'Read the Rabbana duas of the Quran in order – from "Rabbana taqabbal minna" to "Rabbana atmim lana nurana" – in Arabic with Urdu and English translation and audio.',
    intro: [
      'Many duas in the Quran begin with "Rabbana", Our Lord. They are the prayers of prophets and believers, such as "Rabbana atina fid dunya hasanah" (2:201) and "Rabbana hab lana min azwajina" (25:74).',
      'The whole verse is shown for each dua, so you can see who is speaking and where the dua begins.',
    ],
    faq: [
      { q: 'What does Rabbana mean?', a: 'Rabbana (رَبَّنَا) means "Our Lord". It is how many duas in the Quran begin.' },
      { q: 'Where is "Rabbana atina fid dunya hasanah" in the Quran?', a: 'It is in Surah Al-Baqarah, ayah 201 (2:201).' },
    ],
    passages: [
      { surah: 2, from: 127, to: 128 },
      { surah: 2, from: 201, to: 201 },
      { surah: 2, from: 250, to: 250 },
      { surah: 2, from: 286, to: 286 },
      { surah: 3, from: 8, to: 9 },
      { surah: 3, from: 16, to: 16 },
      { surah: 3, from: 53, to: 53 },
      { surah: 3, from: 147, to: 147 },
      { surah: 3, from: 191, to: 194 },
      { surah: 5, from: 83, to: 83 },
      { surah: 5, from: 114, to: 114 },
      { surah: 7, from: 23, to: 23 },
      { surah: 7, from: 47, to: 47 },
      { surah: 7, from: 89, to: 89 },
      { surah: 7, from: 126, to: 126 },
      { surah: 10, from: 85, to: 85 },
      { surah: 14, from: 38, to: 38 },
      { surah: 14, from: 40, to: 41 },
      { surah: 18, from: 10, to: 10 },
      { surah: 23, from: 109, to: 109 },
      { surah: 25, from: 65, to: 65 },
      { surah: 25, from: 74, to: 74 },
      { surah: 35, from: 34, to: 34 },
      { surah: 40, from: 7, to: 8 },
      { surah: 59, from: 10, to: 10 },
      { surah: 60, from: 4, to: 5 },
      { surah: 66, from: 8, to: 8 },
    ],
  },
  {
    slug: 'sajdah-ayat',
    list: true,
    short: 'Sajdah Ayat',
    title: 'Sajdah in Quran – All 15 Ayat of Sajdah with Translation',
    h1: 'Ayat of Sajdah in the Quran',
    arabicTitle: 'آياتِ سجدہ',
    description:
      'List of all the sajdah ayat in the Quran with surah, ayah and para, each shown in Arabic with Urdu and English translation and audio.',
    intro: [
      'A sajdah (prostration) is made on reciting or hearing certain verses of the Quran. This page shows all 15 places marked in printed copies, from Surah Al-Araf 7:206 to Surah Al-Alaq 96:19.',
      'The schools of law differ on the count: the Hanafi school counts 14 and does not count the second sajdah of Surah Al-Hajj (22:77); the Shafi\'i school also counts 14, with both in Al-Hajj but not the one in Surah Sad (38:24).',
    ],
    faq: [
      { q: 'How many sajdahs are there in the Quran?', a: 'Printed copies mark 15 places. The Hanafi and Shafi\'i schools each count 14, differing over Surah Al-Hajj 22:77 and Surah Sad 38:24.' },
      { q: 'Which surah has two sajdahs?', a: 'Surah Al-Hajj, at ayah 18 and ayah 77. In the Hanafi school the second one is not counted.' },
      { q: 'Which is the first sajdah in the Quran?', a: 'Surah Al-Araf, ayah 206, the last verse of the surah, in the 9th para.' },
    ],
    passages: [
      { surah: 7, from: 206, to: 206 },
      { surah: 13, from: 15, to: 15 },
      { surah: 16, from: 50, to: 50 },
      { surah: 17, from: 109, to: 109 },
      { surah: 19, from: 58, to: 58 },
      { surah: 22, from: 18, to: 18 },
      { surah: 22, from: 77, to: 77 },
      { surah: 25, from: 60, to: 60 },
      { surah: 27, from: 26, to: 26 },
      { surah: 32, from: 15, to: 15 },
      { surah: 38, from: 24, to: 24 },
      { surah: 41, from: 38, to: 38 },
      { surah: 53, from: 62, to: 62 },
      { surah: 84, from: 21, to: 21 },
      { surah: 96, from: 19, to: 19 },
    ],
  },
];

// Ayahs whose dedicated collection page should be the canonical URL.
export const CANONICAL_OVERRIDES: Record<string, string> = {
  '2:255': '/ayatul-kursi',
  '21:87': '/ayat-e-karima',
};
