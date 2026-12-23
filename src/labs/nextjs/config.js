import { $ } from '../../lib/dom';
import { highlightCode } from '../shared/highlight';
import { setStatus } from '../shared/status';

export function initConfigLab() {
  const chainSelect = $('#cfg-chain');
  const transportSelect = $('#cfg-transport');
  const connectorSelect = $('#cfg-connector');
  const ssrInput = $('#cfg-ssr');
  if (!chainSelect || !transportSelect || !connectorSelect || !ssrInput) return;

  const status = $('#cfg-status');
  const preview = $('#cfg-code');

  const chains = {
    sepolia: { variable: 'sepolia', env: 'SEPOLIA_RPC' },
    anvil: { variable: 'anvil', env: 'ANVIL_RPC' },
    mainnet: { variable: 'mainnet', env: 'MAINNET_RPC' },
  };

  function build() {
    const chain = chains[chainSelect.value];
    const transport = transportSelect.value;
    const connector = connectorSelect.value;
    const ssr = ssrInput.checked;

    const wagmiImports = ['createConfig', 'http'];
    if (transport === 'fallback') wagmiImports.push('fallback');

    const connectorImports = [];
    let connectorCode = '';

    if (connector === 'metamask') {
      connectorImports.push('metaMask');
      connectorCode = 'metaMask()';
    } else if (connector === 'walletconnect') {
      connectorImports.push('walletConnect');
      connectorCode = 'walletConnect({ projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID! })';
    } else if (connector === 'injected') {
      wagmiImports.push('injected');
      connectorCode = 'injected()';
    }

    let transportCode = 'http()';
    if (chainSelect.value === 'anvil' && transport === 'default') {
      transportCode = 'http("http://127.0.0.1:8545")';
    } else if (transport === 'custom') {
      transportCode = 'http(process.env.NEXT_PUBLIC_' + chain.env + ' || undefined)';
    } else if (transport === 'fallback') {
      transportCode = 'rpc ? fallback([http(rpc), http()]) : http()';
    }

    const lines = [
      'import { ' + wagmiImports.join(', ') + ' } from "wagmi";',
      'import { ' + chain.variable + ' } from "wagmi/chains";',
      connectorImports.length
        ? 'import { ' + connectorImports.join(', ') + ' } from "wagmi/connectors";'
        : '',
      transport === 'fallback' ? 'const rpc = process.env.NEXT_PUBLIC_' + chain.env + ';' : '',
      '',
      'export const config = createConfig({',
      '  chains: [' + chain.variable + '],',
      '  multiInjectedProviderDiscovery: ' + (connector === 'discovery') + ',',
      connectorCode ? '  connectors: [' + connectorCode + '],' : '',
      '  transports: {',
      '    [' + chain.variable + '.id]: ' + transportCode + ',',
      '  },',
      '  ssr: ' + ssr + ',',
      '});',
      '',
      'declare module "wagmi" {',
      '  interface Register {',
      '    config: typeof config;',
      '  }',
      '}',
    ].filter((line) => line !== '');

    return {
      code: lines.join('\n'),
      notes: configNotes(transport, connector),
    };
  }

  function configNotes(transport, connector) {
    const notes = [];
    if (chainSelect.value === 'anvil') {
      notes.push(
        'Anvil cocok untuk latihan lokal. Jangan dipakai di produksi dan jangan kirim aset nyata ke akun uji.',
      );
    }
    if (chainSelect.value === 'mainnet') {
      notes.push(
        'Kamu memilih mainnet. Pastikan ini disengaja dan RPC-nya andal; kesalahan di sini memakai dana nyata.',
      );
    }
    if (transport === 'custom' || transport === 'fallback') {
      notes.push(
        'Isi NEXT_PUBLIC_' +
          chains[chainSelect.value].env +
          ' dengan URL publik. Jika kosong, contoh memakai RPC bawaan jaringan.',
      );
    }
    if (connector === 'walletconnect') {
      notes.push(
        'Pasang @walletconnect/ethereum-provider dan isi NEXT_PUBLIC_WC_PROJECT_ID. Batasi domain yang diizinkan di dashboard proyek.',
      );
    }
    if (connector === 'metamask') {
      notes.push(
        'Connector metaMask() memerlukan @metamask/connect-evm. Untuk ekstensi saja, pilih EIP-6963.',
      );
    }
    if (connector === 'discovery')
      notes.push('useConnectors() menampilkan wallet EIP-6963 yang mengumumkan diri. Daftar bisa kosong.');
    if (connector === 'injected')
      notes.push('Provider generik tidak menjamin pilihan ekstensi ketika ada beberapa wallet.');
    if (!ssrInput.checked)
      notes.push('Untuk Next.js, aktifkan ssr agar state wallet dipulihkan setelah hidrasi.');
    if (transport === 'default' && chainSelect.value !== 'anvil') {
      notes.push(
        'http() tanpa argumen memakai RPC default chain. Untuk trafik nyata, siapkan endpoint sendiri.',
      );
    }
    return notes.join(' ');
  }

  function render() {
    const result = build();
    if (preview) preview.innerHTML = highlightCode(result.code, 'ts');
    setStatus(status, result.notes, 'is-wait');
  }

  [chainSelect, transportSelect, connectorSelect].forEach((el) => el.addEventListener('change', render));
  ssrInput.addEventListener('change', render);

  render();
}
