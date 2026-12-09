import { readFileSync } from 'node:fs';
for (const route of ['home', 'cenovnik', 'kontakt']) {
  const report = JSON.parse(
    readFileSync('.tmp/lighthouse-' + route + '.json', 'utf8'),
  );
  const scores = Object.entries(report.categories).map(
    ([name, c]) => name + ' ' + Math.round(c.score * 100),
  );
  console.log(
    route +
      ' | ' +
      scores.join(' | ') +
      ' | LCP ' +
      report.audits['largest-contentful-paint'].displayValue +
      ' | CLS ' +
      report.audits['cumulative-layout-shift'].numericValue,
  );
}
