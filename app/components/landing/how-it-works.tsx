const steps = [
  {
    title: "Pick a course",
    detail: "Browse by category and read the full outline before you enrol.",
  },
  {
    title: "Learn in short lessons",
    detail:
      "Watch a lesson, take notes beside it, and test yourself with a quiz.",
  },
  {
    title: "Finish what you start",
    detail:
      "Your dashboard shows every course you are taking and how far along you are.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
      <ol className="mt-10 grid gap-10 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="border-l-2 border-primary pl-6">
            <p className="text-sm font-semibold text-muted-foreground">
              Step {index + 1}
            </p>
            <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-muted-foreground">{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
