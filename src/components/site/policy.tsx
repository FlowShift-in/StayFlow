export function Policy({ title, intro, parts }: { title: string; intro: string; parts: [string, string][] }) {
  return (
    <section className="wrap pt-8">
      <div className="paper scallop px-6 py-16 sm:px-12 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="display text-[clamp(2.5rem,5vw,5rem)] leading-[0.95]">{title}</h1>
            <p className="mt-7 max-w-[34ch] text-lead">{intro}</p>
            <p className="mt-5">Draft of 19 December 2026.</p>
          </div>
          <div className="space-y-9 lg:col-span-7">
            {parts.map(([heading, text]) => (
              <div key={heading}>
                <h2 className="text-lead font-semibold">{heading}</h2>
                <p className="mt-2 max-w-[62ch]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
