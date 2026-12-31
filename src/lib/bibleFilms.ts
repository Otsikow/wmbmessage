/**
 * Bible Films catalogue.
 *
 * To add a release: append one entry to BIBLE_FILMS and add its still to
 * src/lib/bibleFilmStills.ts. The first entry is the film shown at /films.
 */

export const SITE_URL = "https://messageguide.org";
export const FILMS_PATH = "/films";

export interface FilmChapter {
  /** Position in the film, in whole seconds. */
  start: number;
  label: string;
}

export interface FilmReading {
  /** Book name exactly as the Bible reader knows it, e.g. "Revelation". */
  book: string;
  chapter: number;
  verse?: number;
}

export interface BibleFilm {
  /** URL segment: /films/<slug>. Never change it after release. */
  slug: string;
  title: string;
  /** YouTube video ID. Case sensitive. */
  youtubeId: string;
  producer: string;
  reference: string;
  translation: string;
  duration: string;
  introduction: string;
  note: string;
  chapters: readonly FilmChapter[];
  readAlong: readonly FilmReading[];
}

export const BIBLE_FILMS: readonly BibleFilm[] = [
  {
    slug: "new-jerusalem",
    title: "Inside the New Jerusalem",
    youtubeId: "ZOScsTXPLEI",
    producer: "Bible Believers Ministry (BBMS), Stockton-on-Tees",
    reference: "Revelation 21–22",
    translation: "KJV",
    duration: "5 min",
    introduction:
      "Walk through the gates of pearl, follow the river of life and see the city where there is no night.",
    note:
      "This film is an AI-assisted artistic interpretation with selected King James Bible readings and synthetic narration. The pyramid form of the city, with the throne at its summit, reflects William Marrion Branham’s interpretation in The Future Home of the Heavenly Bridegroom and the Earthly Bride (2 August 1964).",
    chapters: [
      { start: 0, label: "The New Jerusalem descends" },
      { start: 21, label: "The city measured in furlongs" },
      { start: 43, label: "The jasper wall and the angels" },
      { start: 68, label: "Three gates on each side" },
      { start: 82, label: "The names on the foundations" },
      { start: 96, label: "The gates remain open" },
      { start: 108, label: "Many mansions" },
      { start: 125, label: "The twelve precious stones" },
      { start: 155, label: "Gates of pearl and a street of gold" },
      { start: 184, label: "The river of life" },
      { start: 212, label: "The tree of life" },
      { start: 235, label: "The throne of God and of the Lamb" },
      { start: 274, label: "No night there" },
    ],
    readAlong: [
      { book: "Revelation", chapter: 21 },
      { book: "Revelation", chapter: 22 },
      { book: "John", chapter: 14, verse: 2 },
    ],
  },
];

export function getFilmBySlug(slug: string | undefined): BibleFilm | undefined {
  return BIBLE_FILMS.find((film) => film.slug === slug);
}

export function filmPath(film: BibleFilm): string {
  return `${FILMS_PATH}/${film.slug}`;
}

export function filmCanonicalUrl(film: BibleFilm): string {
  return `${SITE_URL}${filmPath(film)}`;
}

export function filmMetaLine(film: BibleFilm): string {
  return `${film.reference} · ${film.translation} · ${film.duration}`;
}

export function filmWatchUrl(film: BibleFilm): string {
  return `https://www.youtube.com/watch?v=${film.youtubeId}`;
}

/**
 * Privacy-enhanced embed URL. Playback only starts by itself when `start`
 * is given, which the page does only after the visitor picks a chapter.
 */
export function filmEmbedUrl(film: BibleFilm, start?: number): string {
  const params = new URLSearchParams({ rel: "0", playsinline: "1", cc_load_policy: "1" });
  if (start !== undefined) {
    params.set("start", String(Math.max(0, Math.floor(start))));
    params.set("autoplay", "1");
  }
  return `https://www.youtube-nocookie.com/embed/${film.youtubeId}?${params.toString()}`;
}

export function formatTimestamp(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(whole / 60))}:${pad(whole % 60)}`;
}

export function readingLabel(reading: FilmReading): string {
  return `${reading.book} ${reading.chapter}${reading.verse ? `:${reading.verse}` : ""}`;
}

export function readingPath(reading: FilmReading): string {
  const params = new URLSearchParams({ book: reading.book, chapter: String(reading.chapter) });
  if (reading.verse) params.set("verse", String(reading.verse));
  return `/bible?${params.toString()}`;
}
