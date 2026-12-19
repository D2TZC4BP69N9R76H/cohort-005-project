import { Link } from "react-router";
import {
  ArrowRight,
  Bookmark,
  CircleCheck,
  ListChecks,
  PlayCircle,
} from "lucide-react";
import { Button } from "~/components/ui/button";

const howYouLearn = [
  {
    icon: PlayCircle,
    title: "Short video lessons",
    detail: "Grouped into modules you can finish in a sitting.",
  },
  {
    icon: ListChecks,
    title: "Quizzes on key lessons",
    detail: "Check you understood a lesson before moving on.",
  },
  {
    icon: CircleCheck,
    title: "Progress tracking",
    detail: "Pick up exactly where you left off, on any device.",
  },
  {
    icon: Bookmark,
    title: "Notes and bookmarks",
    detail: "Keep your own notes and bookmark lessons to come back to.",
  },
];

export function Hero({
  signedIn,
  courseCount,
  categoryCount,
}: {
  signedIn: boolean;
  courseCount: number;
  categoryCount: number;
}) {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[3fr_2fr] lg:py-28">
      <div>
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm font-medium text-muted-foreground">
          <span className="size-2 rounded-full bg-primary" />
          Self-paced courses for developers
        </p>
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Learn to code,
          <br />
          <span className="text-muted-foreground">at your own pace</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Structured courses built by experienced instructors. Track your
          progress, take quizzes, and build real-world skills.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button asChild size="lg">
            <Link to="/courses">
              Browse Courses
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            {signedIn ? (
              <Link to="/dashboard">Go to your dashboard</Link>
            ) : (
              <Link to="/signup">Create a free account</Link>
            )}
          </Button>
        </div>
        <CatalogSize courseCount={courseCount} categoryCount={categoryCount} />
      </div>

      <HowYouLearn />
    </section>
  );
}

function CatalogSize({
  courseCount,
  categoryCount,
}: {
  courseCount: number;
  categoryCount: number;
}) {
  return (
    <dl className="mt-12 flex gap-10 border-t border-border pt-6">
      <div>
        <dt className="text-sm text-muted-foreground">Published courses</dt>
        <dd className="text-3xl font-bold">{courseCount}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Categories</dt>
        <dd className="text-3xl font-bold">{categoryCount}</dd>
      </div>
    </dl>
  );
}

function HowYouLearn() {
  return (
    <div className="rounded-2xl border border-border bg-muted/50 p-8">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        How you learn here
      </h2>
      <ul className="mt-6 space-y-6">
        {howYouLearn.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
