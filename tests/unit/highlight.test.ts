import { test } from 'node:test';
import { strictEqual } from 'node:assert';
import { highlightCode } from '../../src/labs/shared/highlight.ts';

test('TypeScript highlights the generated config without treating Wagmi names as keywords', () => {
  strictEqual(
    highlightCode('import { createConfig, http } from "wagmi";\nconst ssr = true;', 'ts'),
    '<span class="tok-k">import</span> { createConfig, http } <span class="tok-k">from</span> ' +
      '<span class="tok-s">&quot;wagmi&quot;</span>;\n' +
      '<span class="tok-k">const</span> ssr = <span class="tok-k">true</span>;',
  );
});

test('TypeScript escapes unclassified text, comments and strings without nested highlighting', () => {
  strictEqual(
    highlightCode("a < b && c > d; // 'const' <tag>\n`true` + 1_000n", 'ts'),
    'a &lt; b &amp;&amp; c &gt; d; ' +
      '<span class="tok-c">// &#39;const&#39; &lt;tag&gt;</span>\n' +
      '<span class="tok-s">`true`</span> + <span class="tok-n">1_000n</span>',
  );
});

test('RPC JSON keeps the colon with its key and distinguishes numeric and hex string values', () => {
  strictEqual(
    highlightCode('{\n  "id": 1,\n  "result": "0xaa36a7"\n}', 'json'),
    '{\n  <span class="tok-t">&quot;id&quot;:</span> <span class="tok-n">1</span>,\n' +
      '  <span class="tok-t">&quot;result&quot;:</span> <span class="tok-s">&quot;0xaa36a7&quot;</span>\n}',
  );
});

test('RPC JSON escapes markup in keys and values and preserves literals', () => {
  strictEqual(
    highlightCode('{"<key>" : ["</span>&", null, false, -0.25]}', 'json'),
    '{<span class="tok-t">&quot;&lt;key&gt;&quot; :</span> ' +
      '[<span class="tok-s">&quot;&lt;/span&gt;&amp;&quot;</span>, ' +
      '<span class="tok-k">null</span>, <span class="tok-k">false</span>, <span class="tok-n">-0.25</span>]}',
  );
});

test('repeated preview renders reset token positions and retain trailing whitespace', () => {
  for (const language of ['json', 'ts', 'json', 'ts'] as const) {
    strictEqual(highlightCode('', language), '');
    strictEqual(highlightCode('42  \n', language), '<span class="tok-n">42</span>  \n');
  }
});
