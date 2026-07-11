// Tab 5 content, ported verbatim from the prototype's `policiesData()` and
// the polCats filter list. Static — no runtime data joins.

export type PolCat = 'eligibility' | 'grants' | 'financing' | 'bto' | 'resale' | 'after';
export type PolFilter = PolCat | 'all';

export interface PolicyItem {
  name: string;
  tag: string; // red-tinted pill, e.g. "Cooling measure"; '' = none
  detail: string;
}

export interface PolicySection {
  cat: PolCat;
  kicker: string;
  title: string;
  tag: string; // beige pill, e.g. "Since Oct 2024"; '' = none
  link: string;
  linkLabel: string;
  items: PolicyItem[];
}

export const POL_FILTERS: [PolFilter, string][] = [
  ['all', 'All'],
  ['eligibility', 'Eligibility'],
  ['grants', 'Grants'],
  ['financing', 'Financing'],
  ['bto', 'Buying new (BTO)'],
  ['resale', 'Buying resale'],
  ['after', 'After you buy'],
];

export const POLICY_SECTIONS: PolicySection[] = [
  { cat: 'eligibility', kicker: 'Applies to new & resale', title: 'Who can buy what', tag: '', link: 'https://www.hdb.gov.sg/residential/buying-a-flat/understanding-your-eligibility-and-housing-loan-options', linkLabel: 'hdb.gov.sg', items: [
    { name: 'Citizenship & age', tag: '', detail: 'At least one buyer must be a Singapore Citizen (two SPRs who have each held PR for 3+ years may buy resale only). Couples and families buy from age 21. Singles (SC) buy from 35 — a 2-room Flexi BTO in any location, or a resale flat of any size, anywhere. The government is reviewing the singles eligibility age; nothing has changed yet.' },
    { name: 'Income ceilings', tag: '', detail: 'New (BTO) family flats: $14,000/mo household income ($21,000 for extended multi-generation families; $7,000 for singles 2-room Flexi). New ECs: $16,000. Resale flats have no income ceiling at all — but HDB loans and CPF grants keep their own limits. The $14k ceiling, unchanged since 2019, is under government review.' },
    { name: 'HFE letter — mandatory', tag: 'Since 2023', detail: 'The HDB Flat Eligibility letter is the single upfront check of your eligibility, grant amounts and HDB loan ceiling. Apply on the HDB Flat Portal before applying for a BTO or exercising a resale OTP. Takes up to 21 days; valid 9 months.' },
    { name: 'One property at a time', tag: '', detail: 'You cannot hold an HDB flat and private property (local or overseas) together as a buyer: BTO applicants must have disposed of private property 30 months before applying; resale buyers must sell theirs within 6 months of the flat purchase — and see the 15-month wait-out under Buying resale.' },
  ]},
  { cat: 'grants', kicker: 'The three stackable grants', title: 'Grants for first-timers', tag: 'Up to $230k combined', link: 'https://www.hdb.gov.sg/residential/buying-a-flat/understanding-your-eligibility-and-housing-loan-options/flat-and-grant-eligibility', linkLabel: 'hdb.gov.sg', items: [
    { name: 'Enhanced CPF Housing Grant (EHG)', tag: 'New + resale', detail: 'Up to $120,000 for families ($60,000 for singles), tiered by average household income over the 12 months before your HFE application — lower income, higher grant. The flat’s remaining lease must cover the youngest owner to age 95, or the grant is pro-rated.' },
    { name: 'CPF Housing Grant', tag: 'Resale only', detail: '$80,000 for a 4-room or smaller resale flat; $50,000 for 5-room or bigger (including Executive and jumbo flats). For first-timer families; amounts are lower if buying with an SPR spouse or as a single.' },
    { name: 'Proximity Housing Grant (PHG)', tag: 'Resale only', detail: '$30,000 to live with parents or children, $20,000 to live within 4 km of them. Not income-tested; claimable once per household. This is the only grant that never applies to BTO.' },
    { name: 'How grants are paid', tag: '', detail: 'All grants are credited to your CPF OA, not handed over as cash. They count toward your downpayment, must be used for this flat, and are refunded to CPF (with 2.5% accrued interest) when you sell — modelled in the Budget tab.' },
  ]},
  { cat: 'financing', kicker: 'Loan & CPF rules', title: 'Financing limits', tag: '', link: 'https://www.cpf.gov.sg/member/home-ownership', linkLabel: 'cpf.gov.sg', items: [
    { name: 'Loan-to-value: 75%', tag: 'Tightened Aug 2024', detail: 'Both HDB and bank loans lend at most 75% of price or valuation (whichever is lower) — the HDB-loan LTV was cut from 80% in August 2024. Downpayment is 25%: fully payable with CPF on an HDB loan; bank loans require at least 5% of the price in cash.' },
    { name: 'MSR 30% · TDSR 55%', tag: '', detail: 'The Mortgage Servicing Ratio caps your monthly instalment at 30% of gross income for any HDB purchase; TDSR caps all debt repayments at 55%. Banks also assess you at a stress-test floor of about 4% — the assumed rate, not the promo rate, sets your ceiling.' },
    { name: 'HDB concessionary loan', tag: '', detail: '2.6% (CPF OA rate + 0.1%), effectively unchanged for decades. Income ceiling $14,000/mo, max tenure 25 years, and the flat must have enough lease to cover you to 95 for full financing. You can refinance HDB → bank later, never bank → HDB.' },
    { name: 'Short leases pro-rate CPF', tag: '', detail: 'If the remaining lease does not cover the youngest buyer to age 95, CPF usage and LTV are pro-rated down. Under 20 years of lease left, CPF cannot be used at all — this is what makes very old flats hard to finance.' },
  ]},
  { cat: 'bto', kicker: 'Buying new', title: 'BTO — Standard, Plus, Prime', tag: 'Since Oct 2024', link: 'https://homes.hdb.gov.sg', linkLabel: 'HDB Flat Portal', items: [
    { name: 'Three classifications', tag: '', detail: 'New launches are classed Standard, Plus or Prime by location attractiveness — the old mature/non-mature split is gone. Plus and Prime flats get extra subsidies upfront in exchange for tighter conditions after.' },
    { name: 'Plus & Prime conditions', tag: 'Stricter', detail: '10-year MOP (vs 5 for Standard), a subsidy clawback on the first resale (a percentage of the resale price is returned to HDB), no renting out the whole flat ever, and future resale buyers must themselves meet BTO-like eligibility including the $14k income ceiling.' },
    { name: 'Supply pipeline', tag: '', detail: 'About 55,000 BTO flats are being launched across 2025–2027 — roughly three exercises a year. Ballot chances are heavily weighted toward first-timer families, with priority schemes for families with three or more children and those applying near parents.' },
    { name: 'Deferred income assessment', tag: '', detail: 'Couples who are both full-time students or NSFs (or within 12 months of graduation) can defer their income assessment until key collection — letting you apply early and be assessed on your income later, when it is likely higher for grants but locked in for the flat.' },
  ]},
  { cat: 'resale', kicker: 'Buying resale', title: 'Resale-specific rules', tag: '', link: 'https://www.hdb.gov.sg/residential/buying-a-flat/buying-procedure-for-resale-flats', linkLabel: 'hdb.gov.sg', items: [
    { name: 'Open market, no income cap', tag: '', detail: 'Any flat size, any town, no income ceiling, no ballot — the trade-off is paying market price. This planner’s flat types (4-room through jumbo) are all fair game for couples and for singles 35+.' },
    { name: '15-month wait-out', tag: 'Cooling measure', detail: 'Private property owners — and anyone who sold private property less than 15 months ago — cannot buy a resale flat yet (30 months if you want an HDB loan or grants). Seniors 55+ moving to a 4-room or smaller flat are exempt. Still in force as of mid-2026; a review has been signalled but nothing announced.' },
    { name: 'COV must be cash', tag: '', detail: 'Anything paid above HDB’s official valuation (Cash Over Valuation) cannot come from loan or CPF. Valuation is only confirmed after you hold the OTP — negotiate with recent transactions in hand (Town explorer → click any town).' },
    { name: 'EIP & SPR quotas', tag: '', detail: 'Every block and neighbourhood carries Ethnic Integration Policy and SPR quotas. A specific flat may be unavailable to your household profile — and the quota also shapes your future buyer pool when you sell. Check the address on the HDB Flat Portal before committing.' },
    { name: 'Plus/Prime resale flats', tag: 'From ~2030s', detail: 'When 10-year-MOP Plus and Prime flats eventually reach the resale market, their buyers must meet BTO-like eligibility (income ceiling included) — worth knowing if long-term resale value drives your choice today.' },
  ]},
  { cat: 'after', kicker: 'After you buy', title: 'MOP, selling & CPF refunds', tag: '', link: 'https://www.hdb.gov.sg/residential/selling-a-flat', linkLabel: 'hdb.gov.sg', items: [
    { name: 'Minimum Occupation Period', tag: '', detail: '5 years for resale flats and Standard BTOs (10 for Plus/Prime) before you may sell, rent out the whole flat, or buy private residential property. Counted from key collection, excluding any period you did not occupy the flat.' },
    { name: 'CPF refund on sale', tag: '', detail: 'Every CPF dollar used — including grants — returns to your CPF with 2.5% compounded accrued interest when you sell. It is still your money, but it comes out of sale proceeds before cash does; see the projection in the Budget tab.' },
    { name: 'Buying private later', tag: '', detail: 'After MOP, citizens may buy private property while keeping the flat — but a second residential property attracts 20% ABSD. Selling the flat first and buying private avoids it (and starts the 15-month clock if you ever return to resale HDB).' },
  ]},
];
