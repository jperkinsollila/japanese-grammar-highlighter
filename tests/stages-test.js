// Unit tests for CSV import and stage mapping (no kuromoji needed).
import { readFileSync } from 'node:fs';
import { importGrammarCsv, computeActive, parseIdList, parseCsv, effectiveStage, levelProgress } from '../src/runtime/stages.js';

export function runStageTests() {
  const fails = [];
  const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) fails.push(`${msg}: expected ${JSON.stringify(b)} got ${JSON.stringify(a)}`); };
  const csv = readFileSync(new URL('./fixtures/grammar-sample.csv', import.meta.url), 'utf8');
  const { rows, warnings } = importGrammarCsv(csv);
  eq(Object.keys(rows).sort((a, b) => a - b), ['1', '29', '57', '81', '92', '120', '124', '212', '411'], 'ids');
  eq(rows['29'].stage, 'confirmed', 'stage lowercased');
  eq(rows['92'].stage, 'caught', 'lowercase stage accepted');
  eq(rows['124'].stage, '', 'blank stage');
  eq(rows['81'].pattern, '〜てしまう / 〜ちゃう', 'pattern kept');
  eq(warnings.length, 0, 'no warnings');
  // CSV only
  const a = computeActive({ csvRows: rows, caughtUnderline: true, defaultStage: 'none' }, 12);
  eq(a.strong, ['29', '57', '411'], 'strong = confirmed + heard');
  eq([...a.faint].sort(), ['81', '92'], 'faint = caught');
  eq(a.colorOf.get('29'), 29 % 12, 'colour tied to #');
  eq(a.colorOf.get('411'), 411 % 12, 'colour tied to # (2)');
  eq([...computeActive({ csvRows: rows, caughtUnderline: false, defaultStage: 'none' }, 12).faint], [], 'caught toggle off');
  // in-script progress, no CSV at all
  const p = computeActive({ progress: { '29': 'learn', '81': 'faint', '120': 'known', '121': 'none' }, caughtUnderline: true }, 12);
  eq(p.strong, ['29'], 'progress learn → strong');
  eq([...p.faint], ['81'], 'progress faint → faint');
  // progress overrides CSV: marking a Confirmed point Known stops highlighting it
  const o = computeActive({ csvRows: rows, progress: { '29': 'known', '1': 'learn' }, caughtUnderline: true, defaultStage: 'none' }, 12);
  eq(o.strong, ['1', '57', '411'], 'progress overrides csv');
  eq(effectiveStage({ csvRows: rows }, '92'), 'faint', 'effective stage from csv');
  eq(effectiveStage({}, '5'), 'learn', 'untouched points default to Learn');
  eq(effectiveStage({ defaultStage: 'none' }, '5'), 'none', 'default can be switched off');
  // Default Learn: every point is on except those marked otherwise; colours don't shift when one is marked Known.
  const all = ['1', '2', '3', '29', '57'];
  const d1 = computeActive({ progress: {}, caughtUnderline: true }, 12, all);
  eq(d1.strong, all, 'all points Learn by default');
  const d2 = computeActive({ progress: { '3': 'known' }, caughtUnderline: true }, 12, all);
  eq(d2.strong, ['1', '2', '29', '57'], 'Known removes one');
  eq(d2.colorOf.get('57'), d1.colorOf.get('57'), 'colours stable after marking');
  eq(effectiveStage({ progress: { '5': 'off' } }, '5'), 'known', 'v1.1.0 "off" reads as known');
  eq(effectiveStage({ csvRows: rows }, '1'), 'known', 'CSV Automatic → known');
  eq(effectiveStage({ csvRows: rows }, '120'), 'none', 'CSV Cold → not set');
  eq([...parseIdList('#57、63 , 70-72;x')], ['57', '63', '70', '71', '72'], 'id list parsing');
  eq(parseCsv('a,"b ""q""",c\r\n1,2,3\n').length, 2, 'csv quotes + CRLF');
  // Per-level progress table: computed from the rule list, unsupported points counted apart.
  const pts = [
    { id: '1', level: 'N5', supported: true }, { id: '2', level: 'N5', supported: true },
    { id: '3', level: 'N4', supported: true }, { id: '4', level: 'N1', supported: false },
    { id: 'to-wa', level: 'N3', supported: true, particle: true },
  ];
  const lp = levelProgress({ progress: { '1': 'known', '3': 'faint', 'to-wa': 'learn', '4': 'known' } }, pts);
  const rowOf = (k) => lp.rows.find((r) => r.key === k);
  eq([rowOf('N5').known, rowOf('N5').total, rowOf('N5').unset], [1, 2, 1], 'progress: N5 known 1/2, 1 not set');
  eq([rowOf('N4').faint, rowOf('particles').learn, rowOf('N3').total], [1, 1, 0], 'progress: faint / particle row / pattern not in its level row');
  eq([lp.total.total, lp.total.known, lp.notDetectable], [4, 1, 1], 'progress: total counts detectable only');
  let threw = false;
  try { importGrammarCsv('Level,Pattern\nN5,x'); } catch (e) { threw = /#/.test(e.message); }
  eq(threw, true, 'missing # column is an error');
  return fails;
}
