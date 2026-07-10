import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const LeadCaptureWizard = lazy(() =>
  import("@/components/leads/LeadCaptureWizard").then((m) => ({ default: m.LeadCaptureWizard })),
);

export const Route = createFileRoute("/lead-capture")({
  head: () => ({
    meta: [
      { title: "Find your college — CampusBandhu" },
      {
        name: "description",
        content: "Answer a few questions and get personalised college matches.",
      },
    ],
  }),
  component: LeadCapturePage,
});

function LeadCapturePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-soft">
      <Header />
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Find colleges <span className="text-gradient">made for you</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Multi-step guide — we filter 50+ colleges by your stream, budget, and city preferences.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading form…
            </div>
          }
        >
          <LeadCaptureWizard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
