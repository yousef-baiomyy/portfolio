/* ─────────────────────────────────────────────────────────────
   DATA ANIMATIONS  —  content for the "live" data effects.
   • PIPELINE     → the "From raw data to decisions" section
   • LIVE_QUERIES → the SQL console that types itself in the hero
   Numbers in LIVE_QUERIES are real results from your projects.
   Keep them real if you add new ones.
───────────────────────────────────────────────────────────── */

export type Glyph = 'collect' | 'clean' | 'model' | 'visualize' | 'decide';

export const PIPELINE: { step: string; tools: string; glyph: Glyph }[] = [
  { step: 'Extract',      tools: 'CSV · Excel · APIs · OLTP databases',     glyph: 'collect' },
  { step: 'Clean & Check', tools: 'SSIS · T-SQL · Pandas · Data quality',    glyph: 'clean' },
  { step: 'Model & Load', tools: 'Star schema · SQL Server · PostgreSQL',   glyph: 'model' },
  { step: 'Serve',        tools: 'Power BI · DAX · Dashboards',             glyph: 'visualize' },
  { step: 'Decide',       tools: 'KPIs · Insights · Reports',               glyph: 'decide' },
];

export interface LiveQuery {
  project: string;               // shown in the console header
  sql: string;                   // typed out character by character
  rows: [string, number][];      // [label, value] — real results
  prefix?: string;               // e.g. '$'
  suffix?: string;               // e.g. 'K' or '%'
}

export const LIVE_QUERIES: LiveQuery[] = [
  {
    project: 'InsightHub',
    sql: 'SELECT branch, performance_score\nFROM branch_kpis\nORDER BY performance_score DESC;',
    rows: [['Cairo', 96], ['Alexandria', 68], ['Mansoura', 63]],
    suffix: '/100',
  },
  {
    project: 'Retail Sales · RFM',
    sql: 'SELECT segment, COUNT(*) AS customers\nFROM rfm_segments\nGROUP BY segment\nORDER BY customers DESC;',
    rows: [
      ['Need Attention', 996],
      ['Champions', 871],
      ['Potential Loyalists', 855],
      ['Loyal Customers', 808],
      ['At Risk', 804],
    ],
  },
  {
    project: 'NileMart · SSIS ETL',
    sql: 'SELECT Channel, COUNT(*) AS clean_rows\nFROM dw.FactSales\nGROUP BY Channel\nORDER BY clean_rows DESC;',
    rows: [['Branch', 154], ['Online', 50]],
    suffix: ' rows',
  },
];
