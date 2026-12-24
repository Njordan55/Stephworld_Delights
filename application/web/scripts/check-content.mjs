import assert from 'node:assert/strict';
import seed from '../src/content/seed.json' with {type: 'json'};
import {resolveContent} from '../src/content/model.ts';
import {validateInquiry} from '../src/lib/inquiry-validation.ts';

for (const locale of ['en','fr','de']) {
  const {products, categories, gallery} = resolveContent(seed, locale);
  assert.deepEqual([products.length, categories.length, gallery.length], [7,3,4]);
  assert.equal(products.filter(p => p.featured).length, 3);
  assert.equal(products.filter(p => p.image.isAiGenerated).length, 4);
  for (const product of products) {
    const row = seed.product_translations.find(t => t.id === product.id && t.locale === locale);
    assert.equal(product.name, row.name);
    assert.equal(product.description, row.description);
    assert.ok(product.image.altText);
  }
}
const data = structuredClone(seed);
data.categories.push({id:'new', slug:'seasonal', state:'published', position:4});
data.category_translations.push({id:'new', locale:'en', label:'Seasonal', description:'Winter'});
data.products.push({id:'test', slug:'new-item', state:'draft', category_id:'new', position:8});
data.product_translations.push({id:'test', locale:'en', name:'New', description:'New item'});
const read = () => resolveContent(data, 'de', 'https://example.org');
assert.equal(read().products.length, 7);
data.products.at(-1).state = 'published';
assert.equal(read().products.at(-1).categoryLabel, 'Seasonal');
const values = {firstName:'',lastName:'',email:'',telephone:'',region:'',state:'',message:'',category:'seasonal'};
assert.equal(validateInquiry(values, read().categories.map(c => c.slug)).category, undefined);
assert.equal(validateInquiry(values, []).category, 'invalidCategory');
data.media_assets.push({id:'sample', kind:'clip', state:'published', path:'assets/a.mp4',
  duration_ms:3000, has_audio:false, poster_id:seed.media_assets[0].id});
data.media_translations.push({id:'sample',locale:'en',alt:'Clip'});
data.product_media.push({product_id:'test',media_id:'sample',position:0});
assert.equal(read().products.at(-1).image.video.hasAudio, false);
data.media_assets.at(-1).has_audio = true;
assert.equal(read().products.at(-1).image.video.hasAudio, true);
data.media_assets[0].state = 'archived';
assert.equal(read().products.at(-1).image, null);
data.categories.at(-1).state = 'archived';
assert.equal(read().products.length,7);
console.log('Content, localization, publication, inquiry and clip checks passed');
