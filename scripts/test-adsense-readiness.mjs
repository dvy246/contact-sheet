// Run with Node 22.15+ using node --experimental-strip-types scripts/test-adsense-readiness.mjs
// Add --dist after a production build to check that the compiled pages include these changes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// Resolve the extensionless relative imports used by Astro in the source tree.
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith('.') && !/\.[a-z]+$/i.test(name) && context.parentURL?.includes('/src/')) {
      return next(name + '.ts', context);
    }
    return next(name, context);
  },
});
const { openLayoutFragment } = await import('../src/lib/workspaceEntry.ts');
const { CONTACT_SHEET_PRESETS, COLLAGE_TEMPLATES } = await import('../src/lib/engine/templates.ts');
const { $images, $activeTemplateId, $workspaceMode, $layoutConfig, $activePage } = await import('../src/lib/store.ts');
const { calculateContactSheetPages } = await import('../src/lib/engine/contactSheetEngine.ts');
const { convertAndResizeSingleImage } = await import('../src/lib/media/batchProcessor.ts');
const { l } = await import('../src/i18n/utils.ts');
const { LOCALES } = await import('../src/i18n/config.ts');

const images = Array.from({length: 8}, (_,i) => ({
  id: String(i), sanitizedName: 'test-' + i + '.jpg', aspectRatio: 4/3, status: 'keep',
}));
$images.set(images);
let links = 0;
for (const lang of LOCALES) {
  for (const [kind, list] of [['preset', CONTACT_SHEET_PRESETS], ['collage', COLLAGE_TEMPLATES]]) {
    for (const choice of list) {
      const hash = '#workspace/' + kind + '/' + choice.id;
      assert.equal(l('/' + hash, lang), (lang === 'en' ? '/' : '/' + lang) + hash);
      $activePage.set(2);
      assert.ok(openLayoutFragment(hash), hash);
      assert.equal($activeTemplateId.get(), choice.id);
      assert.equal($workspaceMode.get(), kind === 'preset' ? 'contact-sheet' : 'collage');
      assert.equal($activePage.get(), 0);
      assert.equal($images.get(), images);
      links++;
    }
  }
}
const previous = $layoutConfig.get();
for (const invalid of ['#workspace', '#workspace/preset/no-such-id', '#workspace/collage/../bad', '#workspace/preset/side-by-side-2']) {
  assert.equal(openLayoutFragment(invalid), false);
  assert.equal($layoutConfig.get(), previous);
}
console.log(links, 'localized layout choices passed, unknown selections ignored');

for (const [id, width, height] of [['2up-5x7',2360,1470],['4up-4x5',1170,1470],['8up-wallet',1170,725]]) {
  assert.ok(openLayoutFragment('#workspace/preset/print-8x10-' + id));
  const config = $layoutConfig.get();
  const page = calculateContactSheetPages(images, config, 2)[0];
  assert.deepEqual([page.canvasWidth, page.canvasHeight], [2400,3000]);
  for (const cell of page.cells) assert.deepEqual([cell.width,cell.height],[width,height]);
  if (id === '4up-4x5') {
    const exact = calculateContactSheetPages(images, {...config, margin:0, spacing:0}, 2)[0];
    assert.deepEqual(exact.cells.map(c=>[c.x,c.y,c.width,c.height]), [
      [0,0,1200,1500],[1200,0,1200,1500],[0,1500,1200,1500],[1200,1500,1200,1500],
    ]);
  }
}
console.log('8×10 cell dimensions passed at 2×');

// The preset dimensions are the printed areas used by the poster guide.
// Include all twelve cells so an unexpected extra page cannot go unnoticed.
const dozen = Array.from({ length: 12 }, (_, i) => ({ ...images[0], id: String(i) }));
for (const [id, count, width, height, cellWidth, cellHeight] of [
  ['poster-16x20-gang', 6, 4800, 6000, 2370, 1973],
  ['poster-24x36-gang', 12, 7200, 10800, 2373, 2675],
]) {
  assert.ok(openLayoutFragment('#workspace/preset/' + id));
  const config = $layoutConfig.get();
  const pages = calculateContactSheetPages(dozen.slice(0, count), config, 2);
  assert.equal(pages.length, 1);
  const page = pages[0];
  assert.deepEqual([page.canvasWidth, page.canvasHeight, page.cells.length], [width, height, count]);
  for (const cell of page.cells) assert.deepEqual([cell.width, cell.height], [cellWidth, cellHeight]);
  if (count === 6) {
    const four = calculateContactSheetPages(dozen.slice(0, 4), { ...config, rows: 2, margin: 0, spacing: 0 }, 2);
    assert.ok(four[0].cells.every(cell => cell.width === 2400 && cell.height === 3000));
  }
}
console.log('16×20 and 24×36 poster layouts and trim dimensions passed');

// Duplicate keys disappear at runtime. Check the source before importing it.
const toolsSource = readFileSync(new URL('../src/i18n/data/toolsData.ts', import.meta.url), 'utf8');
const gallerySource = toolsSource.split('export const WHITE_LABEL_DATA:')[1].split('\n};')[0];
const localeKeys = [...gallerySource.matchAll(/^  (\w+): \{/gm)].map(match => match[1]);
assert.deepEqual(localeKeys.sort(), [...LOCALES].sort());
const { TEMPLATES_AND_COMPANY_DATA } = await import('../src/i18n/data/templatesAndCompanyData.ts');
const { WHITE_LABEL_DATA, LARGE_PRINTS_DATA } = await import('../src/i18n/data/toolsData.ts');
const { WEDDING_WORKFLOW_DATA, LARGE_FRAMES_GUIDE_DATA, CONTACT_SHEET_GUIDE_DATA, PHOTO_COLLAGE_GUIDE_DATA } = await import('../src/i18n/data/guidesData.ts');
const { HEADER_FOOTER_DATA } = await import('../src/i18n/data/headerFooterData.ts');
assert.ok(HEADER_FOOTER_DATA.en.tplContactSheetDesc.includes(String(CONTACT_SHEET_PRESETS.length)));
assert.ok(HEADER_FOOTER_DATA.en.tplCollageDesc.includes(String(COLLAGE_TEMPLATES.length)));
assert.equal(TEMPLATES_AND_COMPANY_DATA.en.aboutUs.heroLead, 'Built and maintained by Divy Yadav');
for (const lang of LOCALES) {
  const credit = TEMPLATES_AND_COMPANY_DATA[lang].aboutUs.heroLead;
  assert.ok(credit.includes('Divy Yadav'), 'Missing publisher in ' + lang);
  assert.ok(CONTACT_SHEET_GUIDE_DATA[lang].cta.btnSecondary.includes(String(CONTACT_SHEET_PRESETS.length)));
  assert.ok(PHOTO_COLLAGE_GUIDE_DATA[lang].cta.btnSecondary.includes(String(COLLAGE_TEMPLATES.length)));
  assert.ok(PHOTO_COLLAGE_GUIDE_DATA[lang].cta.text.includes(String(COLLAGE_TEMPLATES.length)));
  if (process.argv.includes('--dist')) {
    const page = slug => readFileSync(new URL('../dist' + l('/' + slug, lang) + '.html', import.meta.url), 'utf8');
    assert.ok(page('about-us').includes(credit), 'Missing publisher in built About page for ' + lang);
    assert.match(page('free-8x10-photo-prints'), /data-initial-layout="preset\/print-8x10-2up-5x7"/);
    assert.match(page('bulk-resize-photos-to-16-9'), /data-preset="wide"/);
    assert.match(page('compress-photos-for-web'), /data-preset="web"/);
    for (const [slug, kind, choices] of [
      ['contact-sheet-template', 'preset', CONTACT_SHEET_PRESETS],
      ['collage-templates', 'collage', COLLAGE_TEMPLATES],
    ]) {
      const html = page(slug);
      for (const { id } of choices) {
        const link = l('/#workspace/' + kind + '/' + id, lang);
        assert.ok(html.includes('href="' + link + '"'), 'Missing gallery link ' + link);
      }
    }
  }
  const prices = TEMPLATES_AND_COMPANY_DATA[lang].comparePhotoshop.comparisonRows.filter(row => row.id === 'pricing');
  assert.equal(prices.length, 1);
  assert.doesNotMatch(JSON.stringify(prices), /[$€¥]/);
  const gallery = WHITE_LABEL_DATA[lang];
  assert.equal(gallery.checks.length, 3);
  assert.ok(gallery.checks.every(Boolean));
  assert.ok(LARGE_PRINTS_DATA[lang].proseP4.includes('2373 × 2675'));
  assert.ok(LARGE_FRAMES_GUIDE_DATA[lang].faqs.at(-1).answer.includes('8×10'));
  assert.ok(WEDDING_WORKFLOW_DATA[lang].tableRows.every(row => row.factor && row.cloud && row.tool));
  assert.doesNotMatch(gallery.lead, /[$€¥]/);
}
assert.equal(new Set(LOCALES.map(lang => WHITE_LABEL_DATA[lang].checkHeading)).size, LOCALES.length);
console.log('Publisher, poster and proofing copy passed in six languages');
if (process.argv.includes('--dist')) console.log('Built About pages, tool presets and gallery links passed');

// Test rectangles and output format handling. Actual image encoding needs a browser.
let rectangle;
globalThis.createImageBitmap = async file => ({...file, close(){}});
const ctx = {drawImage(_bitmap, ...args) { rectangle = args; }};
globalThis.OffscreenCanvas = class {
  getContext() { return ctx; }
  async convertToBlob({type}) { return new Blob(['test'], {type}); }
};
const wide = {targetFormat:'image/jpeg', quality:0.88, aspectRatio:'16:9', maxDimension:1920};
const web = {...wide, targetFormat:'image/webp', aspectRatio:'original', maxDimension:1080};
const out = await convertAndResizeSingleImage({width:4000,height:3000}, 'a.png', wide);
assert.deepEqual(rectangle,[0,375,4000,2250,0,0,1920,1080]);
assert.equal(out.filename,'a.jpg');
for (const [width,height,w,h] of [[6000,4000,1080,720],[4000,6000,720,1080],[300,200,300,200]]) {
  const result = await convertAndResizeSingleImage({width,height}, 'a.jpg', web);
  assert.deepEqual(rectangle,[0,0,width,height,0,0,w,h]);
  assert.equal(result.filename,'a.webp');
}
delete globalThis.OffscreenCanvas;
globalThis.document = {createElement: () => ({
  getContext: () => ctx, toBlob: cb => cb(new Blob(['test'], {type:'image/png'})),
})};
const small = {width:800,height:600};
await assert.rejects(convertAndResizeSingleImage(small, 'a.png', web), /cannot encode/);
assert.equal((await convertAndResizeSingleImage(small, 'a.jpg', {...web,targetFormat:'image/png'})).filename, 'a.png');
console.log('Crop, resize, fallback canvas and format checks passed with simulated codecs');
