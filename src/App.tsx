import { useEffect, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  CircleAlert,
  Download,
  FileCheck2,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'

type Filing = {
  id: string
  form: string
  filed: string
  financial_year?: string
  unit?: string
  revenue?: number
  profit?: number
  shareholders?: number
  capital_inr?: number
  shares?: number
  raised_inr?: number
  lender?: string
  amount_inr?: number
  name?: string
  note?: string
  directors?: string[]
}

type Dataset = { note: string; company: string; filings: Filing[] }

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Financials', icon: TrendingUp },
  { label: 'Timeline', icon: FileText },
  { label: 'Data quality', icon: ShieldCheck, badge: '6' },
  { label: 'Filing explorer', icon: Search },
]

function normalizeInLakhs(value: number, unit?: string) {
  if (unit === 'rupees') return value / 100000
  if (unit === 'lakhs') return value
  if (unit === 'crores') return value * 100
  return null
}

function formatLakhs(value: number) {
  if (Math.abs(value) >= 100) return `₹${(value / 100).toFixed(2)} Cr`
  return `₹${value.toFixed(1)} L`
}

function App() {
  const [data, setData] = useState<Dataset | null>(null)
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const [query, setQuery] = useState('')
  const [formFilter, setFormFilter] = useState('All filings')
  const [period, setPeriod] = useState('FY 2016–25')
  const [selectedFiling, setSelectedFiling] = useState<Filing | null>(null)
  const [expandedQuality, setExpandedQuality] = useState<string | null>(null)
  const [showAllTimeline, setShowAllTimeline] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetch('/filings.json')
      .then((response) => response.json())
      .then(setData)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const accounts = useMemo(() => {
    if (!data) return []
    return data.filings
      .filter((filing) => filing.form === 'Accounts' && filing.financial_year)
      .filter((filing) => filing.note !== 'Revised')
      .reduce<Filing[]>((rows, filing) => {
        const existing = rows.find((row) => row.financial_year === filing.financial_year)
        if (!existing) rows.push(filing)
        return rows
      }, [])
      .map((filing) => {
        const revised = data.filings.find(
          (row) => row.financial_year === filing.financial_year && row.note === 'Revised',
        )
        return revised ?? filing
      })
      .map((filing) => ({
        year: filing.financial_year!,
        revenue: normalizeInLakhs(filing.revenue!, filing.unit)!,
        profit: normalizeInLakhs(filing.profit!, filing.unit)!,
      }))
      .sort((a, b) => a.year.localeCompare(b.year))
  }, [data])

  const filteredFilings = useMemo(() => {
    if (!data) return []
    const term = query.trim().toLowerCase()
    return data.filings.filter((filing) => {
      const matchesSearch =
        !term ||
        filing.id.toLowerCase().includes(term) ||
        filing.form.toLowerCase().includes(term) ||
        filing.financial_year?.toLowerCase().includes(term) ||
        filing.name?.toLowerCase().includes(term)
      const matchesForm = formFilter === 'All filings' || filing.form === formFilter
      return matchesSearch && matchesForm
    })
  }, [data, query, formFilter])

  const latest = accounts[accounts.length - 1]
  const previous = accounts[accounts.length - 2]
  const revenueGrowth = latest && previous
    ? ((latest.revenue - previous.revenue) / previous.revenue) * 100
    : 0
  const profitMargin = latest ? (latest.profit / latest.revenue) * 100 : 0

  const filingTypes = useMemo(
    () => data ? ['All filings', ...Array.from(new Set(data.filings.map((filing) => filing.form)))] : ['All filings'],
    [data],
  )

  const chartAccounts = useMemo(() => {
    if (period === 'FY 2016–20') return accounts.filter((row) => row.year <= '2019-20')
    if (period === 'FY 2021–25') return accounts.filter((row) => row.year >= '2021-22')
    return accounts
  }, [accounts, period])

  const navigateTo = (label: string) => {
    const targets: Record<string, string> = {
      Overview: 'overview',
      Financials: 'financials',
      Timeline: 'timeline',
      'Data quality': 'data-quality',
      'Filing explorer': 'filing-explorer',
    }
    setActiveNav(label)
    setMenuOpen(false)
    document.getElementById(targets[label])?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const exportFilings = () => {
    if (!data) return
    const headers = ['id', 'form', 'filed', 'financial_year', 'unit', 'revenue', 'profit', 'shareholders', 'capital_inr', 'shares', 'raised_inr', 'lender', 'amount_inr', 'name', 'note']
    const escapeCsv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`
    const rows = filteredFilings.map((filing) => headers.map((header) => escapeCsv(filing[header as keyof Filing])).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'tarangini-packaging-filings.csv'
    link.click()
    URL.revokeObjectURL(url)
    setToast(`${filteredFilings.length} filing records exported`)
  }

  if (!data) {
    return <div className="loading-screen">Loading company data…</div>
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-mark"><span>F</span></div>
          <span>FileSure</span>
          <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <button className="company-switcher" onClick={() => setToast('Tarangini Packaging is the only company in this workspace')}>
          <div className="company-avatar">TP</div>
          <div>
            <strong>Tarangini Packaging</strong>
            <span>Private Limited</span>
          </div>
          <ChevronDown size={15} />
        </button>

        <nav>
          <span className="nav-caption">Workspace</span>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className={activeNav === item.label ? 'nav-item active' : 'nav-item'}
                onClick={() => navigateTo(item.label)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.badge && <b>{item.badge}</b>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" onClick={() => setSettingsOpen(true)}><Settings size={17} /><span>Settings</span></button>
          <div className="analyst">
            <div>GP</div>
            <span><strong>Gagan Paul</strong><small>Analyst workspace</small></span>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <main>
        <header>
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Companies</span><b>/</b><strong>Tarangini Packaging</strong></div>
          <div className="header-actions">
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label="Toggle theme">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="export-button" onClick={exportFilings}><Download size={16} />Export</button>
          </div>
        </header>

        <div className="content">
          <section className="page-heading" id="overview">
            <div>
              <div className="eyebrow">Company intelligence</div>
              <h1>{data.company}</h1>
              <p>MCA filing record · Company story</p>
            </div>
            <div className="health-score">
              <div className="score-ring"><span>72</span></div>
              <div><small>Data confidence</small><strong>Review recommended</strong></div>
            </div>
          </section>

          <section className="metrics-grid">
            <article className="metric-card">
              <div className="metric-top"><span>Latest revenue</span><div className="metric-icon blue"><TrendingUp size={16} /></div></div>
              <strong>{latest ? formatLakhs(latest.revenue) : '—'}</strong>
              <div className="metric-change positive"><ArrowUpRight size={14} /> {revenueGrowth.toFixed(1)}% <span>vs prior filing</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Latest profit</span><div className="metric-icon green"><ArrowUpRight size={16} /></div></div>
              <strong>{latest ? formatLakhs(latest.profit) : '—'}</strong>
              <div className="metric-change positive"><ArrowUpRight size={14} /> Profit margin <span>{profitMargin.toFixed(1)}%</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Total filings</span><div className="metric-icon violet"><FileCheck2 size={16} /></div></div>
              <strong>{data.filings.length}</strong>
              <div className="metric-change neutral"><span>Across 9 years</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Shareholders</span><div className="metric-icon amber"><Users size={16} /></div></div>
              <strong>5</strong>
              <div className="metric-change neutral"><span>Latest annual return</span></div>
            </article>
          </section>

          <section className="dashboard-grid" id="financials">
            <article className="panel performance">
              <div className="panel-heading">
                <div><span>Financial performance</span><h2>Revenue & profit trend</h2></div>
                <select className="period-button" value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Financial period">
                  <option>FY 2016–25</option>
                  <option>FY 2016–20</option>
                  <option>FY 2021–25</option>
                </select>
              </div>
              <div className="chart-legend"><span><i className="legend-blue" /> Revenue</span><span><i className="legend-green" /> Profit</span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartAccounts} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                    <defs>
                      <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5b7cfa" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#5b7cfa" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(value) => `${value / 100}Cr`} />
                    <Tooltip formatter={(value) => formatLakhs(Number(value))} contentStyle={{ borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#5b7cfa" strokeWidth={2.5} fill="url(#revenueFill)" />
                    <Line type="monotone" dataKey="profit" stroke="#4a9871" strokeWidth={2} dot={{ r: 3, fill: '#4a9871' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="source-note">Values converted to lakhs for comparison. 2021–22 uses the revised accounts record.</p>
            </article>

            <article className="panel insights">
              <div className="panel-heading"><div><span>Analysis</span><h2>Financial insights</h2></div></div>
              <div className="insight-list">
                <div className="insight-item"><div className="insight-icon positive"><TrendingUp size={15} /></div><div><strong>Revenue recovered sharply</strong><p>Revenue reached ₹11.25 Cr in 2024–25, above the prior lakhs-based records.</p></div></div>
                <div className="insight-item"><div className="insight-icon warning"><CircleAlert size={15} /></div><div><strong>Two records need review</strong><p>2018–19 appears twice and 2021–22 includes revised accounts.</p></div></div>
                <div className="insight-item"><div className="insight-icon neutral"><Building2 size={15} /></div><div><strong>Directors changed</strong><p>Arvind Rao left and Farah Khan joined on 2 December 2020.</p></div></div>
              </div>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel timeline-panel" id="timeline">
              <div className="panel-heading"><div><span>History</span><h2>Company timeline</h2></div><button className="text-button" onClick={() => setShowAllTimeline(!showAllTimeline)}>{showAllTimeline ? 'Show less' : 'View all'}</button></div>
              <div className="timeline">
                {(showAllTimeline ? [
                  ['2016', 'Incorporation', 'Company incorporated with ₹1 lakh authorised capital'],
                  ['2016', 'Accounts filing', 'FY 2016–17 accounts were filed with a revenue of ₹18.40 lakh and loss of ₹3.10 lakh'],
                  ['2017', 'Annual return', 'FY 2016–17 annual return filed; 2 shareholders recorded'],
                  ['2018', 'Accounts filing', 'FY 2017–18 accounts recorded revenue of ₹96.40 lakh and profit of ₹4.10 lakh'],
                  ['2019', 'Credit activity', 'A ₹1.20 Cr loan was registered and later repaid'],
                  ['2019', 'Accounts filing', 'FY 2018–19 accounts showed revenue of ₹214.70 lakh and profit of ₹18.20 lakh'],
                  ['2020', 'Director update', 'Arvind Rao left; Farah Khan joined'],
                  ['2021', 'Accounts filing', 'FY 2019–20 accounts showed revenue of ₹198.30 lakh and loss of ₹22.60 lakh'],
                  ['2025', 'Latest filing', 'Accounts filed for FY 2024–25'],
                ] : [
                  ['2016', 'Incorporation', 'Company incorporated with ₹1 lakh authorised capital'],
                  ['2019', 'Credit activity', 'A ₹1.20 Cr loan was registered and later repaid'],
                  ['2020', 'Director update', 'Arvind Rao left; Farah Khan joined'],
                  ['2025', 'Latest filing', 'Accounts filed for FY 2024–25'],
                ]).map(([year, title, text]) => (
                  <div className="timeline-row" key={`${year}-${title}`}><div className="timeline-year">{year}</div><div className="timeline-dot" /><div><strong>{title}</strong><p>{text}</p></div></div>
                ))}
              </div>
            </article>

            <article className="panel quality-panel" id="data-quality">
              <div className="panel-heading"><div><span>Validation centre</span><h2>Data quality</h2></div><div className="quality-count">6 checks</div></div>
              <div className="quality-list">
                {[
                  ['Duplicate filing', 'S1081 · 2018–19', 'warning'],
                  ['Revised accounts', 'S1171 · 2021–22', 'warning'],
                  ['Missing statement', '2020–21', 'danger'],
                  ['Mixed financial units', 'Rupees / lakhs / crores', 'info'],
                  ['Inconsistent date format', '29/10/2019', 'info'],
                  ['Chronological anomaly', 'Repayment predates filing', 'danger'],
                ].map(([title, detail, tone]) => (
                  <button
                    className={expandedQuality === title ? 'quality-row expanded' : 'quality-row'}
                    key={title}
                    onClick={() => setExpandedQuality(expandedQuality === title ? null : title)}
                  >
                    <span className={`quality-dot ${tone}`} />
                    <span className="quality-copy"><strong>{title}</strong><small>{detail}</small></span>
                    <ChevronDown size={14} />
                    {expandedQuality === title && <p className="quality-detail">{title === 'Duplicate filing' ? 'Filing S1081 is listed twice with one date in DD/MM/YYYY format and one in YYYY-MM-DD format.' : title === 'Revised accounts' ? 'S1171 is marked Revised for FY 2021–22 and should be compared with S1166.' : title === 'Missing statement' ? 'No Accounts record is present for FY 2020–21.' : title === 'Mixed financial units' ? 'The dataset mixes rupees, lakhs and crores across different filing records.' : title === 'Inconsistent date format' ? '29/10/2019 uses DD/MM/YYYY while other filed dates use YYYY-MM-DD.' : 'S1190 repays the loan in 2019, before the later original date format record was filed in 2020.'}</p>}
                  </button>
                ))}
              </div>
            </article>
          </section>

          <section className="panel explorer-panel" id="filing-explorer">
            <div className="panel-heading">
              <div><span>Source records</span><h2>Filing explorer</h2></div>
              <div className="table-actions">
                <label className="search-box"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search filings" /></label>
                <select value={formFilter} onChange={(event) => setFormFilter(event.target.value)}>
                  {filingTypes.map((type) => <option key={type}>{type}</option>)}
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Filing ID</th><th>Form</th><th>Filed</th><th>Financial year</th><th>Status / source detail</th></tr></thead>
                <tbody>
                  {filteredFilings.map((filing) => (
                    <tr
                      className="filing-row"
                      key={`${filing.id}-${filing.form}-${filing.filed}`}
                      onClick={() => setSelectedFiling(filing)}
                      onKeyDown={(event) => event.key === 'Enter' && setSelectedFiling(filing)}
                      tabIndex={0}
                    >
                      <td><strong>{filing.id}</strong></td>
                      <td>{filing.form}</td>
                      <td>{filing.filed}</td>
                      <td>{filing.financial_year ?? '—'}</td>
                      <td>{filing.note === 'Revised' ? <span className="tag revised">Revised</span> : <span className="tag">Original record</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      {selectedFiling && (
        <aside className="detail-drawer" aria-label="Filing details">
          <div className="drawer-header">
            <div><span>Original filing record</span><h2>{selectedFiling.id}</h2></div>
            <button onClick={() => setSelectedFiling(null)} aria-label="Close filing details"><X size={18} /></button>
          </div>
          <div className="drawer-status">{selectedFiling.note === 'Revised' ? 'Revised record' : 'Source record'}</div>
          <dl className="drawer-fields">
            {([
              ['Form', selectedFiling.form],
              ['Filed date', selectedFiling.filed],
              ['Financial year', selectedFiling.financial_year],
              ['Unit', selectedFiling.unit],
              ['Revenue', selectedFiling.revenue],
              ['Profit', selectedFiling.profit],
              ['Shareholders', selectedFiling.shareholders],
              ['Capital (INR)', selectedFiling.capital_inr],
              ['Shares', selectedFiling.shares],
              ['Raised (INR)', selectedFiling.raised_inr],
              ['Lender', selectedFiling.lender],
              ['Amount (INR)', selectedFiling.amount_inr],
              ['Name', selectedFiling.name],
              ['Directors', selectedFiling.directors?.join(', ')],
              ['Note', selectedFiling.note],
            ] as [string, unknown][]).map(([label, value]) =>
              value !== undefined && value !== null && (
                <div key={label}><dt>{label}</dt><dd>{String(value)}</dd></div>
              ),
            )}
          </dl>
        </aside>
      )}
      {settingsOpen && (
        <div className="modal-backdrop" onMouseDown={() => setSettingsOpen(false)}>
          <div className="settings-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-header"><div><span>Workspace</span><h2>Display settings</h2></div><button onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X size={18} /></button></div>
            <label className="setting-row"><span><strong>Dark theme</strong><small>Use the dark dashboard palette</small></span><input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} /></label>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
