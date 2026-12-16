import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('desktop offline fallback', () => {
  it('ships a local page with a retry for the hosted service', () => {
    const electron = readFileSync('electron.js', 'utf8');
    const page = readFileSync('public/offline.html', 'utf8');
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(electron).toContain("path.join(__dirname, 'public/offline.html')");
    expect(pkg.build.files).toContain('public/**/*');
    expect(page).toContain('https://chokepoint-demo.vercel.app');
    expect(page).toContain('are not available on this screen');
  });
});
