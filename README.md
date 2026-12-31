# FileSure — A Company's Story

FileSure is a responsive financial-intelligence dashboard that turns a company's filing history into an approachable overview of financial performance, company events, and record-quality observations.

The current experience is a single-company demonstration for **Tarangini Packaging Private Limited**. Its interface is designed as a polished financial product rather than a generic administration template, with responsive navigation, summary cards, financial visualizations, a company timeline, data-quality observations, and an interactive filing explorer.

> **Important:** The supplied dataset explicitly states that the company and every figure are made up. This project is a demonstration and must not be used as verified company, credit, investment, legal, or compliance information.

## Contents

- [What the application does](#what-the-application-does)
- [Application layout](#application-layout)
- [Interactive features](#interactive-features)
- [Data source and interpretation](#data-source-and-interpretation)
- [Data quality observations](#data-quality-observations)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Available commands](#available-commands)
- [Development notes](#development-notes)
- [Current limitations](#current-limitations)

## What the application does

The dashboard brings the filing dataset into one place so a reader can review:

- **Company overview:** company identity, latest reported revenue and profit, growth, margin, filing count, and a shareholder summary.
- **Financial performance:** revenue and profit trends by financial year, with values normalized to lakhs for comparison.
- **Company history:** selected filing and business milestones in a chronological presentation.
- **Data quality:** visible review prompts for duplicates, revised accounts, a missing financial-year accounts record, unit differences, date-format differences, and a filing chronology anomaly.
- **Filing explorer:** searchable, form-filterable source records with a detail drawer for the fields present on each record.
- **Export:** download the currently filtered filing records as a CSV file.

The dashboard reads the supplied JSON data in the browser. It does not connect to the MCA, a company registry, a database, or any external financial-data service.

## Application layout

The application is presented as one scrollable dashboard, with sidebar links to the main sections:

1. **Overview** — company heading and key summary cards.
2. **Financials** — revenue and profit chart and financial insights.
3. **Timeline** — selected milestones, with an expanded view.
4. **Data quality** — review prompts with expandable explanations.
5. **Filing explorer** — source-record table and search/filter controls.

The desktop layout uses a persistent sidebar and a top action bar. At narrow viewport widths, the sidebar becomes a slide-in mobile menu and the dashboard panels stack vertically. The filing table remains horizontally scrollable where necessary.

## Interactive features

### Sidebar navigation

Selecting a section updates its active state and scrolls to that section. On mobile, selecting an item also closes the menu. The company selector currently represents the one company bundled with the application and displays an explanatory notification when selected.

### Theme

Use the moon/sun control in the header or the **Settings** panel to switch between light and dark themes. Theme selection is held in application state and resets when the page is reloaded.

### Financial chart

The period selector changes which years are shown:

- **FY 2016–25** — all available accounts years.
- **FY 2016–20** — available years through FY 2019–20.
- **FY 2021–25** — available years from FY 2021–22 onward.

The chart shows revenue as an area series and profit as a line series. Hover over a data point to see formatted values. Years without an accounts record are not interpolated or filled in.

### Timeline

The timeline initially shows a short selection of milestones. **View all** expands the presentation to include additional narrative entries; **Show less** returns to the shorter view. The expanded narrative is currently authored in the interface rather than generated from every filing.

### Data quality

Select a quality row to expand its description. The explanations identify the records or patterns that prompted review, but they are not automated legal or accounting determinations.

### Filing explorer

- Search across filing ID, form name, financial year, and person name (where present).
- Filter by filing form.
- Select a row to open its filing detail drawer.
- Close the drawer with its close button.
- Use **Export** to download the currently filtered rows as `tarangini-packaging-filings.csv`.

The CSV contains the filing ID, form, filed date, financial year, unit, revenue, profit, shareholders, capital, shares, raised amount, lender, loan amount, person name, and note. Fields not present in an individual record are exported as empty values. The export does not change or normalize the source data.

## Data source and interpretation

The application serves [`public/filings.json`](./public/filings.json) as a static public asset and loads it when the dashboard starts. The original top-level [`filings.json`](./filings.json) is also retained in the workspace as the supplied input. Keep the served public copy in sync with the source input when updating the dataset.

The JSON has this general shape:

```json
{
  "note": "This company and every figure are made up.",
  "company": "Tarangini Packaging Private Limited",
  "filings": [
    {
      "id": "S1014",
      "form": "Accounts",
      "filed": "2017-10-28",
      "financial_year": "2016-17",
      "unit": "rupees",
      "revenue": 1840000,
      "profit": -310000
    }
  ]
}
```

Each filing is an original source record. Depending on its form, optional fields can include:

| Field | Meaning in the supplied records |
| --- | --- |
| `id` | Filing identifier. Identifiers are not assumed to be unique. |
| `form` | Filing/event type, such as Accounts, Annual return, or Director joined. |
| `filed` | Filed date, preserved in its original string format. |
| `financial_year` | Financial year associated with the filing, when provided. |
| `unit` | Unit used for the account's numeric financial fields. |
| `revenue`, `profit` | Financial figures in the unit specified by `unit`. |
| `shareholders` | Shareholder count, when the record provides one. |
| `capital_inr`, `shares`, `raised_inr` | Capital/allotment details, when present. |
| `lender`, `amount_inr` | Loan details, when present. |
| `name`, `directors` | Person name or director list, when present. |
| `note` | Record annotation, including the `Revised` marker. |

### Financial unit conversion

Financial figures from accounts filings are converted to **lakhs of rupees** for the chart and headline comparisons:

| Source unit | Conversion to lakhs |
| --- | --- |
| `rupees` | Divide by 100,000 |
| `lakhs` | Use as supplied |
| `crores` | Multiply by 100 |

Display formatting uses crores for absolute values of at least 100 lakhs and lakhs for smaller values. The underlying filing records are not changed.

### Duplicate and revised accounts handling

The financial chart prepares a display series from accounts records:

- Records are grouped by financial year for charting.
- If an account record is marked `Revised`, that record is selected for that year's chart value.
- The duplicate S1081 entries are represented once in the chart.
- The Filing Explorer continues to show both S1081 source records and the revised S1171 record separately.

This is a presentation rule, not a correction to the underlying data. In particular, a revised filing does not erase or overwrite its original filing in the explorer or the JSON.

### Values and labels

Summary growth compares the latest charted accounts year with the preceding available charted accounts year. It is not a comparison against a year that has no accounts record. The profit margin is calculated as profit divided by revenue for the latest selected accounts record.

Dates, notes, filing IDs, and source numeric values are kept as supplied in the explorer and filing detail view. The application does not infer missing financial figures.

## Data quality observations

The current dashboard includes these review prompts based on the supplied sample:

| Observation | Why it is shown |
| --- | --- |
| Duplicate filing | S1081 appears twice for FY 2018–19, with different date string formats for the same date. |
| Revised accounts | S1171 is marked revised for FY 2021–22, alongside S1166 for that year. |
| Missing statement | No Accounts record is supplied for FY 2020–21. This means the dataset has no such record; it does not establish whether a filing was legally required or filed elsewhere. |
| Mixed financial units | Accounts use rupees, lakhs, and crores across records. |
| Inconsistent date format | The S1081 date `29/10/2019` is formatted differently from the ISO-style dates. |
| Chronological anomaly | The sample's loan-repayment record is dated before the loan-registration filing. The application flags the ordering for review rather than attempting to resolve it. |

These entries are currently fixed sample observations in the interface, not the output of a general-purpose validation engine. The displayed confidence score and shareholder summary are also illustrative dashboard values; they should not be treated as independently calculated assurance metrics.

## Technology stack

- **React** for the user interface.
- **TypeScript** for component and filing data types.
- **Vite** for local development and production builds.
- **Tailwind CSS v4** through the Vite plugin, alongside project-specific CSS variables and styles.
- **Recharts** for the financial trend visualization.
- **Lucide React** for interface icons.

There is no backend, authentication, server-side API, persistence layer, or client-side routing in the current application.

## Project structure

```text
.
├── public/
│   ├── filings.json       # Dataset fetched by the browser
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.tsx            # Dashboard, data mapping, and interaction state
│   ├── index.css          # Theme tokens, layout, and responsive styling
│   ├── main.tsx           # React application entry point
│   └── assets/            # Scaffold assets
├── filings.json           # Supplied input dataset
├── index.html
├── package.json
├── package-lock.json
├── tsconfig*.json
└── vite.config.ts
```

## Getting started

### Prerequisites

- Node.js compatible with the installed Vite version.
- npm.

### Install dependencies

From the project root:

```bash
npm ci
```

### Start the development server

```bash
npm run dev
```

Vite prints the local URL after the server starts. Open that URL in a browser. The development server supports hot module replacement while editing the source.

### Create a production build

```bash
npm run build
```

The TypeScript project build runs before Vite writes the production assets to `dist/`.

### Preview the production build

```bash
npm run preview
```

This serves the already-built `dist/` output locally for a production-style check.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check/build the application and produce production assets. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run Oxlint on the project. |

## Development notes

### Updating the sample data

1. Update the intended source JSON.
2. Copy/synchronize it to `public/filings.json`, because the browser fetches the public asset at `/filings.json`.
3. Preserve raw records, duplicate entries, original date strings, units, and annotations unless the source itself is being corrected.
4. Review the dashboard's sample insights and quality observations if the dataset changes; those narrative elements are currently written for the supplied example.
5. Run `npm run build` to verify TypeScript and the production bundle.

### Styling and themes

Most dashboard colors are defined as CSS custom properties in `src/index.css`. The `.dark` class on the root application element overrides those tokens. Responsive styles in the same file adapt the sidebar, grids, chart, and table for smaller viewports.

### Adding a filing field

When adding a new source field:

1. Extend the `Filing` type in `src/App.tsx`.
2. Add the value to the filing detail drawer if it should be visible to users.
3. Add the field to the CSV header list if it should be included in exports.
4. Keep any new display transformation separate from the raw JSON record.

## Current limitations

- The application is intentionally scoped to one synthetic company and one local JSON dataset.
- Data loading currently has a loading state but no dedicated error/retry state if the JSON asset cannot be fetched or parsed.
- Data-quality observations and some timeline/insight copy are curated for this sample and are not recomputed from arbitrary replacement data.
- The confidence score and shareholder headline value are illustrative and not dynamically validated against all filing records.
- Theme selection is not persisted between page loads.
- Search does not currently match every possible source field; it targets ID, form, financial year, and person name.
- There is no pagination, multi-company switcher, authentication, user preferences storage, or live registry integration.
- Production builds may report a large JavaScript chunk because charting and icon libraries are bundled with the application. The build still completes successfully.

## Design reference

The dashboard's visual direction was informed by the supplied **Dashboard Design System (Community)** reference, adapting its dashboard patterns to the FileSure company-intelligence use case. The original reference is not required at runtime.
