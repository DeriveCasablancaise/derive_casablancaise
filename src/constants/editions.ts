import { versionedHref } from '../lib/programmeLink';

export type EditionYear = '2022' | '2024' | '2026';

export const CATEGORIES = {
  danse: { fr: 'Danse', ar: 'رقص' },
  theatre: { fr: 'Théâtre', ar: 'مسرح' },
  musique: { fr: 'Musique', ar: 'حفلة موسيقية' },
  lectures: { fr: 'Lectures', ar: 'قراءات' },
  cinema: { fr: 'Cinéma', ar: 'سينما' },
  conference: { fr: 'Conférences', ar: 'مؤتمر' },
  ateliers: { fr: 'Ateliers', ar: 'ورش عمل' },
  autres: { fr: 'En Marge...', ar: 'على الهامش' },
  // old 2026 key, kept so stored posts stay valid; shown as autres
  exposition: { fr: 'Expositions', ar: 'معارض' },
  // 2026 only
  performances: { fr: 'Performances', ar: 'عروض أدائية' },
  // old 2026 key, kept so stored posts stay valid; shown as musique
  concert: { fr: 'Concert', ar: 'حفل موسيقي' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

// same keys as CATEGORIES, as the non-empty tuple z.enum and mongoose expect
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [
  CategoryKey,
  ...CategoryKey[],
];

export const isCategoryKey = (x: string): x is CategoryKey =>
  Object.keys(CATEGORIES).includes(x);

export interface Edition {
  year: EditionYear;
  routeBase: 'derive-2024' | 'previous' | 'derive-2026';
  translationNamespace: string | undefined;
  programmePdf: string | undefined;
  // the programme link opens the in-page reader on the PDF itself
  programmeReader?: boolean;
  // key order is the tile order
  categories: readonly CategoryKey[];
  categoryImages: Partial<Record<CategoryKey, string>> | undefined;
  // photo credit of each category image, empty shows nothing
  categoryImageCredits?: Partial<Record<CategoryKey, string>>;
  poster?: { src: string; credit?: string };
  // last day of the festival, YYYY-MM-DD in Casablanca time
  endDate?: string;
}

export const EDITIONS: Record<EditionYear, Edition> = {
  '2022': {
    year: '2022',
    routeBase: 'previous',
    translationNamespace: 'Derive2022',
    programmePdf: '/programme2022.pdf',
    categories: [
      'danse',
      'theatre',
      'musique',
      'lectures',
      'cinema',
      'conference',
      'ateliers',
      'autres',
    ],
    categoryImages: {
      danse: '/assets/categories/2022/danse.jpg',
      theatre: '/assets/categories/2022/theatre.jpg',
      musique: '/assets/categories/2022/musique.jpg',
      lectures: '/assets/categories/2022/lectures.png',
      cinema: '/assets/categories/2022/cinema.jpeg',
      conference: '/assets/categories/2022/rencontres.png',
      ateliers: '/assets/categories/2022/ateliers.jpg',
      autres: '/assets/categories/2022/en-marge.jpg',
    },
    categoryImageCredits: {
      danse: '',
      theatre: '',
      musique: '',
      lectures: '',
      cinema: '',
      conference: '',
      ateliers: '',
      autres: '',
    },
  },
  '2024': {
    year: '2024',
    routeBase: 'derive-2024',
    translationNamespace: 'Derive2024',
    programmePdf: '/programme.pdf',
    categories: [
      'danse',
      'theatre',
      'musique',
      'lectures',
      'cinema',
      'conference',
      'ateliers',
      'autres',
    ],
    categoryImages: {
      danse: '/assets/categories/danse.jpg',
      theatre: '/assets/categories/theatre.jpg',
      musique: '/assets/categories/musique.jpg',
      lectures: '/assets/categories/lectures.jpeg',
      cinema: '/assets/categories/cinema.jpg',
      conference: '/assets/categories/conférences.jpg',
      ateliers: '/assets/categories/ateliers.jpg',
      autres: '/assets/categories/en-marge.jpeg',
    },
    categoryImageCredits: {
      danse: '',
      theatre: '',
      musique: '',
      lectures: '',
      cinema: '',
      conference: '',
      ateliers: '',
      autres: '',
    },
  },
  '2026': {
    year: '2026',
    routeBase: 'derive-2026',
    translationNamespace: 'Derive2026',
    endDate: '2026-12-05',
    programmePdf: '/programme-2026.pdf',
    programmeReader: true,
    // the 2024 order; performances takes the place of lectures
    categories: [
      'danse',
      'theatre',
      'musique',
      'performances',
      'cinema',
      'ateliers',
      'exposition',
      'autres',
    ],
    // a category without its own picture gets the plain brand tile
    categoryImages: {
      danse: '/assets/categories/2026/danse.jpeg',
      theatre: '/assets/categories/2026/theatre.jpg',
      musique: '/assets/categories/2026/concert.webp',
      performances: '/assets/categories/2026/lectures.jpg',
      cinema: '/assets/categories/2026/cinema.png',
      ateliers: '/assets/categories/2026/ateliers.jpeg',
      autres: '/assets/categories/2026/autres.jpg',
      exposition: '/assets/categories/2026/expositions.jpeg',
    },
    categoryImageCredits: {
      danse: '',
      theatre: '',
      musique: '',
      performances: '',
      cinema: '',
      ateliers: '',
      autres: '',
    },
    poster: { src: '/images/affiche-2026.jpg', credit: '' },
  },
};

export const EDITION_YEARS = Object.keys(EDITIONS) as EditionYear[];

// the edition the home page shows; I change it when the next one opens
export const CURRENT_EDITION_YEAR: EditionYear = '2026';

export const isEditionYear = (x: unknown): x is EditionYear =>
  typeof x === 'string' && Object.prototype.hasOwnProperty.call(EDITIONS, x);

// for the ?edition= query parameter: a registry year, or null for anything else
export const parseEditionParam = (value: string | null): EditionYear | null =>
  isEditionYear(value) ? value : null;

export const getEdition = (year: EditionYear): Edition => EDITIONS[year];

// set once per build in next.config.mjs (commit sha, or the build time)
export const PDF_VERSION = process.env.NEXT_PUBLIC_PDF_VERSION;

// the programme URL the link and the reader use, fresh after each deploy
export const programmeHref = (year: EditionYear): string | undefined => {
  const pdf = EDITIONS[year].programmePdf;
  return pdf && versionedHref(pdf, PDF_VERSION);
};

// Paths have no locale prefix, callers add `/${locale}` as before.
export const editionHref = (year: EditionYear) =>
  `/${EDITIONS[year].routeBase}`;

// An edition is over from the day after endDate, in Casablanca time.
// Editions without endDate are the older ones, so they count as over.
export const isEditionOver = (
  edition: Pick<Edition, 'endDate'>,
  now: Date,
): boolean => {
  if (!edition.endDate) return true;
  // en-CA formats as YYYY-MM-DD, which compares as a string
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return today > edition.endDate;
};

export const isEditionCategory = (
  year: EditionYear,
  x: string,
): x is CategoryKey =>
  (EDITIONS[year].categories as readonly string[]).includes(x);

// old keys still stored on some 2026 posts, read as their new category
// until they are re-categorised by hand
export const CATEGORY_ALIASES: Partial<
  Record<EditionYear, Partial<Record<CategoryKey, CategoryKey>>>
> = {
  '2026': {
    concert: 'musique',
    lectures: 'performances',
    exposition: 'autres',
  },
};

// the category a post is shown under in its edition
export const resolveCategory = (
  year: EditionYear,
  key: CategoryKey,
): CategoryKey => CATEGORY_ALIASES[year]?.[key] ?? key;

// every stored key that shows under this category, for queries
export const storedCategoryKeys = (
  year: EditionYear,
  key: CategoryKey,
): CategoryKey[] => {
  const aliases = CATEGORY_ALIASES[year] ?? {};
  const old = (Object.keys(aliases) as CategoryKey[]).filter(
    (k) => aliases[k] === key,
  );
  return [key, ...old];
};

export const categoryHref = (year: EditionYear, categoryId: string) =>
  `${editionHref(year)}/${categoryId}`;

export const postHref = (year: EditionYear, postId: string) =>
  `${editionHref(year)}/post/${postId}`;
