# Fieldmark

Carbon labels for local Canadian egg and chicken farms. Hack The Cure · Environmental Development

[Live app](https://fieldmark-canada.vercel.app/) · [Demo farms](https://fieldmark-canada.vercel.app/#start) · [Buyer directory](https://fieldmark-canada.vercel.app/#buyers) · [Factor register](SOURCES.md) · [Sample invoice](examples/fieldmark-example.pdf)

## Demo in one minute

1. Choose **Create my label** and select Willow Creek Farm. The three fictional examples cover eggs in Ontario and Alberta and chicken in Quebec.
2. Keep the flock figures. Under **Feed** attach the [sample PDF](examples/fieldmark-example.pdf). Review the other steps and calculate.
3. For the Ontario example expect 2.17 kg CO₂e/kg, a 1.91–2.46 model interval and class B. Choose a print quantity, use a printer configured on the phone or laptop, or save to PDF. The layout fits two 89 mm labels per row on A4 or Letter with standard margins.
4. Scan the live QR on another device. Expand Feed. A privately received copy of the exact document can be matched against the QR fingerprint. The public page never serves the invoice. Old links without fingerprints still open.
5. In **Simulator**, set feed waste reduction to 5% and select local feed. Together these changes model about 1.76 tonnes of CO₂e avoided annually. Try the solar option in Quebec. Switching to solar can increase the estimate on a low-carbon grid.
6. In **For buyers**, filter by province, open a label, try the demo sponsorship and export a CSV. New labels appear in this browser. In another browser scan the label and choose **View in buyer directory**, or paste its link. A second version of a farm can appear as a separate record.

## Run locally

Use Node.js 22.12+ or 24, npm and a modern browser.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. File fingerprints require localhost or HTTPS. For testing on a separate phone use the production link, since a localhost QR points back to the phone itself. No API keys, account or external database are required.

```sh
npm test
npm run build
npm run check
```

Run the browser checks with the dev server running on port 5173. Set CHROMIUM to the local Chromium executable if it differs from /usr/bin/chromium. Set SITE to an HTTPS deployment URL ending in a slash to run the same checks on a release. The tests use fake evidence in isolated browser contexts. They check a QR decoded from pixels, a six-copy print file in /tmp, evidence restore, another browser, document comparisons, a damaged record, simulator, CSV content, demo sponsorship and mobile widths.

Deploy the contents of dist as a static site, or import the repository into Vercel using Vite, build command npm run build and output directory dist. The existing site was deployed from a tested build. It has no automatic Git sync. Keep the production hostname stable for printed labels.

## Calculation

The [model](src/model.js) uses one year of totals for one product. Sold mass is egg count times mean grams divided by 1,000 or the entered dressed chicken mass. Actual sold mass already reflects losses, so mortality and housing remain descriptive. For chicken, dressing yield also converts live-weight comparisons.

- Feed equals ration mass times the relevant US ration factor. Origin describes the trip. Distance determines its freight.
- Electricity uses the province or territory consumption intensity or rooftop solar. Gas includes CO₂, CH₄ and N₂O. Water uses billed volume.
- Manure CH₄ equals fresh mass × volatile solids fraction × methane potential × 0.67 × management conversion. Direct N₂O equals fresh mass × nitrogen fraction × storage factor × 44/28. Convert each gas to CO₂ equivalents over 100 years.
- Transport uses tonnes of feed times inbound kilometres plus tonnes sold times average delivery kilometres. Multiply the sum by the road freight factor. Packaging uses mass times material intensity.
- Sum the seven stage totals and divide by sold mass. The point estimate uses central factors. Each farm calculation makes 10,000 reproducible independent triangular draws per uncertain factor. The freight factor is shared by the two legs. The interval spans the 250th to 9,750th ordered results. GWP and conversion constants are fixed. The default ±20% sensitivity spread is editable. Direct N₂O uses half to twice the central value. PV uses 26–60 g/kWh. This interval describes modelling assumptions and has no guarantee of 95% real-world coverage.
- Grades A, B, C and D end at 70%, 90%, 110% and 130% of the historical Canadian comparator. E is above 130%. These are internal thresholds. The import bar is a US production reference plus a hypothetical truck route.
- The [simulator](src/scenarios.js) recomputes interacting measures together. Enter net annual costs, including any savings, in CAD. Individual rankings show stand-alone reductions.

## Data and scope

[SOURCES.md](SOURCES.md) gives a linked row per factor. It covers Environment and Climate Change Canada, IPCC 2006 and AR5/AR6, UK DESNZ 2025 and peer-reviewed poultry studies. International proxies, geographic variation and different study boundaries limit comparability. The inventory excludes capital, replacement birds, indirect manure emissions, waste disposal and slaughter or refrigeration outside billed utilities. A lower number alone does not establish a product is environmentally preferable.

Original photos and PDFs are stored in IndexedDB on this browser. The form accepts one file per section. Manual entry and the demo are allowed. There is no OCR or third-party audit. Local storage holds label snapshots and demo sponsorships. The QR fragment contains a public business alias, activity data, evidence types and optional SHA-256 file fingerprints. Enter no personal identifiers. Anyone with the link can read the encoded figures. Fragments stay out of HTTP requests. Deleting a local label removes its saved attachments but cannot revoke a shared link. An exact file match shows identical bytes. It cannot prove authenticity, farm identity or that the figures were entered correctly. The client can generate a different label.

The buyer directory is local plus shared records. Sponsorship is illustrative and takes no payment. Before a commercial pilot, validate Canadian feed data and model boundaries, calibrate uncertainty, add authenticated farm accounts, opt-in shared listings, revocable signed records, independent review and a payment provider. No real supplier claims, customers or measured reductions are asserted.

## Design

React, Vite, Lucide, QRCode React and IndexedDB. DM Sans and DM Serif Display are bundled locally. Original generated rural imagery, stop-and-drag mobile navigation, a spring dial and a reduced-motion mode support a phone-first demo. Visual references include the [meadow motion study](https://it.pinterest.com/pin/1141310730596736887/) and the [product demo structure](https://it.pinterest.com/pin/647040671515236327/). Neither reference video is distributed with the app.
