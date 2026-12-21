/**
 * Interface languages (DESIGN.md 2, 9.5): English (default), Russian and Estonian.
 *
 * The site is static and the language is a setting in the browser, so every interface string is rendered
 * in all three languages and CSS shows the one that `<html data-lang>` names (src/styles/global.css). An
 * inline script in the page head sets `data-lang` from storage before the first paint, so a page never
 * flashes in the wrong language. Islands render visible text the same way through `T`; only attributes and
 * `<option>` texts, which cannot hold three spans, follow `useLang()` after hydration.
 *
 * Word translations follow the interface: English or Russian, both in the Estonian interface.
 * The chosen language is an event in the reader's log (src/lib/state.ts) and is mirrored under its own
 * storage key, which the head script reads.
 */

export type Lang = 'en' | 'ru' | 'et';
export const LANGS: Lang[] = ['en', 'ru', 'et'];
export const DEFAULT_LANG: Lang = 'en';
export const isLang = (x: unknown): x is Lang => x === 'en' || x === 'ru' || x === 'et';

/** Storage key of the language mirror that the head script reads. */
export const LANG_KEY = 'estonian-ci-lang';
/** Window event fired when the page switches language. */
export const LANG_EVENT = 'estonian-ci-lang-change';

/** Each language's name in that language, for the switch. */
export const LANG_NAMES: Record<Lang, string> = { en: 'English', ru: 'Русский', et: 'Eesti' };

/** BCP 47 locale for numbers and dates. */
export const LOCALES: Record<Lang, string> = { en: 'en-GB', ru: 'ru-RU', et: 'et-EE' };

export type Msg = Record<Lang, string>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the argument list differs per message.
export type MsgFn<A extends any[]> = Record<Lang, (...args: A) => string>;

export const num = (lang: Lang, n: number): string => n.toLocaleString(LOCALES[lang]);

const ruRules = new Intl.PluralRules('ru-RU');
/** Russian noun after a number: 1 слово, 2 слова, 5 слов. */
const ru = (n: number, one: string, few: string, many: string) => {
  const r = ruRules.select(n);
  return r === 'one' ? one : r === 'few' ? few : many;
};
/** English and Estonian: singular for exactly one. Estonian numbers take the partitive singular: 2 teksti. */
const one = (n: number, singular: string, plural: string) => (n === 1 ? singular : plural);

/** "12,340 words", "12 340 слов", "12 340 sõna". */
export const wordsN: MsgFn<[number]> = {
  en: (n) => `${num('en', n)} ${one(n, 'word', 'words')}`,
  ru: (n) => `${num('ru', n)} ${ru(n, 'слово', 'слова', 'слов')}`,
  et: (n) => `${num('et', n)} sõna`,
};

export const FORMAT: Record<'story' | 'dialogue' | 'explainer', Msg> = {
  story: { en: 'Story', ru: 'Рассказ', et: 'Lugu' },
  dialogue: { en: 'Dialogue', ru: 'Диалог', et: 'Dialoog' },
  explainer: { en: 'Explainer', ru: 'Статья', et: 'Teabetekst' },
};

export const ui = {
  // Layout
  library: { en: 'Library', ru: 'Библиотека', et: 'Raamatukogu' },
  progress: { en: 'Progress', ru: 'Прогресс', et: 'Edusammud' },
  settings: { en: 'Settings', ru: 'Настройки', et: 'Seaded' },
  about: { en: 'About', ru: 'О проекте', et: 'Projektist' },
  voices: { en: 'Voices', ru: 'Голоса', et: 'Hääled' },
  sections: { en: 'Sections', ru: 'Разделы', et: 'Jaotised' },
  footerFree: {
    en: 'Free and non-commercial. Texts CC BY-NC-SA 4.0.',
    ru: 'Бесплатно и некоммерчески. Тексты под лицензией CC BY-NC-SA 4.0.',
    et: 'Tasuta ja mitteäriline. Tekstid: CC BY-NC-SA 4.0.',
  },
  footerAbout: {
    en: 'About, sources and privacy',
    ru: 'О проекте, источники и приватность',
    et: 'Projektist, allikad ja privaatsus',
  },

  // Library
  libraryLead: {
    en: 'Short Estonian texts for reading practice: stories, dialogues and explainers about Estonia and much else. Each text is graded by Aste, a step of difficulty, and adds a few new words with translations. Start with Aste 1 and read what you like.',
    ru: 'Короткие эстонские тексты для чтения: рассказы, диалоги и статьи об Эстонии и о многом другом. У каждого текста есть Aste, ступень сложности, и в каждом несколько новых слов с переводом. Начните с Aste 1 и читайте то, что нравится.',
    et: 'Lühikesed eestikeelsed tekstid lugemiseks: lood, dialoogid ja teabetekstid Eestist ja paljust muust. Igal tekstil on aste ehk raskusaste ning igas tekstis on mõni uus sõna koos tõlkega. Alusta 1. astmest ja loe seda, mis meeldib.',
  },
  comingSoon: { en: 'The first texts are coming soon.', ru: 'Первые тексты скоро появятся.', et: 'Esimesed tekstid tulevad varsti.' },
  continueSeries: { en: 'Continue the series', ru: 'Продолжить серию', et: 'Jätka sarja' },
  readNext: { en: 'Read next', ru: 'Что читать дальше', et: 'Loe järgmisena' },
  filters: { en: 'Filters', ru: 'Фильтры', et: 'Filtrid' },
  format: { en: 'Format', ru: 'Тип', et: 'Liik' },
  topic: { en: 'Topic', ru: 'Тема', et: 'Teema' },
  series: { en: 'Series', ru: 'Серия', et: 'Sari' },
  unread: { en: 'Unread', ru: 'Непрочитанные', et: 'Lugemata' },
  reviewedFilter: { en: 'Reviewed', ru: 'Проверенные', et: 'Kontrollitud' },
  all: { en: 'All', ru: 'Все', et: 'Kõik' },
  noMatch: { en: 'No texts match these filters.', ru: 'Нет текстов с такими фильтрами.', et: 'Nende filtritega tekste pole.' },
  wordsRead: { en: 'Words read', ru: 'Прочитано слов', et: 'Loetud sõnu' },
  readBadge: {
    en: (n: number) => (n === 1 ? 'read' : `read ${n}×`),
    ru: (n: number) => (n === 1 ? 'прочитан' : `прочитан ${n}×`),
    et: (n: number) => (n === 1 ? 'loetud' : `loetud ${n}×`),
  } satisfies MsgFn<[number]>,
  checkedTitle: { en: 'Checked by a person', ru: 'Проверен человеком', et: 'Inimese kontrollitud' },
  aiTitle: {
    en: 'Written by AI, not yet checked by a person',
    ru: 'Написан ИИ, человек его ещё не проверял',
    et: 'Kirjutanud tehisaru, inimene pole veel kontrollinud',
  },
  backupReminder: {
    en: 'Make a backup: your progress is stored only in this browser.',
    ru: 'Сделайте резервную копию: прогресс хранится только в этом браузере.',
    et: 'Tee varukoopia: sinu edusammud on ainult selles brauseris.',
  },
  backupLink: { en: 'Export it in Settings', ru: 'Экспорт в настройках', et: 'Ekspordi seadetes' },

  // Daily goal (DESIGN.md 7.5)
  dailyGoal: { en: 'Daily goal', ru: 'Цель дня', et: 'Päeva eesmärk' },
  today: { en: 'Today', ru: 'Сегодня', et: 'Täna' },
  goalOf: {
    en: (n: number, goal: number) => `${num('en', n)} / ${num('en', goal)} ${one(goal, 'word', 'words')}`,
    ru: (n: number, goal: number) => `${num('ru', n)} / ${num('ru', goal)} ${ru(goal, 'слово', 'слова', 'слов')}`,
    et: (n: number, goal: number) => `${num('et', n)} / ${num('et', goal)} sõna`,
  } satisfies MsgFn<[number, number]>,
  goalMet: { en: 'Done for today', ru: 'Цель дня выполнена', et: 'Tänane eesmärk on täidetud' },
  goalMetShort: { en: 'daily goal reached', ru: 'цель дня выполнена', et: 'päeva eesmärk täidetud' },
  goalChange: { en: 'change', ru: 'изменить', et: 'muuda' },
  goalClose: { en: 'Done', ru: 'Готово', et: 'Valmis' },
  goalIsOff: { en: 'No daily goal.', ru: 'Цели дня нет.', et: 'Päeva eesmärki pole.' },
  goalSet: { en: 'Set one', ru: 'Задать', et: 'Sea eesmärk' },
  goalOneText: { en: 'one text', ru: 'один текст', et: 'üks tekst' },
  goalMinutes: {
    en: (m: number) => `≈ ${m} min`,
    ru: (m: number) => `≈ ${m} мин`,
    et: (m: number) => `≈ ${m} min`,
  } satisfies MsgFn<[number]>,
  goalOwn: { en: 'Your number', ru: 'Своё число', et: 'Oma arv' },
  goalOff: { en: 'No goal', ru: 'Без цели', et: 'Eesmärgita' },
  goalWords: { en: 'Words a day', ru: 'Слов в день', et: 'Sõnu päevas' },
  goalSave: { en: 'Save', ru: 'Сохранить', et: 'Salvesta' },
  goalSaved: { en: 'Saved.', ru: 'Сохранено.', et: 'Salvestatud.' },
  goalRange: {
    en: (min: string, max: string) => `A whole number from ${min} to ${max}.`,
    ru: (min: string, max: string) => `Целое число от ${min} до ${max}.`,
    et: (min: string, max: string) => `Täisarv ${min} kuni ${max}.`,
  } satisfies MsgFn<[string, string]>,
  goalNote: {
    en: 'The bar fills with the words of the texts you mark as read today; a text read again counts once a day. It starts again at midnight. At A2, about 100 words take a minute of reading or listening.',
    ru: 'Полоса заполняется словами текстов, которые вы сегодня отметили прочитанными; перечитанный текст засчитывается раз в день. В полночь она начинается заново. На уровне A2 около 100 слов — это примерно минута чтения или слушания.',
    et: 'Riba täitub täna loetuks märgitud tekstide sõnadega; uuesti loetud tekst läheb arvesse kord päevas. Keskööl algab riba otsast. A2 tasemel kulub 100 sõna lugemiseks või kuulamiseks ligikaudu minut.',
  },
  goalLegend: { en: '✓ daily goal reached', ru: '✓ цель дня выполнена', et: '✓ päeva eesmärk täidetud' },

  // Series
  seriesKicker: {
    en: (n: number, m: number) => `Series · ${n} of ${m} episodes`,
    ru: (n: number, m: number) => `Серия · вышло ${n} из ${m} эпизодов`,
    et: (n: number, m: number) => `Sari · ilmunud ${n} osa ${m}-st`,
  } satisfies MsgFn<[number, number]>,
  episode: {
    en: (n: number) => `episode ${n}`,
    ru: (n: number) => `эпизод ${n}`,
    et: (n: number) => `${n}. osa`,
  } satisfies MsgFn<[number]>,
  prevEpisode: {
    en: (n: number) => `← Episode ${n}`,
    ru: (n: number) => `← Эпизод ${n}`,
    et: (n: number) => `← ${n}. osa`,
  } satisfies MsgFn<[number]>,
  nextEpisode: {
    en: (n: number) => `Episode ${n} →`,
    ru: (n: number) => `Эпизод ${n} →`,
    et: (n: number) => `${n}. osa →`,
  } satisfies MsgFn<[number]>,
  episodes: { en: 'Episodes', ru: 'Эпизоды', et: 'Osad' },
  firstEpisodeSoon: { en: 'The first episode is coming soon.', ru: 'Первый эпизод скоро появится.', et: 'Esimene osa tuleb varsti.' },

  // Text page
  newWords: { en: 'New words', ru: 'Новые слова', et: 'Uued sõnad' },
  colloq: { en: 'colloq.', ru: 'разг.', et: 'kõnek.' },
  otherWords: {
    en: (n: number) => `Words from other texts (${n})`,
    ru: (n: number) => `Слова из других текстов (${n})`,
    et: (n: number) => `Sõnad teistest tekstidest (${n})`,
  } satisfies MsgFn<[number]>,
  questions: { en: 'Questions', ru: 'Вопросы', et: 'Küsimused' },
  rightOf: {
    en: (r: number, n: number) => `${r} of ${n} right.`,
    ru: (r: number, n: number) => `Верно: ${r} из ${n}.`,
    et: (r: number, n: number) => `Õigeid vastuseid: ${r}/${n}.`,
  } satisfies MsgFn<[number, number]>,
  answerAgain: { en: 'Answer again', ru: 'Ответить заново', et: 'Vasta uuesti' },
  makeup: { en: 'Words by CEFR level', ru: 'Слова по уровням CEFR', et: 'Sõnad CEFR-tasemete kaupa' },
  makeupNote: {
    en: 'Share of the story’s words in the etLex lists; names and numbers are left out.',
    ru: 'Доля слов текста по спискам etLex; имена и числа не учитываются.',
    et: 'Teksti sõnade osa etLexi loendite järgi; nimesid ja arve ei arvestata.',
  },
  otherLevel: { en: 'other', ru: 'другие', et: 'muud' },

  // Read marks
  reading: { en: 'Reading', ru: 'Чтение', et: 'Lugemine' },
  markRead: { en: 'Mark as read', ru: 'Отметить как прочитанный', et: 'Lugesin läbi' },
  readAgain: { en: 'Read again', ru: 'Прочитан ещё раз', et: 'Lugesin uuesti' },
  readTimes: {
    en: (n: number) => (n === 1 ? 'Read once' : `Read ${n} times`),
    ru: (n: number) => `Прочитан ${n} ${ru(n, 'раз', 'раза', 'раз')}`,
    et: (n: number) => `Loetud ${n} ${one(n, 'kord', 'korda')}`,
  } satisfies MsgFn<[number]>,
  countedToday: { en: 'counted for today', ru: 'засчитан сегодня', et: 'täna arvestatud' },
  undo: { en: 'undo', ru: 'отменить', et: 'tühista' },
  plusWords: {
    en: (n: number) => `+${num('en', n)} words read`,
    ru: (n: number) => `+${num('ru', n)} к прочитанным словам`,
    et: (n: number) => `+${num('et', n)} loetud sõna`,
  } satisfies MsgFn<[number]>,
  howWasIt: { en: 'How was it?', ru: 'Как вам текст?', et: 'Kuidas oli?' },
  easy: { en: 'Easy', ru: 'Легко', et: 'Lihtne' },
  fine: { en: 'Fine', ru: 'Нормально', et: 'Paras' },
  hard: { en: 'Hard', ru: 'Трудно', et: 'Raske' },

  // Offline
  offlineSave: { en: 'Save text and audio for offline', ru: 'Сохранить текст и аудио для офлайна', et: 'Salvesta tekst ja heli võrguta lugemiseks' },
  offlineSaved: { en: '✓ Available offline', ru: '✓ Доступен офлайн', et: '✓ Saadaval ka võrguta' },
  offlineRemove: { en: 'remove', ru: 'удалить', et: 'eemalda' },
  offlineSaving: { en: 'Saving…', ru: 'Сохраняю…', et: 'Salvestan…' },
  offlineError: { en: 'Could not save; try again', ru: 'Не удалось сохранить, попробуйте ещё раз', et: 'Salvestamine ebaõnnestus, proovi uuesti' },
  offlineStale: {
    en: 'The offline copy is out of date: save again',
    ru: 'Офлайн-копия устарела: сохраните заново',
    et: 'Võrguta koopia on vananenud: salvesta uuesti',
  },

  // Player (accessible names)
  audio: { en: 'Audio', ru: 'Аудио', et: 'Heli' },
  play: { en: 'Play', ru: 'Воспроизвести', et: 'Esita' },
  pause: { en: 'Pause', ru: 'Пауза', et: 'Paus' },
  back: {
    en: (n: number) => `Back ${n} seconds`,
    ru: (n: number) => `Назад на ${n} секунд`,
    et: (n: number) => `${n} sekundit tagasi`,
  } satisfies MsgFn<[number]>,
  forward: {
    en: (n: number) => `Forward ${n} seconds`,
    ru: (n: number) => `Вперёд на ${n} секунд`,
    et: (n: number) => `${n} sekundit edasi`,
  } satisfies MsgFn<[number]>,
  position: { en: 'Position', ru: 'Позиция', et: 'Asukoht' },
  speed: { en: 'Speed', ru: 'Скорость', et: 'Kiirus' },
  normal: { en: 'Normal', ru: 'Обычная', et: 'Tavaline' },

  // Settings
  language: { en: 'Interface language', ru: 'Язык интерфейса', et: 'Liidese keel' },
  languageNote: {
    en: 'Translations of new words follow the interface: English, Russian, or both in the Estonian interface.',
    ru: 'Переводы новых слов следуют языку интерфейса: английский, русский или оба в эстонском интерфейсе.',
    et: 'Uute sõnade tõlked järgivad liidese keelt: eestikeelses liideses on nii inglise kui ka vene tõlge.',
  },
  audioSpeed: { en: 'Audio speed', ru: 'Скорость аудио', et: 'Heli kiirus' },
  backup: { en: 'Backup and sync', ru: 'Резервная копия и синхронизация', et: 'Varukoopia ja sünkroonimine' },
  backupLead: {
    en: 'Your progress (texts read, ratings, answers, settings) is stored only in this browser. Export it to keep a backup or to move it to another device. Import merges it with what is here and never deletes anything, so you can sync a phone and a computer in either direction.',
    ru: 'Ваш прогресс (прочитанные тексты, оценки, ответы, настройки) хранится только в этом браузере. Экспортируйте его, чтобы сохранить копию или перенести на другое устройство. Импорт объединяет данные с теми, что уже здесь, и ничего не удаляет, поэтому телефон и компьютер можно синхронизировать в любую сторону.',
    et: 'Sinu edusammud (loetud tekstid, hinnangud, vastused, seaded) on ainult selles brauseris. Ekspordi need, et hoida varukoopiat või viia need teise seadmesse. Import liidab andmed siinsetega ega kustuta midagi, nii et telefoni ja arvutit saab sünkroonida mõlemas suunas.',
  },
  iphoneNote: {
    en: 'On iPhone the Home Screen app and Safari keep separate data, and Safari may delete the data of a site you have not opened for 7 days. Move your progress between them with a file or as text.',
    ru: 'На iPhone приложение на экране «Домой» и Safari хранят данные раздельно, а Safari может удалить данные сайта, который вы не открывали 7 дней. Переносите прогресс между ними файлом или текстом.',
    et: 'iPhone’is hoiavad avaekraanilt avatud rakendus ja Safari andmeid eraldi ning Safari võib kustutada nende saitide andmed, mida pole 7 päeva avatud. Vii edusammud ühest teise faili või tekstina.',
  },
  exportH: { en: 'Export', ru: 'Экспорт', et: 'Eksport' },
  exportFile: { en: 'Save to a file', ru: 'Сохранить в файл', et: 'Salvesta faili' },
  shareFile: { en: 'Share as a file…', ru: 'Поделиться файлом…', et: 'Jaga failina…' },
  copyText: { en: 'Copy as text', ru: 'Скопировать как текст', et: 'Kopeeri tekstina' },
  copied: {
    en: 'Copied. On the other device, paste it under Import.',
    ru: 'Скопировано. На другом устройстве вставьте текст в разделе «Импорт».',
    et: 'Kopeeritud. Teises seadmes kleebi see impordi alla.',
  },
  copyFallback: {
    en: 'Copying is not available here: select the text below and copy it.',
    ru: 'Копирование здесь недоступно: выделите текст ниже и скопируйте его.',
    et: 'Kopeerimine pole siin võimalik: vali allolev tekst ja kopeeri see.',
  },
  exported: { en: 'Exported.', ru: 'Экспортировано.', et: 'Eksporditud.' },
  lastExport: {
    en: (d: string) => `Last export from this browser: ${d}.`,
    ru: (d: string) => `Последний экспорт из этого браузера: ${d}.`,
    et: (d: string) => `Viimane eksport sellest brauserist: ${d}.`,
  } satisfies MsgFn<[string]>,
  neverExported: { en: 'Not exported from this browser yet.', ru: 'Из этого браузера ещё не было экспорта.', et: 'Sellest brauserist pole veel eksporditud.' },
  importH: { en: 'Import', ru: 'Импорт', et: 'Import' },
  importFile: { en: 'Import a file', ru: 'Импортировать файл', et: 'Impordi fail' },
  pasteLabel: { en: 'Or paste the text of an export', ru: 'Или вставьте текст экспорта', et: 'Või kleebi ekspordi tekst' },
  importText: { en: 'Import text', ru: 'Импортировать текст', et: 'Impordi tekst' },
  importDone: {
    en: (a: number, d: number) => `Imported. New events: ${a}; already here: ${d}.`,
    ru: (a: number, d: number) => `Импортировано. Новых событий: ${a}; уже были здесь: ${d}.`,
    et: (a: number, d: number) => `Imporditud. Uusi sündmusi: ${a}; juba olemas: ${d}.`,
  } satisfies MsgFn<[number, number]>,
  importSkipped: {
    en: (n: number) => `Skipped as unreadable: ${n}.`,
    ru: (n: number) => `Пропущено как нечитаемые: ${n}.`,
    et: (n: number) => `Vahele jäetud loetamatuid: ${n}.`,
  } satisfies MsgFn<[number]>,
  importForeign: {
    en: 'This is not an export of this site.',
    ru: 'Это не экспорт с этого сайта.',
    et: 'See pole selle saidi eksport.',
  },
  importBroken: {
    en: 'Could not read it. Use a file or the text that Export made.',
    ru: 'Не удалось прочитать. Нужен файл или текст, созданный экспортом.',
    et: 'Seda ei õnnestunud lugeda. Kasuta ekspordi tehtud faili või teksti.',
  },
  importTooBig: { en: 'The file is too large.', ru: 'Файл слишком большой.', et: 'Fail on liiga suur.' },
  wordsReadNow: {
    en: (n: string) => `Words read now: ${n}.`,
    ru: (n: string) => `Теперь прочитано слов: ${n}.`,
    et: (n: string) => `Nüüd loetud sõnu: ${n}.`,
  } satisfies MsgFn<[string]>,
  storageOff: {
    en: 'This browser does not let the site store data, so progress lasts only until the page closes.',
    ru: 'Этот браузер не даёт сайту сохранять данные, поэтому прогресс живёт только до закрытия страницы.',
    et: 'See brauser ei luba saidil andmeid salvestada, seega püsivad edusammud ainult lehe sulgemiseni.',
  },

  // Progress
  progressLead: {
    en: 'Progress counts the texts you mark as read at the end of a text.',
    ru: 'Прогресс считается по текстам, которые вы отметили прочитанными в конце текста.',
    et: 'Edusamme arvestatakse tekstidest, mille oled teksti lõpus loetuks märkinud.',
  },
  nothingRead: {
    en: 'Nothing read yet. At the end of a text, press “Mark as read”.',
    ru: 'Пока ничего не прочитано. В конце текста нажмите «Отметить как прочитанный».',
    et: 'Veel pole midagi loetud. Teksti lõpus vajuta „Lugesin läbi“.',
  },
  toNext: {
    en: (rest: string, next: number) => `${rest} words to Tase ${next}`,
    ru: (rest: string, next: number) => `До Tase ${next}: ${rest} слов`,
    et: (rest: string, next: number) => `${next}. tasemeni veel ${rest} sõna`,
  } satisfies MsgFn<[string, number]>,
  topTase: { en: 'The top of the scale.', ru: 'Вершина шкалы.', et: 'Skaala tipp.' },
  approx: { en: 'approximate, reading only', ru: 'приблизительно, только чтение', et: 'ligikaudne, ainult lugemine' },
  scale: { en: 'The Tase scale', ru: 'Шкала Tase', et: 'Tasemete skaala' },
  scaleNote: {
    en: 'Tase is your level by words read; Aste is the difficulty of a text. The guide assumes about 8-12 encounters before a word sticks.',
    ru: 'Tase — ваш уровень по прочитанным словам; Aste — сложность текста. Ориентир исходит из того, что слово запоминается примерно после 8-12 встреч.',
    et: 'Tase on sinu tase loetud sõnade järgi, aste on teksti raskus. Suunis eeldab, et sõna jääb meelde umbes 8-12 kohtumise järel.',
  },
  guide: { en: 'Rough guide', ru: 'Ориентир', et: 'Suunis' },
  textsRead: { en: 'Texts read', ru: 'Прочитано текстов', et: 'Loetud tekste' },
  rereads: { en: 'Rereads', ru: 'Перечитываний', et: 'Kordusi' },
  readingDays: { en: 'Reading days', ru: 'Дней с чтением', et: 'Lugemispäevi' },
  cefrTitle: { en: 'Words by CEFR level', ru: 'Слова по уровням CEFR', et: 'Sõnad CEFR-tasemete kaupa' },
  met: { en: 'met', ru: 'встречено', et: 'nähtud' },
  familiar: { en: 'familiar', ru: 'знакомо', et: 'tuttav' },
  cefrNote: {
    en: 'Met: words of the list that occur in at least one text you have read. Familiar: met at least 5 times in at least 2 different texts; rereads count. The mark at 80% is a guide: familiar with 80% of the A2 words means a confident A2 in reading. It measures vocabulary, not grammar or speaking.',
    ru: 'Встречено: слова списка, которые есть хотя бы в одном прочитанном тексте. Знакомо: встречено не меньше 5 раз хотя бы в 2 разных текстах; перечитывание считается. Отметка на 80% — ориентир: знакомые 80% слов A2 означают уверенный A2 в чтении. Это мера словаря, а не грамматики или речи.',
    et: 'Nähtud: loendi sõnad, mis on vähemalt ühes sinu loetud tekstis. Tuttav: nähtud vähemalt 5 korda vähemalt kahes eri tekstis; ka uuesti lugemine loeb. Märk 80% juures on suunis: kui 80% A2 sõnadest on tuttavad, loed kindlalt A2 tasemel. See mõõdab sõnavara, mitte grammatikat ega rääkimist.',
  },
  ofList: {
    en: (n: string, total: string) => `${n} of ${total}`,
    ru: (n: string, total: string) => `${n} из ${total}`,
    et: (n: string, total: string) => `${n}/${total}`,
  } satisfies MsgFn<[string, string]>,
  history: { en: 'History by day', ru: 'История по дням', et: 'Lugemine päevade kaupa' },
  again: { en: 'again', ru: 'повторно', et: 'uuesti' },
  showAllDays: {
    en: (n: number) => `Show all ${n} days`,
    ru: (n: number) => `Показать все дни (${n})`,
    et: (n: number) => `Näita kõiki päevi (${n})`,
  } satisfies MsgFn<[number]>,
} as const;

/** Tase thresholds and the rough CEFR guide of DESIGN.md 7.3. */
export const TASE: { from: number; guide: Msg }[] = [
  { from: 0, guide: { en: 'start: A1 known', ru: 'начало: A1 известен', et: 'algus: A1 on selge' } },
  { from: 10_000, guide: { en: 'Aste 1 done, early A2', ru: 'Aste 1 пройдена, начало A2', et: '1. aste läbitud, A2 algus' } },
  { from: 30_000, guide: { en: 'middle of A2', ru: 'середина A2', et: 'A2 keskpaik' } },
  { from: 75_000, guide: { en: 'A2 vocabulary covered, confident A2', ru: 'лексика A2 пройдена, уверенный A2', et: 'A2 sõnavara läbitud, kindel A2' } },
  { from: 150_000, guide: { en: 'middle of B1', ru: 'середина B1', et: 'B1 keskpaik' } },
  { from: 300_000, guide: { en: 'B1 vocabulary covered, confident B1', ru: 'лексика B1 пройдена, уверенный B1', et: 'B1 sõnavara läbitud, kindel B1' } },
  { from: 600_000, guide: { en: 'reading at B2', ru: 'чтение на уровне B2', et: 'lugemine B2 tasemel' } },
];

/** The language the page shows now: what the head script or `applyLang` set. */
export function currentLang(): Lang {
  if (typeof document === 'undefined') return DEFAULT_LANG;
  const l = document.documentElement.dataset.lang;
  return isLang(l) ? l : DEFAULT_LANG;
}

/** Switches the page to `lang` and tells the islands. The page title follows from `data-title-<lang>`. */
export function applyLang(lang: Lang): void {
  const html = document.documentElement;
  if (html.dataset.lang === lang) return;
  html.dataset.lang = lang;
  html.lang = lang;
  const title = html.getAttribute(`data-title-${lang}`);
  if (title) document.title = title;
  window.dispatchEvent(new CustomEvent(LANG_EVENT));
}

/** A string in one language: `tr(lang, ui.all)`, `tr(lang, ui.episode, 3)`. */
export function tr<A extends unknown[]>(lang: Lang, m: Msg | Record<Lang, (...args: A) => string>, ...args: A): string {
  const v = m[lang];
  return typeof v === 'function' ? (v as (...a: A) => string)(...args) : (v as string);
}
