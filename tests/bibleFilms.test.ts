import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  BIBLE_FILMS,
  filmCanonicalUrl,
  filmEmbedUrl,
  filmMetaLine,
  filmPath,
  filmWatchUrl,
  formatTimestamp,
  getFilmBySlug,
  readingPath,
} from "@/lib/bibleFilms";

const film = getFilmBySlug("new-jerusalem")!;

describe("Bible Films catalogue", () => {
  test("holds exactly one real release", () => {
    assert.equal(BIBLE_FILMS.length, 1);
    assert.equal(film.title, "Inside the New Jerusalem");
    assert.equal(filmMetaLine(film), "Revelation 21–22 · KJV · 5 min");
    assert.equal(getFilmBySlug("missing"), undefined);
  });

  test("has a stable shareable URL", () => {
    assert.equal(filmPath(film), "/films/new-jerusalem");
    assert.equal(filmCanonicalUrl(film), "https://messageguide.org/films/new-jerusalem");
  });

  test("uses only the BBMS video, with its case-sensitive ID", () => {
    assert.equal(film.youtubeId, "ZOScsTXPLEI");
    assert.equal(filmWatchUrl(film), "https://www.youtube.com/watch?v=ZOScsTXPLEI");
  });

  test("embeds through the privacy-enhanced player without autoplay on load", () => {
    const url = new URL(filmEmbedUrl(film));
    assert.equal(url.origin, "https://www.youtube-nocookie.com");
    assert.equal(url.pathname, "/embed/ZOScsTXPLEI");
    assert.equal(url.searchParams.has("autoplay"), false);
    assert.equal(url.searchParams.has("start"), false);
    assert.equal(url.searchParams.get("cc_load_policy"), "1");
  });

  test("a chosen chapter plays from its timestamp in the same player", () => {
    const url = new URL(filmEmbedUrl(film, 184));
    assert.equal(url.pathname, "/embed/ZOScsTXPLEI");
    assert.equal(url.searchParams.get("start"), "184");
    assert.equal(url.searchParams.get("autoplay"), "1");
  });

  test("lists the exact chapter labels and positions", () => {
    assert.deepEqual(
      film.chapters.map((chapter) => `${formatTimestamp(chapter.start)} ${chapter.label}`),
      [
        "00:00 The New Jerusalem descends",
        "00:21 The city measured in furlongs",
        "00:43 The jasper wall and the angels",
        "01:08 Three gates on each side",
        "01:22 The names on the foundations",
        "01:36 The gates remain open",
        "01:48 Many mansions",
        "02:05 The twelve precious stones",
        "02:35 Gates of pearl and a street of gold",
        "03:04 The river of life",
        "03:32 The tree of life",
        "03:55 The throne of God and of the Lamb",
        "04:34 No night there",
      ],
    );
  });

  test("read along links open MessageGuide's own Bible reader", () => {
    assert.deepEqual(film.readAlong.map(readingPath), [
      "/bible?book=Revelation&chapter=21",
      "/bible?book=Revelation&chapter=22",
      "/bible?book=John&chapter=14&verse=2",
    ]);
  });
});
