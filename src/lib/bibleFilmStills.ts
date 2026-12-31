import newJerusalemStill from "@/assets/inside-the-new-jerusalem-still.webp.asset.json";
import type { BibleFilm } from "@/lib/bibleFilms";

/** One still per film slug, taken from the film itself. */
const FILM_STILLS: Record<string, string> = {
  "new-jerusalem": newJerusalemStill.url,
};

export function filmStill(film: BibleFilm): string | undefined {
  return FILM_STILLS[film.slug];
}
