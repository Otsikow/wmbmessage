import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BookOpen, Check, ExternalLink, Link2, Play, Share2 } from "lucide-react";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { usePageMeta } from "@/hooks/usePageMeta";
import {
  BIBLE_FILMS,
  FILMS_PATH,
  SITE_URL,
  filmCanonicalUrl,
  filmEmbedUrl,
  filmMetaLine,
  filmPath,
  filmWatchUrl,
  formatTimestamp,
  getFilmBySlug,
  readingLabel,
  readingPath,
  type BibleFilm,
} from "@/lib/bibleFilms";
import { filmStill } from "@/lib/bibleFilmStills";
import { cn } from "@/lib/utils";

function FilmView({ film, isIndex }: { film: BibleFilm; isIndex: boolean }) {
  const { toast } = useToast();
  const playerRef = useRef<HTMLDivElement>(null);
  // null until the visitor picks a chapter, so nothing plays on page load.
  const [playback, setPlayback] = useState<{ chapter: number; request: number } | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const still = filmStill(film);
  const shareUrl = filmCanonicalUrl(film);
  const metaLine = filmMetaLine(film);
  const activeChapter = playback ? film.chapters[playback.chapter] : undefined;
  const otherFilms = isIndex ? BIBLE_FILMS.filter((other) => other.slug !== film.slug) : [];

  usePageMeta({
    title: isIndex ? "Bible Films — MessageGuide" : `${film.title} — Bible Films | MessageGuide`,
    description: isIndex
      ? `Watch ${film.title}, a ${film.duration} Bible film on ${film.reference} (${film.translation}) by ${film.producer}.`
      : `${film.introduction} ${metaLine}. A Bible film by ${film.producer}.`,
    canonicalUrl: isIndex ? `${SITE_URL}${FILMS_PATH}` : shareUrl,
    imageUrl: still ? `${SITE_URL}${still}` : undefined,
  });

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const playChapter = (index: number) => {
    setPlayback((previous) => ({ chapter: index, request: (previous?.request ?? 0) + 1 }));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    playerRef.current?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  };

  const shareFilm = async () => {
    if (canShare) {
      try {
        await navigator.share({ title: film.title, text: film.introduction, url: shareUrl });
        return;
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast({ title: "Film link copied", description: shareUrl });
    } catch {
      toast({ title: "Couldn't copy the link", description: shareUrl, variant: "destructive" });
    }
  };

  const ShareIcon = copied ? Check : canShare ? Share2 : Link2;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header showBackButton backButtonFallbackPath="/more" pageTitle={isIndex ? undefined : film.title} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-0 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-x-8">
          <div className="min-w-0">
            <div
              ref={playerRef}
              className="relative -mx-4 aspect-video scroll-mt-16 overflow-hidden bg-black bg-cover bg-center sm:mx-0 sm:rounded-2xl sm:border sm:border-border sm:shadow-lg md:scroll-mt-20"
              style={still ? { backgroundImage: `url("${still}")` } : undefined}
            >
              <iframe
                key={playback ? playback.request : "initial"}
                src={filmEmbedUrl(film, activeChapter?.start)}
                title={`${film.title} — ${film.reference} (${film.translation}) film player`}
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <p role="status" aria-live="polite" className="sr-only">
              {activeChapter
                ? `Playing from ${formatTimestamp(activeChapter.start)}: ${activeChapter.label}`
                : ""}
            </p>

            <div className="mt-5 space-y-3 sm:mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Bible Films</p>
              <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-4xl">
                {film.title}
              </h1>
              <p className="text-sm font-medium text-muted-foreground sm:text-base">{metaLine}</p>
              <p className="text-sm text-muted-foreground">A film by {film.producer}</p>
              <p className="max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
                {film.introduction}
              </p>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                <Button type="button" onClick={shareFilm} className="min-h-[44px] w-full sm:w-auto">
                  <ShareIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  {canShare ? "Share film" : "Copy film link"}
                </Button>
                <Button asChild variant="outline" className="min-h-[44px] w-full sm:w-auto">
                  <a href={filmWatchUrl(film)} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" aria-hidden="true" />
                    Watch on YouTube
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <section
            aria-labelledby="film-chapters-title"
            className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <div className="rounded-2xl border border-border bg-card p-2 sm:p-3">
              <h2 id="film-chapters-title" className="px-2 pb-1 pt-2 text-base font-semibold">
                Chapters
              </h2>
              <ol className="space-y-0.5">
                {film.chapters.map((chapter, index) => {
                  const active = playback?.chapter === index;
                  return (
                    <li key={chapter.start}>
                      <button
                        type="button"
                        onClick={() => playChapter(index)}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "flex min-h-[44px] w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-primary/10 font-semibold text-foreground"
                            : "text-foreground hover:bg-muted active:bg-muted",
                        )}
                      >
                        <span className="sr-only">Play from </span>
                        <span className="inline-flex w-14 shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-primary">
                          <Play
                            className={cn("h-3 w-3", active ? "fill-current" : "opacity-60")}
                            aria-hidden="true"
                          />
                          {formatTimestamp(chapter.start)}
                        </span>
                        <span className="min-w-0 flex-1">{chapter.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          <div className="min-w-0 space-y-6 lg:col-start-1">
            <section aria-labelledby="film-read-along-title">
              <h2 id="film-read-along-title" className="text-base font-semibold">
                Read along
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {film.readAlong.map((reading) => (
                  <li key={readingPath(reading)}>
                    <Link
                      to={readingPath(reading)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span className="sr-only">Read </span>
                      {readingLabel(reading)}
                      <span className="sr-only"> in the MessageGuide Bible reader</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <p className="max-w-2xl border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {film.note}
            </p>

            {otherFilms.length > 0 ? (
              <section aria-labelledby="more-films-title">
                <h2 id="more-films-title" className="text-base font-semibold">
                  More films
                </h2>
                <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                  {otherFilms.map((other) => (
                    <li key={other.slug}>
                      <Link
                        to={filmPath(other)}
                        className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="block font-semibold">{other.title}</span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {filmMetaLine(other)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      </main>

      <Footer />
      <Navigation />
    </div>
  );
}

function FilmNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header showBackButton backButtonFallbackPath={FILMS_PATH} />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Film not found</h1>
        <p className="mt-2 text-muted-foreground">
          This film link doesn’t match a film on MessageGuide.
        </p>
        <Button asChild className="mt-6 min-h-[44px]">
          <Link to={FILMS_PATH}>Go to Bible Films</Link>
        </Button>
      </main>
      <Navigation />
    </div>
  );
}

export default function Films() {
  const { slug } = useParams();
  const film = slug ? getFilmBySlug(slug) : BIBLE_FILMS[0];

  if (!film) return <FilmNotFound />;
  return <FilmView key={film.slug} film={film} isIndex={!slug} />;
}
