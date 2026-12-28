// Controleert dat er niets uit prive/ en geen echte naam in de repo of in dist/ staat.
// De echte namen staan in prive/namen.txt, één per regel.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const fouten = [];

try {
  git('check-ignore', '-q', 'prive/fotos/01.jpg');
} catch {
  fouten.push('prive/ wordt niet genegeerd door git');
}

// Ook bestanden die nog niet zijn toegevoegd, maar wel gecommit zouden kunnen worden.
const bestanden = git('ls-files', '-z', '--cached', '--others', '--exclude-standard')
  .split('\0')
  .filter((b) => b && existsSync(b));
for (const b of git('ls-files', '-z', '--cached', 'prive').split('\0').filter(Boolean))
  fouten.push(`${b} zit in git`);
if (existsSync('dist'))
  for (const b of readdirSync('dist', { recursive: true, withFileTypes: true }))
    if (b.isFile()) bestanden.push(`${b.parentPath}/${b.name}`);

for (const b of bestanden)
  if (/\.(jpe?g|heic|heif)$/i.test(b)) fouten.push(`${b} is een foto`);

// Het pakket mag alleen versleuteld mee, en nooit in git.
try {
  git('check-ignore', '-q', 'public/pakket.json');
} catch {
  fouten.push('public/pakket.json wordt niet genegeerd door git');
}
for (const b of bestanden)
  if (/\.json$/i.test(b) && /"(leden|uiterlijk)"\s*:/.test(readFileSync(b, 'utf8'))) fouten.push(`${b} bevat een leesbare familie`);
for (const b of ['public/pakket.json', 'dist/pakket.json'].filter((x) => existsSync(x))) {
  const { delen } = JSON.parse(readFileSync(b, 'utf8'));
  for (const d of delen) if (Object.keys(d).sort().join() !== 'data,iv,rondes,salt,vanaf') fouten.push(`${b} bevat meer dan versleutelde gegevens`);
}

if (!existsSync('prive/namen.txt')) {
  fouten.push('prive/namen.txt ontbreekt, dus namen zijn niet te controleren');
} else {
  const namen = readFileSync('prive/namen.txt', 'utf8')
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);
  if (!namen.length) fouten.push('prive/namen.txt is leeg');
  for (const naam of namen) {
    const veilig = naam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const zoek = new RegExp(`(?<!\\p{L})${veilig}(?:s|'s)?(?!\\p{L})`, 'iu');
    for (const b of bestanden)
      if (zoek.test(b) || zoek.test(readFileSync(b, 'utf8')))
        fouten.push(`naam nr. ${namen.indexOf(naam) + 1} uit namen.txt staat in ${b}`);
  }
}

if (fouten.length) {
  console.error('Privacycontrole MISLUKT:\n- ' + fouten.join('\n- '));
  process.exit(1);
}
console.log(`Privacycontrole in orde (${bestanden.length} bestanden).`);
