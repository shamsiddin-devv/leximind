export type Phrase = { phrase: string; piece: string; meaning: string };
type Form = { text: string; change?: string; explanation: string };
type Contrast = { female: string; male: string; note: string };
type Usage = { forms?: Form[]; phrases?: Phrase[]; contrast?: Contrast; ipa?: string; neutral?: string };

const phrase = (phrase: string, piece: string, meaning: string): Phrase => ({ phrase, piece, meaning });
const form = (text: string, change: string, explanation: string): Form => ({ text, change, explanation });
const contrast = (female: string, male: string, note: string): Contrast => ({ female, male, note });
const sameForm = 'O‘rganilayotgan so‘z ikkala gapda ham bir xil talaffuz qilinadi. Shaxs olmoshi o‘zgaradi.';

export const wordUsage = new Map<string, Usage>([
  ['ability', {
    ipa: '/əˈbɪləti/',
    forms: [
      form('abilities', 'ies', 'Ko‘plikda oxirgi y o‘rniga -ies yoziladi.'),
      form('inability', 'in', 'In- old qo‘shimchasi qobiliyat yoki imkoniyat yo‘qligini bildiradi.'),
    ],
    phrases: [
      phrase('the ability to learn', 'to learn', 'O‘rganish qobiliyati. Ability to dan keyin fe’lning asosiy shakli keladi.'),
      phrase('musical ability', 'musical', 'Musiqiy qobiliyat. Sifat qobiliyatning turini bildiradi.'),
      phrase('show ability', 'show', 'Qobiliyatini namoyish etmoq.'),
    ],
    contrast: contrast('She has the ability to lead.', 'He has the ability to lead.', sameForm),
  }],
  ['abroad', {
    ipa: '/əˈbrɔːd/',
    neutral: 'Bu o‘rin ravishi. Masalan, go abroad birikmasida to qo‘shilmaydi.',
    phrases: [
      phrase('study abroad', 'study', 'Chet elda o‘qimoq.'),
      phrase('go abroad', 'go', 'Chet elga bormoq.'),
      phrase('live abroad', 'live', 'Chet elda yashamoq.'),
    ],
    contrast: contrast('She studies abroad.', 'He studies abroad.', sameForm),
  }],
  ['accept', {
    ipa: '/əkˈsept/',
    forms: [
      form('accepts', 's', 'Oddiy hozirgi zamonda he, she va it bilan.'),
      form('accepted', 'ed', 'O‘tgan zamon va fe’lning uchinchi shakli.'),
      form('accepting', 'ing', 'Davomiy shakl.'),
      form('acceptable', 'able', 'Qabul qilish mumkin bo‘lgan narsani bildiradigan sifat.'),
    ],
    phrases: [
      phrase('accept an offer', 'an offer', 'Taklifni qabul qilmoq.'),
      phrase('accept responsibility', 'responsibility', 'Mas’uliyatni bo‘yniga olmoq.'),
    ],
    contrast: contrast('She accepted the offer.', 'He accepted the offer.', sameForm),
  }],
  ['acceptable', {
    forms: [form('acceptable', 'able', 'Accept fe’liga -able qo‘shilib sifat yasaladi.')],
    phrases: [
      phrase('an acceptable answer', 'answer', 'Qoniqarli javob.'),
      phrase('acceptable to everyone', 'to everyone', 'Hamma uchun maqbul.'),
    ],
    contrast: contrast('She found the answer acceptable.', 'He found the answer acceptable.', sameForm),
  }],
  ['accident', {
    forms: [form('accidents', 's', 'Hodisa yoki avariyalar haqida ko‘plikda aytilganda.')],
    phrases: [
      phrase('a road accident', 'road', 'Yo‘l-transport hodisasi.'),
      phrase('by accident', 'by', 'Tasodifan, ataylab qilmasdan.'),
    ],
    contrast: contrast('She saw the accident.', 'He saw the accident.', sameForm),
  }],
  ['account', {
    forms: [form('accounts', 's', 'Otning ko‘plik shakli.')],
    phrases: [
      phrase('open a bank account', 'bank', 'Bank hisobi ochmoq.'),
      phrase('give an account of the event', 'of the event', 'Voqea qanday bo‘lganini bayon qilmoq.'),
      phrase('account for the difference', 'for', 'Farq sababini tushuntirmoq.'),
    ],
    contrast: contrast('She opened an account.', 'He opened an account.', sameForm),
  }],
]);

const genderPairs = [
  ['girl', 'boy', 'She is a girl.', 'He is a boy.'],
  ['woman', 'man', 'She is the woman I met.', 'He is the man I met.'],
  ['mother', 'father', 'She is my mother.', 'He is my father.'],
  ['sister', 'brother', 'She is my sister.', 'He is my brother.'],
  ['daughter', 'son', 'She is their daughter.', 'He is their son.'],
  ['aunt', 'uncle', 'She is my aunt.', 'He is my uncle.'],
  ['wife', 'husband', 'She is my wife.', 'He is my husband.'],
  ['queen', 'king', 'She became queen.', 'He became king.'],
] as const;

const genderUsage = new Map<string, Contrast>(genderPairs.flatMap(([female, male, she, he]) => {
  const usage = contrast(she, he, `Bu yerda odamni ifodalovchi so‘z ham o‘zgaradi: ${female} va ${male}.`);
  return [[female, usage], [male, usage]] as const;
}));

export function personUsage(word: string, examples: string[]) {
  const pair = genderUsage.get(word) ?? wordUsage.get(word)?.contrast;
  if (pair) return pair;
  for (const example of examples) {
    const match = /^(?:he|she)\s+(.+?)\s*$/iu.exec(example);
    if (!match || /\b(?:he|she|his|her|him|hers|herself|himself|boy|girl|mother|father|wife|husband|man|woman)\b/iu.test(match[1])) continue;
    const predicate = /[.!?]$/.test(match[1]) ? match[1] : match[1] + '.';
    return contrast('She ' + predicate, 'He ' + predicate, sameForm);
  }
}
