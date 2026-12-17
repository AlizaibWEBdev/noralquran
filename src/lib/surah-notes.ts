// What popular surahs are about, and what the hadith collections say of reading them. English pages only.
// Every hadith was checked against its collection (numbering as on sunnah.com). Where a well-known narration is
// graded weak, the page says so: readers search for it and deserve a straight answer.
export interface SurahNote {
  about: string;
  hadith?: { text: string; ref: string }[];
  weak?: string;
  when?: string; // answer to "best time to read"
}

export const SURAH_NOTES: Record<number, SurahNote> = {
  1: {
    about: 'Surah Fatiha is a prayer in seven verses. It praises Allah as Lord of the worlds and Master of the Day of Judgement, declares that He alone is worshipped and asked for help, and asks Him for guidance on the straight path.',
    hadith: [
      { text: 'The Prophet ﷺ called it the greatest surah in the Quran.', ref: 'Sahih al-Bukhari 4474' },
      { text: 'Whoever does not recite Al-Fatiha in the prayer, the prayer is invalid.', ref: 'Sahih al-Bukhari 756' },
    ],
    when: 'It is recited in every rakat of every prayer, so most Muslims read it at least 17 times a day.',
  },
  2: {
    about: 'Surah Baqarah, the longest surah, speaks of believers, disbelievers and hypocrites, the story of Adam, the Children of Israel and the cow that gives the surah its name, Ibrahim and the Kaaba, and laws on fasting, Hajj, marriage, divorce, charity, riba and debts. Ayatul Kursi is its ayah 255.',
    hadith: [
      { text: 'Shaytan runs away from the house in which Surah Baqarah is recited.', ref: 'Sahih Muslim 780' },
      { text: 'Taking hold of it is a blessing and giving it up is a cause of grief; it will plead for its reader together with Surah Al-Imran on the Day of Resurrection.', ref: 'Sahih Muslim 804' },
      { text: 'Whoever recites its last two verses at night, they will suffice him.', ref: 'Sahih al-Bukhari 5009' },
    ],
    when: 'No fixed time is set for the whole surah. Its last two ayat are recited at night, and many people divide the surah into parts by ruku.',
  },
  3: {
    about: 'Surah Al-Imran is named after the family of Imran, the father of Maryam. It tells of Maryam, Zakariya, Yahya and Isa, speaks to the People of the Book, and draws lessons from the battle of Uhud.',
    hadith: [
      { text: 'With Surah Baqarah it is one of "the two bright ones" that will plead for their reader on the Day of Resurrection.', ref: 'Sahih Muslim 804' },
      { text: 'The Prophet ﷺ recited its last ten verses when he woke at night.', ref: 'Sahih al-Bukhari 183' },
    ],
  },
  12: {
    about: 'Surah Yusuf tells one story from beginning to end: the dream of Yusuf, the jealousy of his brothers, the well, the house of the minister in Egypt, prison, his rise to authority and his reunion with his father Yaqub. It teaches patience and trust in the plan of Allah.',
  },
  18: {
    about: 'Surah Kahf tells four stories: the young men who slept in the cave, the owner of two gardens, Musa and the servant of Allah who was given knowledge, and Dhul-Qarnayn. They deal with trials of faith, wealth, knowledge and power.',
    hadith: [
      { text: 'Whoever learns by heart the first ten verses of Surah Kahf will be protected from the Dajjal.', ref: 'Sahih Muslim 809' },
      { text: 'A man was reciting Surah Kahf and a cloud came down over him. The Prophet ﷺ said it was tranquillity (sakinah), which came down because of the Quran.', ref: 'Sahih al-Bukhari 5011' },
    ],
    when: 'On Friday. Narrations in al-Hakim and al-Bayhaqi speak of a light for the one who reads it on Friday; scholars differ on their grading, and reading it on that day is widely recommended. Friday begins at sunset on Thursday and ends at sunset on Friday.',
  },
  19: {
    about: 'Surah Maryam begins with the prayer of Zakariya for a child and the birth of Yahya, then tells of Maryam and the birth of Isa, who spoke in the cradle. It goes on to Ibrahim and his father, and to Musa, Ismail and Idris.',
  },
  20: {
    about: 'Surah Taha is mostly the story of Musa: the call at the fire in the valley of Tuwa, his mission to Pharaoh with his brother Harun, the magicians who believed, the crossing of the sea and the golden calf. It contains the duas "Rabbish rahli sadri" (ayat 25–28) and "Rabbi zidni ilma" (ayah 114).',
  },
  32: {
    about: 'Surah Sajdah speaks of the revelation of the Quran, the creation of man from clay, the return to Allah, and the believers who leave their beds at night to call on their Lord. It has a sajdah at ayah 15.',
    hadith: [{ text: 'The Prophet ﷺ used to recite Surah Sajdah and Surah Insan in the Fajr prayer on Friday.', ref: 'Sahih al-Bukhari 891' }],
    when: 'The Sunnah reported in Sahih al-Bukhari is the Fajr prayer on Friday.',
  },
  36: {
    about: 'Surah Yaseen speaks of the truth of the message, the town that rejected its messengers and the man who came running to support them, the signs of Allah in the earth, the night, the sun and the moon, and the resurrection. It ends with "Kun fayakun": He says "Be", and it is.',
    weak: 'The well-known narration that Yaseen is the heart of the Quran and equals reading the Quran ten times is in Jami at-Tirmidhi (2887), but hadith scholars have graded it weak, and some fabricated. The surah keeps the reward of reading any part of the Quran.',
    when: 'No authentic hadith sets a special time for it. Many people read it in the morning or at night.',
  },
  44: {
    about: 'Surah Dukhan is named after the smoke in ayah 10. It speaks of the blessed night in which the Quran was sent down, the fate of the people of Pharaoh, and the ends of the sinful and the righteous.',
    weak: 'The narrations in Jami at-Tirmidhi (2888 and 2889) about reading it at night and on the night before Friday are graded weak.',
  },
  48: {
    about: 'Surah Fath was revealed after the treaty of Hudaybiyah, which it calls a clear victory. It praises those who gave the pledge under the tree, promises entry to the Sacred Mosque and ends with a description of the companions.',
    hadith: [{ text: 'The Prophet ﷺ said that this surah was dearer to him than all that the sun has risen upon.', ref: 'Sahih al-Bukhari 4177' }],
  },
  55: {
    about: 'Surah Rahman lists the favours of Allah: the Quran, speech, the sun and moon, fruits, the two seas and finally the gardens of Paradise. The question "So which of the favours of your Lord would you deny?" is repeated 31 times.',
    hadith: [{ text: 'The Prophet ﷺ recited it to his companions, who stayed silent, and told them that the jinn had answered better: "We deny none of Your favours, our Lord. Praise is Yours."', ref: 'Jami at-Tirmidhi 3291, graded hasan' }],
    when: 'No authentic hadith sets a special time or number of times for it.',
  },
  56: {
    about: 'Surah Waqiah describes the Day of Judgement and the three groups people will be in: the foremost, the people of the right and the people of the left. It points to seeds, water and fire as signs that Allah can raise the dead.',
    hadith: [{ text: 'The Prophet ﷺ said that Surah Hud, Al-Waqiah, Al-Mursalat, An-Naba and At-Takwir had turned his hair grey.', ref: 'Jami at-Tirmidhi 3297' }],
    weak: 'The narration that whoever reads Surah Waqiah every night will never be touched by poverty is widely quoted, but hadith scholars have graded it weak.',
    when: 'Many people read it at night because of that narration. No authentic hadith sets a time for it.',
  },
  62: {
    about: 'Surah Juma speaks of the sending of the Prophet ﷺ to teach and purify, warns against carrying scripture without acting on it, and commands the believers to leave trade and hurry to the Friday prayer.',
    hadith: [{ text: 'The Prophet ﷺ recited Surah Juma and Surah Munafiqun in the Friday prayer.', ref: 'Sahih Muslim 877' }],
    when: 'On Friday: it is recited in the Friday prayer.',
  },
  67: {
    about: 'Surah Mulk speaks of the One in whose hand is all dominion, who created death and life as a test. It points to the seven heavens without a flaw, the birds in the air and the water in the ground, and warns of the regret of those who did not listen.',
    hadith: [{ text: 'There is a surah of thirty ayat in the Quran that intercedes for a man until he is forgiven: "Tabarakallazi biyadihil mulk".', ref: 'Jami at-Tirmidhi 2891, graded hasan' }],
    when: 'At night before sleeping is the common practice. Jami at-Tirmidhi (2892) reports that the Prophet ﷺ would not sleep until he had recited As-Sajdah and Al-Mulk; scholars differ on its grading.',
  },
  73: {
    about: 'Surah Muzammil, "the one wrapped in garments", calls the Prophet ﷺ to stand in prayer for part of the night, recite the Quran slowly and be patient with those who deny him. Its last ayah lightens the night prayer and asks for what is easy of the Quran.',
    weak: 'Reading it a fixed number of times, such as 11 or 41, comes from later practice and not from a known authentic hadith.',
    when: 'The surah itself is about the night prayer, so many people recite it in tahajjud.',
  },
  76: {
    about: 'Surah Insan, also called Ad-Dahr, reminds man that he was once nothing worth mentioning. It praises those who feed the needy, the orphan and the captive for the sake of Allah alone, and describes their reward in Paradise.',
    hadith: [{ text: 'The Prophet ﷺ used to recite it with Surah Sajdah in the Fajr prayer on Friday.', ref: 'Sahih al-Bukhari 891' }],
  },
  78: {
    about: 'Surah Naba, "the great news", answers those who argue about the resurrection. It points to the earth, the mountains, sleep and rain, and then describes the Day of Decision, Hell and Paradise. It opens the 30th para, Juz Amma.',
  },
  87: {
    about: 'Surah Ala glorifies the name of the Most High, who created and gave everything its proportion. It says that the one who purifies himself, remembers his Lord and prays has succeeded, and that the Hereafter is better and more lasting.',
    hadith: [{ text: 'The Prophet ﷺ used to recite it with Surah Ghashiyah in the two Eid prayers and the Friday prayer.', ref: 'Sahih Muslim 878' }],
  },
  88: {
    about: 'Surah Ghashiyah asks whether the news of the overwhelming event has reached you. It sets faces that are humbled beside faces that are joyful, and asks people to look at the camel, the sky, the mountains and the earth.',
    hadith: [{ text: 'The Prophet ﷺ used to recite it with Surah Ala in the two Eid prayers and the Friday prayer.', ref: 'Sahih Muslim 878' }],
  },
  93: {
    about: 'Surah Duha comforted the Prophet ﷺ after a pause in revelation: his Lord has not left him, and what comes later is better than what came before. It reminds him how he was sheltered, guided and provided for, and asks him to be kind to the orphan and the one who asks.',
    hadith: [{ text: 'It was revealed when the Prophet ﷺ had been ill for two or three nights and a woman said that he had been abandoned.', ref: 'Sahih al-Bukhari 4950' }],
    weak: 'Reading it seven times for a need comes from later practice and not from a known authentic hadith.',
  },
  97: {
    about: 'Surah Qadr says that the Quran was sent down on the Night of Decree, Laylatul Qadr, which is better than a thousand months. The angels come down in it, and it is peace until dawn.',
    hadith: [{ text: 'Whoever stands in prayer on the night of Qadr out of faith and hope for reward, his past sins are forgiven.', ref: 'Sahih al-Bukhari 1901' }],
  },
  108: {
    about: 'Surah Kawthar, the shortest surah, tells the Prophet ﷺ that he has been given Al-Kawthar, commands prayer and sacrifice, and says that the one who hates him is the one cut off.',
    hadith: [{ text: 'The Prophet ﷺ explained Al-Kawthar as a river his Lord has promised him.', ref: 'Sahih Muslim 400' }],
  },
  109: {
    about: 'Surah Kafirun is a clear refusal to mix the worship of Allah with the worship of anything else. It ends "For you is your religion, and for me is my religion."',
    hadith: [{ text: 'The Prophet ﷺ recited Surah Kafirun and Surah Ikhlas in the two sunnah rakats of Fajr.', ref: 'Sahih Muslim 726' }],
  },
  110: {
    about: 'Surah Nasr tells the Prophet ﷺ to praise Allah and seek His forgiveness when help and victory come and people enter the religion in crowds.',
    hadith: [{ text: 'Ibn Abbas said it was the last surah to be revealed as a whole.', ref: 'Sahih Muslim 3024' }],
  },
  112: {
    about: 'Surah Ikhlas states the oneness of Allah in four short verses: He is One, the One all depend on, He has no child and no parent, and nothing is like Him.',
    hadith: [
      { text: 'It is equal to one third of the Quran.', ref: 'Sahih al-Bukhari 5013' },
      { text: 'The Prophet ﷺ recited Ikhlas, Falaq and Nas before sleeping, blew into his hands and wiped them over his body, three times.', ref: 'Sahih al-Bukhari 5017' },
    ],
    when: 'In the morning, in the evening and before sleeping, three times each with Surah Falaq and Surah Nas (Sunan Abi Dawud 5082, Sahih al-Bukhari 5017).',
  },
  113: {
    about: 'Surah Falaq asks the Lord of daybreak for protection from the evil of what He created: darkness when it settles, those who blow on knots, and the envier when he envies.',
    hadith: [
      { text: 'The Prophet ﷺ said that nothing like the verses of Surah Falaq and Surah Nas had ever been seen.', ref: 'Sahih Muslim 814' },
      { text: 'He recited them with Surah Ikhlas before sleeping.', ref: 'Sahih al-Bukhari 5017' },
    ],
    when: 'In the morning, in the evening and before sleeping, three times each with Surah Ikhlas and Surah Nas (Sunan Abi Dawud 5082, Sahih al-Bukhari 5017).',
  },
  114: {
    about: 'Surah Nas asks the Lord, King and God of mankind for protection from the whisperer who withdraws, among jinn and people. It is the last surah of the Quran.',
    hadith: [
      { text: 'The Prophet ﷺ said that nothing like the verses of Surah Falaq and Surah Nas had ever been seen.', ref: 'Sahih Muslim 814' },
      { text: 'He recited them with Surah Ikhlas before sleeping.', ref: 'Sahih al-Bukhari 5017' },
    ],
    when: 'In the morning, in the evening and before sleeping, three times each with Surah Ikhlas and Surah Falaq (Sunan Abi Dawud 5082, Sahih al-Bukhari 5017).',
  },
};
