import assert from 'node:assert/strict';
import { renderPlumePreview } from './preview.mjs';

function countMatches(input, pattern) {
  return (String(input || '').match(pattern) || []).length;
}

async function main() {
  const headingWithParagraph = await renderPlumePreview({
    content: '# this is demo\n\ntext',
    filePathRelative: 'preview/test.md',
  });

  assert.match(
    headingWithParagraph.html,
    /<h1\b[^>]*>\s*<a class="header-anchor" href="#this-is-demo"><span>this is demo<\/span><\/a><\/h1>/,
  );
  assert.match(headingWithParagraph.html, /<p>text<\/p>/);
  assert.equal(countMatches(headingWithParagraph.html, /<h1\b/g), 1);

  const frontmatterTitleWithHeading = await renderPlumePreview({
    frontmatter: { title: 'Meta Title' },
    content: '# Hello *world*\n\ntext',
    filePathRelative: 'preview/test.md',
  });

  assert.match(frontmatterTitleWithHeading.html, /cms-preview-title-text">Meta Title<\/div>/);
  assert.match(
    frontmatterTitleWithHeading.html,
    /<h1\b[^>]*>\s*<a class="header-anchor" href="#hello-world"><span>Hello <em>world<\/em><\/span><\/a><\/h1>/,
  );
  assert.match(frontmatterTitleWithHeading.html, /<p>text<\/p>/);
  assert.equal(countMatches(frontmatterTitleWithHeading.html, /<h1\b/g), 1);

  const preservedHeading = await renderPlumePreview({
    content: 'Title\n===\n\ntext',
    filePathRelative: 'preview/test.md',
  });

  assert.equal(countMatches(preservedHeading.html, /<h1\b/g), 1);
  assert.match(preservedHeading.html, /<h1 id="title" tabindex="-1">/);

  const headingWithOtherSyntax = await renderPlumePreview({
    content: '# Title\n\n## Subtitle\n\n- item\n\n```js\nconsole.log(1)\n```',
    filePathRelative: 'preview/test.md',
  });

  assert.equal(countMatches(headingWithOtherSyntax.html, /<h1\b/g), 1);
  assert.match(headingWithOtherSyntax.html, /<h2 id="subtitle" tabindex="-1">/);
  assert.match(headingWithOtherSyntax.html, /<ul>\s*<li>item<\/li>\s*<\/ul>/);
  assert.match(headingWithOtherSyntax.html, /<code class="language-js">/);

  console.log('preview smoke checks passed');
}

await main();
