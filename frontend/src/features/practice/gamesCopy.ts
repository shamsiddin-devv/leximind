import type { InterfaceLanguage } from '../../app/language';
import type { Activity } from '../../shared/types/api';

export const resumeGameLabel = { uz: 'Davom ettirish', en: 'Resume', ru: 'Продолжить' };

const uz = {
  title: 'Games', description: 'So‘z boyligingizni kengaytiring yoki xotirangizni sinab ko‘ring.',
  sections: 'O‘yin bo‘limlari', practiceLesson: 'O‘tilgan darsni mashq qilish', path: 'Learning Path',
  start: 'Boshlash', scores: 'Oxirgi natijalar', points: 'ball',
  groups: [
    ['So‘z o‘yinlari', 'Tarjima, imlo, gap tuzish va tinglab yozish mashqlari.'],
    ['Xotira o‘yinlari', 'So‘zlar, raqamlar va kataklarning tartibini eslab qoling.'],
    ['Darajani aniqlash', 'Inglizcha so‘z boyligingizni CEFR bo‘yicha sinang.'],
  ],
};
export const gamesCopy: Record<InterfaceLanguage, typeof uz> = {
  uz,
  en: {
    title: 'Games', description: 'Build your vocabulary or test your memory.', sections: 'Game sections',
    practiceLesson: 'Practise a completed lesson', path: 'Learning Path', start: 'Start', scores: 'Recent scores', points: 'points',
    groups: [['Word games', 'Practise translation, spelling, sentence building, and listening.'],
      ['Memory games', 'Remember the order of words, digits, and tiles.'],
      ['Placement test', 'Check your English vocabulary level on the CEFR scale.']],
  },
  ru: {
    title: 'Игры', description: 'Пополняйте словарный запас или тренируйте память.', sections: 'Разделы игр',
    practiceLesson: 'Повторить пройденный урок', path: 'Путь обучения', start: 'Начать', scores: 'Последние результаты', points: 'балл.',
    groups: [['Игры со словами', 'Тренируйте перевод, правописание, составление предложений и аудирование.'],
      ['Игры на память', 'Запоминайте порядок слов, цифр и клеток.'],
      ['Тест на уровень', 'Проверьте свой словарный запас английского по шкале CEFR.']],
  },
};

type Translations = Partial<Record<Activity, readonly [title: string, detail: string]>>;
export const gameTranslations: Record<InterfaceLanguage, Translations> = {
  uz: {},
  en: {
    meaning_match: ['Match the meaning', 'Choose the translation that matches the word.'],
    type_word: ['Spelling practice', 'Write the English word from its translation.'],
    word_dictation: ['Word dictation', 'Listen and type the word you hear.'],
    word_rush: ['Speed translation', 'Find the translations in 60 seconds.'],
    finish_sentence: ['Complete the sentence', 'Find the missing word.'],
    build_sentence: ['Build a sentence', 'Put the words in the right order.'],
    sentence_dictation: ['Sentence dictation', 'Listen and type the whole sentence.'],
    mistake_words: ['Review mistakes', 'Practise the words you missed.'],
    word_span: ['Word memory', 'Remember the words and their order.'],
    sequence_memory: ['Number memory', 'Repeat the digits in the original order.'],
    visual_grid: ['Grid memory', 'Select the lit tiles in the right order.'],
    assessment: ['CEFR assessment', 'Qualify for your next English level.'],
  },
  ru: {
    meaning_match: ['Угадайте значение', 'Выберите подходящий перевод слова.'],
    type_word: ['Правописание', 'Напишите английское слово по переводу.'],
    word_dictation: ['Словарный диктант', 'Послушайте и запишите слово.'],
    word_rush: ['Быстрый перевод', 'Подберите переводы за 60 секунд.'],
    finish_sentence: ['Дополните предложение', 'Найдите пропущенное слово.'],
    build_sentence: ['Соберите предложение', 'Расставьте слова в правильном порядке.'],
    sentence_dictation: ['Диктант предложений', 'Послушайте и запишите всё предложение.'],
    mistake_words: ['Работа над ошибками', 'Повторите слова, в которых ошиблись.'],
    word_span: ['Память на слова', 'Запомните слова и порядок, в котором они появились.'],
    sequence_memory: ['Память на числа', 'Повторите цифры в исходном порядке.'],
    visual_grid: ['Память на клетки', 'Выберите подсвеченные клетки по порядку.'],
    assessment: ['Тест CEFR', 'Подтвердите готовность к следующему уровню английского.'],
  },
};
