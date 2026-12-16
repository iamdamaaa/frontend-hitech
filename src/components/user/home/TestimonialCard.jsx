const TESTIMONIALS = [
  {
    id: 'nusa-roastery',
    quote:
      'HiTech unified our CRM pipelines, marketing campaigns, and daily operations into one workspace without adding tool bloat.',
    author: 'Raka Pratama',
    role: 'Operations Lead, Nusa Roastery',
    accentClass: 'bg-[#76ABAE]',
  },
  {
    id: 'karsa-studio',
    quote:
      'Moving our finance tracking and UMKM product catalog onto HiTech cut weekly reporting time in half for our whole team.',
    author: 'Sinta Wijaya',
    role: 'Founder, Karsa Craft Studio',
    accentClass: 'bg-[#E5A93B]',
  },
  {
    id: 'orbit-logistics',
    quote:
      'Automated follow-ups and clear team dashboards helped us close more B2B leads while keeping onboarding effortless.',
    author: 'Dimas Mahendra',
    role: 'Growth Manager, Orbit Logistics',
    accentClass: 'bg-[#FF5722] text-[#EFE8DD]',
  },
];

function TestimonialCard() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="w-full bg-[#EFE8DD] text-[#303841] border-t-2 border-[#303841] py-12 sm:py-16 px-4 sm:px-8 lg:px-16"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 text-xs font-black uppercase tracking-wider bg-[#E5A93B] text-[#303841] border-2 border-[#303841] shadow-[2px_2px_0px_#303841]">
              Customer Stories
            </span>
            <h2
              id="testimonials-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#303841]"
              style={{ fontFamily: 'var(--font-h)' }}
            >
              Trusted by Growing Businesses
            </h2>
          </div>
          <p className="text-sm sm:text-base font-medium text-[#303841]/85 max-w-md">
            Teams use HiTech to automate workflows, track revenue, and scale operations faster.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between bg-[#EFE8DD] border-2 border-[#303841] shadow-[5px_5px_0px_#303841] p-5 sm:p-6 space-y-5"
            >
              <p className="text-sm sm:text-base font-medium leading-relaxed text-[#303841]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="pt-3 border-t-2 border-[#303841]/20 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-[#303841]">{item.author}</h3>
                  <p className="text-xs font-semibold text-[#303841]/80">{item.role}</p>
                </div>
                <span
                  aria-hidden="true"
                  className={`px-2 py-0.5 text-xs font-black border-2 border-[#303841] ${item.accentClass}`}
                >
                  ★ 5.0
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialCard;
