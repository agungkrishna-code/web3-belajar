import { $, $$ } from '../../lib/dom';

export function initUtilityLab() {
  const mode = $('#util-mode');
  const partial = $('#util-partial');
  const readonly = $('#util-readonly');
  const record = $('#util-record');
  const output = $('#util-output');
  const fields = $$('#util-fields input[type=checkbox]');
  if (!mode || !output) return;

  const baseFields = [
    ['id', 'string'],
    ['name', 'string'],
    ['symbol', 'string'],
    ['decimals', 'number'],
    ['supplyWei', 'bigint'],
  ];

  const render = () => {
    const selected = fields.filter((field) => field.checked).map((field) => field.value);
    const chosen = baseFields.filter((field) => selected.includes(field[0]));
    fields.forEach((field) => {
      field.disabled = mode.value === 'none';
    });
    const selectedList = chosen.map((field) => '"' + field[0] + '"').join(' | ');

    let inner;
    if (mode.value === 'none') {
      inner = 'Token';
    } else if (mode.value === 'pick') {
      inner = 'Pick<Token, ' + (selectedList || 'never') + '>';
    } else {
      inner = 'Omit<Token, ' + (selectedList || 'never') + '>';
    }

    if (partial?.checked) inner = 'Partial<' + inner + '>';
    if (readonly?.checked) inner = 'Readonly<' + inner + '>';

    const lines = [
      'interface Token {',
      '  id: string;',
      '  name: string;',
      '  symbol: string;',
      '  decimals: number;',
      '  supplyWei: bigint;',
      '}',
      '',
      'type TokenView = ' + inner + ';',
    ];

    if (record?.checked) {
      lines.push('');
      lines.push('type TokenMap = Record<"ethereum" | "sepolia", TokenView>;');
      lines.push('');
      lines.push('// TokenMap.ethereum dan TokenMap.sepolia bertipe sama,');
      lines.push('// sehingga chain yang lupa ditambahkan langsung ditolak compiler.');
    }

    output.textContent = lines.join('\n');
  };

  mode.addEventListener('change', render);
  if (partial) partial.addEventListener('change', render);
  if (readonly) readonly.addEventListener('change', render);
  if (record) record.addEventListener('change', render);
  fields.forEach((field) => field.addEventListener('change', render));
  render();
}
