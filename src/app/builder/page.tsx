import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DemoFilm } from "@/components/DemoFilm";
import { BUILDER_PROFILE, BUILDER_SOCIALS } from "@/lib/builder";

const STACK_PILLS = [
  "Next.js 15",
  "Tailwind v4",
  "React Flow",
  "4-Provider AI Cascade",
  "Photo-to-Map Vision",
  "Voice Milo (Whisper + Edge TTS)",
  "23 Free STEM Labs",
  "Learn & Build Blueprints",
  "Cross-Tab Job Store",
  "Standalone PWA",
];

export default function BuilderPage() {
  const activeSocials = BUILDER_SOCIALS.filter((s) => s.url.trim().length > 0);

  return (
    <AppShell subtitle="Builder" accent="yellow" graphPaper>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Intro + Social Folder Cards */}
        <section className="min-w-0 space-y-6 lg:col-span-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              {BUILDER_PROFILE.role}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Hi, I&apos;m{" "}
              <span
                className="marker-highlight"
                style={{ "--marker-color": "#FFC119" } as React.CSSProperties}
              >
                {BUILDER_PROFILE.name}
              </span>
            </h1>
            <p className="mt-1.5 font-mono text-xs font-bold text-[var(--ink-muted)]">
              AKA {BUILDER_PROFILE.alias} on the internet
            </p>
            <p className="mt-3 text-base font-semibold leading-snug sm:text-lg">
              {BUILDER_PROFILE.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
              {BUILDER_PROFILE.bio}
            </p>

            <div className="mt-4 rounded-2xl border-2 border-[#FFC119] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed">
              <strong className="font-display font-extrabold">Note: </strong>
              <span className="text-[var(--ink-muted)]">
                {BUILDER_PROFILE.quickNote}
              </span>
            </div>
          </div>

          <DemoFilm />

          <div>
            <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              Find Me Online
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {activeSocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target={social.isEmail ? undefined : "_blank"}
                  rel={social.isEmail ? undefined : "noopener noreferrer"}
                  className="group flex flex-col text-left transition-transform hover:-translate-y-0.5"
                >
                  <div className="pl-3">
                    <span
                      className={`inline-block rounded-t-xl px-3 py-1 font-display text-[11px] font-extrabold ${social.tabBg}`}
                    >
                      {social.label}
                    </span>
                  </div>
                  <div
                    className={`flex flex-1 flex-col justify-between rounded-2xl border-[3px] bg-[var(--bg-surface)] p-4 ${social.border}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-display text-base font-extrabold">
                          {social.handle}
                        </p>
                        {social.isEmail ? (
                          <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--ink-primary)]" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition group-hover:text-[var(--ink-primary)]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {social.note}
                      </p>
                    </div>
                    <span className="mt-3 inline-block font-display text-xs font-bold group-hover:underline">
                      {social.isEmail ? "Send email →" : "Open link →"}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Project Card & Judge Links */}
        <aside className="min-w-0 space-y-4 lg:col-span-5">
          <div className="rounded-2xl border-[3px] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A1A]" />
              Built With
            </p>
            <h2 className="mt-1 font-display text-lg font-extrabold">
              FeynMap Architecture
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              Built by Grimm to run smoothly on phones, tablets, laptops, and large monitors with 4-provider failover, cross-tab background jobs, and zero single-API bottlenecks.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {STACK_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-[11px] font-semibold"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-[3px] border-[#FFC119] bg-[var(--bg-surface)] p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              Evaluation & Benchmarks
            </p>
            <h3 className="mt-1 font-display text-base font-extrabold">
              Inspect the 15-Case Live Audit
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              Test root-cause isolation, PhET-first lab routing, and latency
              across 5 subjects live in the browser.
            </p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/eval"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FF7A1A] px-5 py-2.5 font-display text-xs font-extrabold text-[#181A2A] transition hover:brightness-105"
              >
                Open Eval Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-2.5 font-display text-xs font-bold transition hover:border-[var(--ink-primary)]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
