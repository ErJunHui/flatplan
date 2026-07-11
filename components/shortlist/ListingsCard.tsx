import { Kicker } from "@/components/Kicker";

const outlineLink =
  "rounded-lg border border-dark-outline px-3 py-2 text-[13px] font-semibold text-dark-text no-underline";

export function ListingsCard() {
  return (
    <div className="rounded-xl bg-ink px-[22px] py-5 text-dark-text">
      <Kicker dark className="mb-2">
        Where the listings live
      </Kicker>
      <div className="text-[13px] leading-[1.65] text-[#D8D2C4]">
        HDB runs an official, verified listing marketplace on its Flat Portal —
        one listing per flat, sellers verified, prices flagged when &gt;10%
        above recent comparable sales. There&apos;s no public data feed, so
        listings can&apos;t stream into this app — the{" "}
        <strong className="text-dark-text">registered sales here are live</strong>{" "}
        instead. Browse there, then paste contenders into the quick-add below.
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <a
          href="https://homes.hdb.gov.sg/home/finding-a-flat"
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-accent px-3.5 py-2 text-[13px] font-bold text-white no-underline"
        >
          HDB Flat Portal ↗
        </a>
        <a href="https://www.99.co/singapore/sale" target="_blank" rel="noreferrer" className={outlineLink}>
          99.co ↗
        </a>
        <a
          href="https://www.propertyguru.com.sg/property-for-sale"
          target="_blank"
          rel="noreferrer"
          className={outlineLink}
        >
          PropertyGuru ↗
        </a>
      </div>
      <div className="mt-2.5 text-[11px] leading-[1.5] text-dark-muted">
        Full portal features (contacting sellers, booking viewings) need your
        HFE letter + Singpass.
      </div>
    </div>
  );
}
