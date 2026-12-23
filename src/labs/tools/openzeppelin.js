import { $ } from '../../lib/dom';
import { compiler } from '../shared/compiler';
import { setStatus } from '../shared/status';

export function initOz() {
  const output = $('#oz-out');
  if (!output) return;

  const standard = $('#oz-standard');
  const access = $('#oz-access');
  const pause = $('#oz-pause');
  const burn = $('#oz-burn');
  const status = $('#oz-status');

  const configs = {
    erc20: {
      name: 'TokenKelas',
      base: 'ERC20',
      basePath: 'token/ERC20/ERC20.sol',
      burnName: 'ERC20Burnable',
      burnPath: 'token/ERC20/extensions/ERC20Burnable.sol',
      pauseName: 'ERC20Pausable',
      pausePath: 'token/ERC20/extensions/ERC20Pausable.sol',
      constructor: 'ERC20("Token Kelas", "KLS")',
      update:
        'function _update(address from, address to, uint256 value)\n        internal\n        override(ERC20, ERC20Pausable)\n    {\n        super._update(from, to, value);\n    }',
    },
    erc721: {
      name: 'NFTKelas',
      base: 'ERC721',
      basePath: 'token/ERC721/ERC721.sol',
      burnName: 'ERC721Burnable',
      burnPath: 'token/ERC721/extensions/ERC721Burnable.sol',
      pauseName: 'ERC721Pausable',
      pausePath: 'token/ERC721/extensions/ERC721Pausable.sol',
      constructor: 'ERC721("NFT Kelas", "NKLS")',
      update:
        'function _update(address to, uint256 tokenId, address auth)\n        internal\n        override(ERC721, ERC721Pausable)\n        returns (address)\n    {\n        return super._update(to, tokenId, auth);\n    }',
    },
    erc1155: {
      name: 'ItemKelas',
      base: 'ERC1155',
      basePath: 'token/ERC1155/ERC1155.sol',
      burnName: 'ERC1155Burnable',
      burnPath: 'token/ERC1155/extensions/ERC1155Burnable.sol',
      pauseName: 'ERC1155Pausable',
      pausePath: 'token/ERC1155/extensions/ERC1155Pausable.sol',
      constructor: 'ERC1155("https://example.org/{id}.json")',
      update:
        'function _update(address from, address to, uint256[] memory ids, uint256[] memory values)\n        internal\n        override(ERC1155, ERC1155Pausable)\n    {\n        super._update(from, to, ids, values);\n    }',
    },
  };

  const render = () => {
    const cfg = configs[standard.value];
    const useBurn = burn.checked;
    const useAccess = access.value === 'ownable';
    const usePause = useAccess && pause.value === 'yes';
    pause.disabled = !useAccess;
    if (!useAccess) pause.value = 'no';

    const imports = ['import {' + cfg.base + '} from "@openzeppelin/contracts/' + cfg.basePath + '";'];
    if (useBurn)
      imports.push('import {' + cfg.burnName + '} from "@openzeppelin/contracts/' + cfg.burnPath + '";');
    if (usePause)
      imports.push('import {' + cfg.pauseName + '} from "@openzeppelin/contracts/' + cfg.pausePath + '";');
    if (useAccess) imports.push('import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";');

    const bases = [cfg.base];
    if (useBurn) bases.push(cfg.burnName);
    if (usePause) bases.push(cfg.pauseName);
    if (useAccess) bases.push('Ownable');

    const lines = [];
    lines.push('// SPDX-License-Identifier: MIT', `pragma solidity ^${compiler};`);
    lines.push('');
    lines.push(imports.join('\n'));
    lines.push('');
    lines.push('contract ' + cfg.name + ' is ' + bases.join(', ') + ' {');
    if (useAccess) lines.push('    constructor(address awal)');
    else lines.push('    constructor()');
    lines.push('        ' + cfg.constructor);
    if (useAccess) lines.push('        Ownable(awal)');
    lines.push('    {}');
    lines.push('');
    if (usePause) {
      lines.push('    function pause() external onlyOwner { _pause(); }');
      lines.push('    function unpause() external onlyOwner { _unpause(); }', '');
      lines.push('    ' + cfg.update);
    }
    lines.push('}');

    output.textContent = lines.join('\n');
    setStatus(
      status,
      'Kerangka ' +
        cfg.base +
        (useBurn ? ' + burn' : '') +
        (usePause ? ' + pause' : '') +
        (useAccess ? ' + Ownable' : ' tanpa admin') +
        '. Kerangka ini belum mencetak token.' +
        (useAccess ? '' : ' Pilih Ownable untuk mengaktifkan jeda.'),
      '',
    );
  };

  [standard, access, pause, burn].forEach((el) => {
    if (!el) return;
    el.addEventListener('change', render);
  });

  render();
}
