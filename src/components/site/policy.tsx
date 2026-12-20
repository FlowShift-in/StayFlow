export function Policy({ title, intro, parts }: { title: string; intro: string; parts: [string, string][] }) {
  return (
    <section className="wrap grid gap-12 pb-16 pt-12 lg:grid-cols-[2fr_3fr] lg:pt-20">
      <div>
        <h1 className="title text-title">{title}</h1>
        <p className="mt-6 max-w-[34ch] text-lead">{intro}</p>
        <p className="mt-4 text-soft">Draft of 19 December 2026.</p>
      </div>
      <div className="space-y-9 rounded-3xl bg-white p-6 sm:p-12">
        {parts.map(([heading, text]) => (
          <div key={heading}>
            <h2 className="text-lead font-semibold">{heading}</h2>
            <p className="mt-2 max-w-[62ch]">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
