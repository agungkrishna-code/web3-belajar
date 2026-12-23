import { $ } from '../../lib/dom';
import { highlightCode } from '../shared/highlight';

export function initRpcLab() {
  const method = $('#rpc-method');
  const endpoint = $('#rpc-endpoint');
  const request = $('#rpc-request');
  const response = $('#rpc-response');
  const hint = $('#rpc-hint');
  const chain = $('#rpc-chain');
  const chainId = $('#rpc-chainid');
  const source = $('#rpc-source');
  const note = $('#rpc-note');
  if (!method || !endpoint || !request || !response) return;

  const address = '0x2222222222222222222222222222222222222222';
  const txHash = '0x8f3c5a1d2b7e4f6a9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a21';

  const data = {
    chainId: {
      params: [],
      sepolia: '0xaa36a7',
      anvil: '0x7a69',
      note: 'Chain ID harus cocok dengan 11155111 untuk Sepolia.',
    },
    blockNumber: {
      params: [],
      sepolia: '0x7a1b3c',
      anvil: '0x1',
      note: 'Contoh blok terbaru menurut node. Bandingkan dengan endpoint kedua jika pembacaan tertinggal.',
    },
    balance: {
      params: [address, 'latest'],
      sepolia: '0xb1a2bc2ec50000',
      anvil: '0x21e19e0c9bab2400000',
      note: 'Saldo dalam wei pada blok terbaru.',
    },
    code: {
      params: [address, 'latest'],
      sepolia: '0x6080604052348015600f57600080fd5b50',
      anvil: '0x6080604052348015600f57600080fd5b50',
      note: 'Contoh potongan runtime bytecode. Hasil 0x berarti tidak ada kode di alamat ini pada blok tersebut.',
    },
    receipt: {
      params: [txHash],
      sepolia: {
        status: '0x1',
        blockNumber: '0x7a1b3c',
        gasUsed: '0x4c4b40',
        contractAddress: address,
      },
      anvil: {
        status: '0x1',
        blockNumber: '0x1',
        gasUsed: '0x4c4b40',
        contractAddress: address,
      },
      note: 'Cuplikan receipt deploy. Status 0x1 berarti sukses, 0x0 gagal. Hasil null berarti receipt belum ditemukan.',
    },
    estimate: {
      params: [
        {
          from: '0x3333333333333333333333333333333333333333',
          to: address,
          data: '0xd0e30db0',
          value: '0x38d7ea4c68000',
        },
      ],
      sepolia: '0x11170',
      anvil: '0x11170',
      note: 'Simulasi deposit() dengan 0,001 ETH uji. Hasil dalam satuan gas. Perubahan state bisa mengubah biaya.',
    },
  };

  const render = () => {
    const key = method.value;
    const ep = endpoint.value;
    const entry = data[key];
    const req = {
      jsonrpc: '2.0',
      id: 1,
      method: {
        chainId: 'eth_chainId',
        blockNumber: 'eth_blockNumber',
        balance: 'eth_getBalance',
        code: 'eth_getCode',
        receipt: 'eth_getTransactionReceipt',
        estimate: 'eth_estimateGas',
      }[key],
      params: entry.params,
    };

    const res = {
      jsonrpc: '2.0',
      id: 1,
      result: ep === 'anvil' ? entry.anvil : entry.sepolia,
    };

    request.innerHTML = highlightCode(JSON.stringify(req, null, 2), 'json');
    response.innerHTML = highlightCode(JSON.stringify(res, null, 2), 'json');

    const isAnvil = ep === 'anvil';
    const isAlchemy = ep === 'alchemy';
    chain.textContent = isAnvil ? 'Anvil' : 'Sepolia';
    chainId.textContent = isAnvil ? '31337' : '11155111';
    source.textContent = isAnvil
      ? 'node lokal (ilustrasi)'
      : isAlchemy
        ? 'provider (key disamarkan)'
        : 'endpoint publik (ilustrasi)';
    note.textContent =
      key === 'chainId'
        ? 'Chain ID desimal: ' + Number(res.result) + '. Cocokkan dengan jaringan tujuan.'
        : entry.note;
    if (hint) {
      hint.textContent = isAlchemy
        ? 'URL provider berisi API key. Jangan menaruh key itu di frontend publik atau repositori.'
        : isAnvil
          ? 'Anvil hanya ada di komputermu. Chain ID 31337 tidak sama dengan Sepolia.'
          : 'Endpoint publik cocok untuk latihan. Untuk aplikasi, pakai provider dengan kuota dan key yang dikelola.';
    }
  };

  method.addEventListener('change', render);
  endpoint.addEventListener('change', render);
  render();
}
