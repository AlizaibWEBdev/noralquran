// Choices shown in settings and the player, shared by the pages and the scripts.

// In the order of src/data/timings.json; `folder` is the recording's place on MP3Quran.net.
export const RECITERS = [
  { name: 'Mishary Rashid Alafasy', folder: 'mishary-alafasy' },
  { name: 'Abu Bakr Al Shatri', folder: 'abubakr-shatri' },
  { name: 'Nasser Al Qatami', folder: 'nasser-qatami' },
  { name: 'Yasser Al Dosari', folder: 'yasser-dosari' },
  { name: 'Hani Ar Rifai', folder: 'hani-rifai' },
];

// Kanzul Iman is in the pages; the other text is fetched by readers who choose it (scripts/urdu.ts).
export const URDU = [
  { id: '', name: 'Kanzul Iman', by: 'Imam Ahmed Raza Khan (Kanzul Iman)' },
  { id: 'jalandhry', name: 'Jalandhry', by: 'Fateh Muhammad Jalandhry' },
];
