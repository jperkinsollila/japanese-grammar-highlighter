// Unit tests for CSV import and stage mapping (no kuromoji needed).
import { readFileSync } from 'node:fs';
import { importGrammarCsv, computeActive, parseIdList, parseCsv } from '../src/runtime/stages.js';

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
  const settings = { csvRows: rows, manualIds: '63, 120-121', caughtUnderline: true };
  const a = computeActive(settings, 12);
  eq(a.strong, ['29', '57', '63', '120', '121', '411'], 'strong = confirmed + heard + manual');
  eq([...a.faint].sort(), ['81', '92'], 'faint = caught');
  eq(a.colorOf.get('29'), 0, 'first colour');
  eq(a.colorOf.get('411'), 5, 'colour order by #');
  eq([...computeActive({ ...settings, caughtUnderline: false }, 12).faint], [], 'caught toggle off');
  // manual ID overrides a Caught stage
  eq([...computeActive({ csvRows: rows, manualIds: '81', caughtUnderline: true }, 12).faint], ['92'], 'manual beats caught');
  eq([...parseIdList('#57、63 , 70-72;x')], ['57', '63', '70', '71', '72'], 'id list parsing');
  eq(parseCsv('a,"b ""q""",c\r\n1,2,3\n').length, 2, 'csv quotes + CRLF');
  let threw = false;
  try { importGrammarCsv('Level,Pattern\nN5,x'); } catch (e) { threw = /#/.test(e.message); }
  eq(threw, true, 'missing # column is an error');
  return fails;
}
