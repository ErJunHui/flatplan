// Tab 4 — vertical timeline of the 7-step resale journey, ported verbatim
// from the prototype. Static content; step 1 carries the pulsing "YOU ARE
// HERE" dot.

const STEPS: { title: string; meta: string; body: string }[] = [
  {
    title: "Explore & budget",
    meta: "", // step 1 shows the YOU ARE HERE badge instead
    body: "Settle your budget envelope, grants, towns and non-negotiables — that's what this app is for. Browse listings to calibrate expectations.",
  },
  {
    title: "Apply for the HFE letter",
    meta: "~up to 21 days · valid 9 months",
    body: "The HDB Flat Eligibility letter confirms your eligibility, exact grant amounts and HDB loan ceiling. Mandatory before you can exercise an OTP. Apply on the HDB Flat Portal with income docs ready.",
  },
  {
    title: "Hunt & view flats",
    meta: "1–4 months, typically",
    body: "View at different times of day. Check afternoon sun, corridor traffic, renovation state, actual walk to MRT. Log each contender in your shortlist here. If going with a bank loan, get In-Principle Approval now.",
  },
  {
    title: "Negotiate & get the OTP",
    meta: "deposit $1–$1,000",
    body: "Seller grants you an Option to Purchase. You then have 21 days to decide. Request a valuation from HDB immediately — any price above valuation is cash out of pocket.",
  },
  {
    title: "Exercise the OTP",
    meta: "within 21 days · up to $4,000 more deposit",
    body: "Valid HFE letter (and bank Letter of Offer, if applicable) required. Total deposit to seller is capped at $5,000.",
  },
  {
    title: "Submit resale application",
    meta: "both parties, within OTP validity",
    body: "Buyer and seller each submit on the HDB Flat Portal ($120 fee each side, typical). HDB verifies and issues acceptance, then approval in ~6–8 weeks.",
  },
  {
    title: "Completion — collect your keys",
    meta: "~8 weeks after acceptance",
    body: "Attend the completion appointment at HDB Hub (or e-complete via lawyers). Pay stamp duty, legal fees and the balance. Keys, then renovation.",
  },
];

export function ProcessTab() {
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-1.5 font-serif text-[30px]">
        From exploring to keys in hand
      </div>
      <div className="mb-[30px] text-sm text-muted">
        A typical resale journey runs 4–6 months once you start hunting
        seriously. You are at step 1.
      </div>

      <div className="flex flex-col">
        {STEPS.map((step, i) => {
          const last = i === STEPS.length - 1;
          return (
            <div key={step.title} className="flex gap-5">
              <div className="flex flex-col items-center">
                {i === 0 ? (
                  <div className="mt-1 h-4 w-4 shrink-0 animate-[pulseDot_2s_infinite] rounded-full bg-accent" />
                ) : (
                  <div className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-sand bg-page" />
                )}
                {!last && <div className="w-0.5 flex-1 bg-input-border" />}
              </div>
              <div className={last ? "" : "pb-[30px]"}>
                <div className="text-base font-bold">
                  {step.title}
                  {i === 0 ? (
                    <span className="ml-2 text-xs font-semibold text-accent">
                      YOU ARE HERE
                    </span>
                  ) : (
                    <span className="ml-2 text-xs font-normal text-muted">
                      {step.meta}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-sm leading-[1.6] text-body">
                  {step.body}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
