import { ArrowRight, Clapperboard, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { BIBLE_FILMS, filmMetaLine, filmPath } from "@/lib/bibleFilms";
import { filmStill } from "@/lib/bibleFilmStills";

/** Compact home-page link to the latest Bible film. */
export default function BibleFilmsPromo() {
  const film = BIBLE_FILMS[0];
  if (!film) return null;
  const still = filmStill(film);

  return (
    <section aria-labelledby="bible-films-promo-title" className="home-content">
      <Link
        to={filmPath(film)}
        className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:flex-row"
      >
        <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-black sm:aspect-auto sm:min-h-[10rem] sm:w-64 md:w-72">
          {still ? (
            <img
              src={still}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
            />
          ) : null}
          <span className="absolute inset-0 bg-black/15" aria-hidden="true" />
          <span
            className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-900 shadow-lg"
            aria-hidden="true"
          >
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium text-white">
            {film.duration}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-4 sm:p-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
            Bible Films
          </p>
          <h2 id="bible-films-promo-title" className="text-xl font-bold leading-tight sm:text-2xl">
            {film.title}
          </h2>
          <p className="text-sm font-medium text-muted-foreground">{filmMetaLine(film)}</p>
          <p className="text-sm text-muted-foreground sm:text-base">{film.introduction}</p>
          <span className="mt-1 inline-flex min-h-[28px] items-center text-sm font-semibold text-primary">
            Watch the film
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </section>
  );
}
