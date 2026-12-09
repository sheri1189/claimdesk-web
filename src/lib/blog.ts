// Blog posts live here as plain data, so the public site needs no database and no login.
// To add a post: copy one object, change the slug, and add it to POSTS. Newest first is not required; the pages sort by date.

export type Block =
  | { t: 'h2'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'note'; title: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: 'Deadlines' | 'Evidence' | 'Liability' | 'Practice';
  date: string; // YYYY-MM-DD
  minutes: number;
  takeaways: string[];
  body: Block[];
}

export const CATEGORIES = ['Deadlines', 'Evidence', 'Liability', 'Practice'] as const;

const DISCLAIMER = 'General information for freight professionals, not legal advice. Conventions are amended and contracts differ, so check the current text and your own terms before you rely on any date or limit.';
export { DISCLAIMER };

export const POSTS: Post[] = [
  {
    slug: 'cargo-claim-deadlines-air-road-sea',
    title: 'Cargo claim deadlines at a glance: air, road and sea',
    excerpt: 'The notice periods and time bars that decide whether a claim survives, side by side for Montreal, CMR and Hague-Visby.',
    category: 'Deadlines',
    date: '2026-12-09',
    minutes: 6,
    takeaways: [
      'Each mode has two clocks: a short notice period and a longer time bar to start court action.',
      'Notice periods are short (days). Time bars are usually one or two years.',
      'Write to the carrier the same day you find the damage. It costs nothing and protects the claim.',
    ],
    body: [
      { t: 'p', text: 'A cargo claim usually fails for a boring reason: a date was missed. Before liability, evidence or negotiation, two clocks run on every claim. The first is a short notice period, in which you tell the carrier in writing that there is a problem. The second is the time bar, the last day to start court action. Different transport modes set these clocks differently.' },
      { t: 'h2', text: 'The comparison' },
      { t: 'table', head: ['', 'Air (Montreal 1999)', 'Road (CMR)', 'Sea (Hague-Visby)'], rows: [
        ['Notice, damage', '14 days from receipt', 'At delivery if apparent; 7 days (Sundays and holidays excluded) if not apparent', 'At removal if apparent; 3 days if not apparent'],
        ['Notice, delay', '21 days from the goods being placed at the consignee’s disposal', '21 days from the goods being placed at the consignee’s disposal', 'No specific delay regime'],
        ['Time bar', '2 years', '1 year (3 years for wilful misconduct)', '1 year from delivery'],
      ] },
      { t: 'note', title: 'Check the source', text: 'These are the headline rules. Edge cases exist, such as suspension of the CMR period by a written claim and extensions agreed with the carrier. ClaimDesk shows the article each date comes from so you can verify it.' },
      { t: 'h2', text: 'Why the short clock matters more than people think' },
      { t: 'p', text: 'Under Montreal, a missed 14-day complaint for damage is a serious problem: the Convention bars the action against the carrier unless the carrier acted fraudulently. Under Hague-Visby, missing the notice does not by itself end the claim, but it shifts the burden of proof onto you. Either way, the cost of writing a one-paragraph notice is far smaller than the cost of arguing about it later.' },
      { t: 'h2', text: 'A simple habit' },
      { t: 'ol', items: [
        'Open the case the moment damage or loss is found, with the delivery date and the transport mode.',
        'Put the notice deadline and the time bar in the calendar the same day.',
        'Send a short written notice to the carrier straight away, then build the full claim.',
        'Keep proof that it was sent: the email, the courier receipt or the portal confirmation.',
      ] },
      { t: 'p', text: 'If you handle claims across several modes, a tool that calculates both clocks from the delivery date removes the most common source of avoidable loss.' },
    ],
  },
  {
    slug: 'montreal-convention-14-day-rule',
    title: 'The 14-day rule: protecting an air cargo damage claim',
    excerpt: 'What the Montreal Convention requires within 14 days of receipt, what counts as a written complaint, and what to do if you are already late.',
    category: 'Deadlines',
    date: '2026-12-08',
    minutes: 5,
    takeaways: [
      'Damage to air cargo must be complained about in writing within 14 days of receipt.',
      'The complaint does not need to be long. It needs to be written, specific and dated.',
      'If the 14 days are gone, do not stop: check the air waybill, the carrier’s conduct and any agreement.',
    ],
    body: [
      { t: 'p', text: 'For international carriage by air, the Montreal Convention 1999 is the framework that matters. Article 31 requires the person entitled to delivery to complain to the carrier in the case of damage, and to do so promptly and at the latest within 14 days from the date of receipt of the cargo.' },
      { t: 'h2', text: 'What counts as a complaint' },
      { t: 'ul', items: [
        'It must be in writing. A phone call is not enough, even if you follow it up later.',
        'It should identify the shipment: air waybill number, flight or date, consignee, number of pieces.',
        'It should say what is wrong, for example "two cartons crushed, contents visibly damaged", without guessing at the cause.',
        'It should be sent to the carrier, or to its handling agent, in a way you can prove.',
      ] },
      { t: 'h2', text: 'Counting the days' },
      { t: 'p', text: 'The period runs from the date of receipt, not the date the damage was noticed. If the consignee receives the pallet on a Monday and unpacks it ten days later, only four days remain. Receiving staff should therefore record the receipt date and inspect on the spot, rather than leave cartons sealed.' },
      { t: 'h2', text: 'Delay and total loss' },
      { t: 'p', text: 'For delay the complaint period is 21 days from the date the cargo was placed at the consignee’s disposal. For total loss, Article 31 does not set a fixed period of its own, but notifying the carrier in writing as early as possible is still the right move, and the air waybill conditions may add requirements.' },
      { t: 'h2', text: 'If you are already late' },
      { t: 'ol', items: [
        'Do not assume the claim is dead. Read Article 31 and the air waybill terms with the dates in front of you.',
        'Check whether the carrier or its agent accepted or investigated the damage in writing earlier, which can matter.',
        'Send the complaint anyway and keep the evidence. Do not describe the notice as timely if it is not.',
        'Take advice before dropping or settling a high-value claim.',
      ] },
      { t: 'p', text: 'The 2-year time bar for starting court action is separate and runs from arrival at destination. A timely complaint does not extend it.' },
    ],
  },
  {
    slug: 'cmr-reservations-and-the-7-day-window',
    title: 'CMR claims: reservations at delivery and the 7-day window',
    excerpt: 'How to handle apparent and non-apparent damage on road freight, and why the signature on the delivery note matters.',
    category: 'Deadlines',
    date: '2026-12-07',
    minutes: 5,
    takeaways: [
      'Apparent damage needs a reservation at the time of delivery, ideally written on the CMR consignment note.',
      'Non-apparent damage needs a written reservation within 7 days, excluding Sundays and public holidays.',
      'A clean signature on delivery is evidence the goods arrived in good order.',
    ],
    body: [
      { t: 'p', text: 'Road freight between countries that apply the CMR Convention follows a two-track rule. What you can see at delivery must be recorded at delivery. What you cannot see has a short written window afterwards.' },
      { t: 'h2', text: 'Apparent loss or damage' },
      { t: 'p', text: 'If the damage is visible, for example a torn wrapper, crushed corners or missing cartons, the consignee should make a reservation at the time of delivery. In practice, that means writing the specific problem on the consignment note before signing, and photographing it. "Received subject to inspection" is weak. "Four cartons crushed, one pallet wrap torn, see photos" is useful.' },
      { t: 'h2', text: 'Non-apparent loss or damage' },
      { t: 'p', text: 'Some damage only shows when the goods are unpacked. For this, the reservation must be made in writing within 7 days of delivery, and Sundays and public holidays are not counted. Note that the public-holiday exclusion makes the real deadline later than a simple seven-day count.' },
      { t: 'h2', text: 'Delay' },
      { t: 'p', text: 'Compensation for delay needs a written reservation within 21 days from the time the goods were placed at the consignee’s disposal. CMR also limits delay compensation to the carriage charges, so the per-kilo limit for loss or damage does not apply to delay.' },
      { t: 'h2', text: 'The time bar' },
      { t: 'p', text: 'Court action must generally begin within one year, or three years where wilful misconduct is alleged. A written claim to the carrier suspends the period until the carrier rejects it in writing, so keep the carrier’s reply and its date.' },
      { t: 'note', title: 'A practical rule for drivers’ handovers', text: 'Agree internally who writes the reservation, and put a damage-note template in the receiving area. Most missed reservations happen because nobody was sure whose job it was.' },
    ],
  },
  {
    slug: 'cargo-claim-evidence-checklist',
    title: 'The evidence checklist for cargo claims',
    excerpt: 'The photos, documents and records that turn "we think it was damaged in transit" into a claim the carrier cannot easily dismiss.',
    category: 'Evidence',
    date: '2026-12-06',
    minutes: 5,
    takeaways: [
      'Evidence is easiest to collect at the moment of discovery and hard to rebuild later.',
      'Photograph the damage, the packaging and the shipping marks, not just the product.',
      'A complete pack gets faster answers and fewer queries from carriers and insurers.',
    ],
    body: [
      { t: 'p', text: 'Carriers and their insurers ask the same questions in almost every case: what was shipped, what condition was it in, what happened, and what is the loss. A good evidence pack answers these before they are asked.' },
      { t: 'h2', text: 'At discovery' },
      { t: 'ul', items: [
        'Photographs of the outer packaging from several angles, then the inner packaging, then the goods.',
        'A close-up of the shipping marks, labels and waybill or consignment number in the same frame as the damage where possible.',
        'The weight and piece count on arrival compared with the paperwork.',
        'Any temperature, shock or tilt indicators, photographed before they are touched.',
        'Names of the people present and the time of inspection.',
      ] },
      { t: 'h2', text: 'Documents to collect' },
      { t: 'ul', items: [
        'Transport document: air waybill, CMR consignment note or bill of lading, including the signed delivery copy.',
        'Commercial invoice and packing list, to establish value and what was packed.',
        'Delivery receipt and any reservation written on it.',
        'The first written notice to the carrier and proof it was sent.',
        'Repair quotes, disposal records or salvage values to support the amount claimed.',
      ] },
      { t: 'h2', text: 'Keep a timeline' },
      { t: 'p', text: 'A dated list of events (delivered, found, reported, notice sent, carrier replied) is often the most persuasive document in a pack because it shows the claim was handled promptly. It also makes the time bar visible at a glance.' },
      { t: 'h2', text: 'Common gaps' },
      { t: 'ul', items: [
        'Photos of the product but not the packaging, which is what shows how it was handled.',
        'No proof of the sent date on the notice.',
        'Invoices that do not match the packing list.',
        'Photos stored on a personal phone and lost when the handler leaves.',
      ] },
      { t: 'p', text: 'Whatever tool you use, store the evidence against the case itself, so anyone on the team can export the full pack when the carrier asks for it.' },
    ],
  },
  {
    slug: 'liability-limits-sdr-explained',
    title: 'Liability limits explained: SDR per kilo and how to convert',
    excerpt: 'Why the amount you can recover is often capped, how the limits differ by mode, and a worked example you can copy.',
    category: 'Liability',
    date: '2026-12-05',
    minutes: 6,
    takeaways: [
      'Most carriers’ liability is capped by convention, usually by weight, not by the value of the goods.',
      'Limits are expressed in SDR, so you convert using a rate for the relevant date.',
      'A higher declared value, or a carrier’s fault of a kind that breaks the limit, can change the cap.',
    ],
    body: [
      { t: 'p', text: 'It surprises many shippers to learn that a carrier may owe far less than the goods were worth. International conventions cap liability so carriers can price risk. The caps are expressed in Special Drawing Rights (SDR), a unit defined by the IMF, and applied per kilogram or per package.' },
      { t: 'h2', text: 'The headline limits' },
      { t: 'table', head: ['Mode', 'Limit', 'Basis'], rows: [
        ['Air, Montreal 1999', '26 SDR per kg', 'Revised limit effective 28 Dec 2024'],
        ['Road, CMR', '8.33 SDR per kg', 'Gross weight of the goods lost or damaged'],
        ['Sea, Hague-Visby', '666.67 SDR per package or 2 SDR per kg', 'Whichever is higher'],
      ] },
      { t: 'note', title: 'Limits are revised', text: 'The Montreal figure was revised in 2024. Always check the current text, and check which version applies to your shipment date.' },
      { t: 'h2', text: 'A worked example' },
      { t: 'p', text: 'A shipment of electronics moves by air. 180 kg of it arrives damaged and the shipper claims 6,200 USD.' },
      { t: 'ol', items: [
        '180 kg multiplied by 26 SDR per kg gives a limit of 4,680 SDR.',
        'Convert at the SDR rate you are using. At an illustrative 1.05 USD per SDR, that is 4,914 USD.',
        'The claim of 6,200 USD is higher than the cap, so recovery is capped at about 4,914 USD unless an exception applies.',
      ] },
      { t: 'p', text: 'The exchange rate in this example is a sample. Use the rate the convention or your contract tells you to use, for the date it tells you to use.' },
      { t: 'h2', text: 'What can change the cap' },
      { t: 'ul', items: [
        'A special declaration of interest or declared value paid for at the time of booking.',
        'Wilful misconduct or equivalent fault, depending on the convention.',
        'The terms of a forwarder’s own contract, such as BIFA trading conditions, which set their own caps.',
        'Insurance. Cargo insurance responds to the value of the goods and can cover the shortfall.',
      ] },
      { t: 'p', text: 'Knowing the cap early changes how you run the claim: whether to push for full value, claim on insurance for the gap, or settle sensibly.' },
    ],
  },
  {
    slug: 'five-mistakes-that-cost-forwarders-recoveries',
    title: 'Five mistakes that cost freight forwarders their recoveries',
    excerpt: 'Most lost recoveries trace back to the same few habits. Here is what they look like and what to do instead.',
    category: 'Practice',
    date: '2026-12-04',
    minutes: 5,
    takeaways: [
      'Most lost recoveries are process failures, not legal ones.',
      'Visibility of deadlines across the whole team fixes more claims than any template.',
      'Tracking recovery rates by carrier shows where to negotiate harder.',
    ],
    body: [
      { t: 'p', text: 'Claims handling is repetitive work with sharp edges. These are the five patterns that most often turn a recoverable claim into a write-off.' },
      { t: 'h2', text: '1. Claims live in one person’s inbox' },
      { t: 'p', text: 'When a case exists only in a handler’s mailbox and spreadsheet, a holiday or a resignation silently stops the clock. Keep every case, its dates and its evidence in one shared place.' },
      { t: 'h2', text: '2. Deadlines are worked out by hand' },
      { t: 'p', text: 'Counting 14 days, or 7 days excluding Sundays, by hand invites mistakes, and different modes use different rules. Calculate deadlines from the delivery date once, and show them on the case.' },
      { t: 'h2', text: '3. The notice is delayed while the "real" claim is prepared' },
      { t: 'p', text: 'Handlers often wait until the claim is fully costed before writing to the carrier. The short notice period does not wait. Send a brief notice first, and build the claim after.' },
      { t: 'h2', text: '4. Evidence is gathered after the carrier asks' },
      { t: 'p', text: 'By then the packaging has been thrown away and the goods repaired. Collect photographs and documents at discovery, against the case, using a checklist.' },
      { t: 'h2', text: '5. Nobody looks at the pattern' },
      { t: 'p', text: 'Individual claims look like bad luck. Across a quarter, they show which carriers pay, which routes break goods and which claims stall. A recovery rate by carrier is a negotiating tool.' },
      { t: 'note', title: 'Start small', text: 'Pick one change this month: a shared case list, or a rule that the notice goes out the same day. Either will pay for itself on the next claim.' },
    ],
  },
];

export function sortedPosts(): Post[] {
  return [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function related(post: Post, n = 3): Post[] {
  return sortedPosts().filter((p) => p.slug !== post.slug).sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category)).slice(0, n);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function fmtPostDate(iso: string): string {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
