import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileDown, Presentation } from "lucide-react";
import Navigation from "@/components/Navigation";
import BackButton from "@/components/BackButton";
import { CHURCH_PRESENTER } from "@/lib/churchPresenter";

export default function Downloads() {
  const { hash, key } = useLocation();
  const presenterHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (hash !== `#${CHURCH_PRESENTER.cardId}`) return;
    const frame = requestAnimationFrame(() => {
      presenterHeading.current?.focus({ preventScroll: true });
      presenterHeading.current?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-8">
      <div className="w-full py-6 sm:py-8">
        <div className="px-4 sm:px-6 md:px-8 lg:px-12 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <BackButton fallbackPath="/more" />
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">Downloads</h1>
          </div>

          <section aria-labelledby={CHURCH_PRESENTER.cardId} className="mb-8">
            <Card className="border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card">
              <CardContent className="grid gap-6 p-5 sm:p-7 md:grid-cols-2 md:gap-8">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Presentation className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h2
                      id={CHURCH_PRESENTER.cardId}
                      ref={presenterHeading}
                      tabIndex={-1}
                      className="scroll-mt-6 text-xl font-bold sm:text-2xl"
                    >
                      {CHURCH_PRESENTER.title}
                    </h2>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                    {CHURCH_PRESENTER.description}
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Includes {CHURCH_PRESENTER.contents}.
                  </p>
                  <Button asChild className="mt-5 min-h-[44px] w-full sm:w-auto">
                    <a
                      href={CHURCH_PRESENTER.downloadUrl}
                      aria-describedby="church-presenter-download-details"
                    >
                      <FileDown className="mr-2 h-4 w-4" aria-hidden="true" />
                      Download Church Presenter
                    </a>
                  </Button>
                  <p id="church-presenter-download-details" className="mt-2 text-xs text-muted-foreground">
                    {CHURCH_PRESENTER.format} · {CHURCH_PRESENTER.size}
                  </p>
                </div>

                <div className="border-t border-border pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <h3 className="font-semibold">Set up for a service</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground marker:font-semibold marker:text-primary">
                    {CHURCH_PRESENTER.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Before the service, test a song and a Bible passage on the audience screen.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>


        </div>
      </div>
      <Navigation />
    </div>
  );
}
