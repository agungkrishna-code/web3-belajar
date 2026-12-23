export const CHAINS = {
  11155111: { name: 'Sepolia' },
  31337: { name: 'Anvil' },
  1: { name: 'Ethereum' },
};

type ChainId = keyof typeof CHAINS;
type Deposit = { name: string; akun: string; jumlah: bigint; hash: string; block: bigint };

export function createSimulation() {
  let hashCounter = 0;

  function makeHash(seed: string) {
    hashCounter += 1;
    let x = 2166136261 ^ String(seed).length;
    let out = '';
    for (let i = 0; i < 64; i += 1) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      out += ((x >>> 0) & 15).toString(16);
    }
    return '0x' + hashCounter.toString(16).padStart(8, '0') + out.slice(8);
  }

  const sampleAccounts = [
    {
      id: 'acc1',
      name: 'Akun uji 1',
      address: '0x7a9fdc34a0b1c2d3e4f5a6b7c8d9e0f1a2b34c21',
      balanceWei: 1842000000000000000n,
      vaultWei: 250000000000000000n,
    },
    {
      id: 'acc2',
      name: 'Akun uji 2',
      address: '0x3b2c5d6e7f8091a2b3c4d5e6f708192a3b4c9e80',
      balanceWei: 640000000000000000n,
      vaultWei: 100000000000000000n,
    },
  ];

  function makeNetwork(balanceWei?: bigint) {
    return {
      accounts: sampleAccounts.map((item) => ({
        ...item,
        balanceWei: balanceWei ?? item.balanceWei,
        vaultWei: balanceWei === undefined ? item.vaultWei : 0n,
      })),
      block: balanceWei === undefined ? 8124340n : 1n,
      externalWei: 0n,
      events: [] as Deposit[],
    };
  }

  const networks = {
    11155111: makeNetwork(),
    31337: makeNetwork(10n ** 18n),
    1: makeNetwork(0n),
  };

  const sim = {
    makeHash,
    connectedId: null as string | null,
    chainId: 11155111 as ChainId,
    get accounts() {
      return networks[this.chainId].accounts;
    },
    get block() {
      return networks[this.chainId].block;
    },
    get events() {
      return networks[this.chainId].events;
    },
    get context() {
      return this.chainId + ':' + this.connectedId;
    },
    listeners: new Set<() => void>(),
    milestones: new Set<string>(),
    gasUsed: 48312n,
    gasPrice: 12000000000n,

    get feeWei() {
      return this.gasUsed * this.gasPrice;
    },

    get totalDepositsWei() {
      return this.accounts.reduce(
        (sum, account) => sum + account.vaultWei,
        networks[this.chainId].externalWei,
      );
    },

    get account() {
      return this.accounts.find((item) => item.id === this.connectedId) || null;
    },

    on(fn: () => void) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    },

    notify() {
      for (const fn of Array.from(this.listeners)) fn();
    },

    mark(key: string) {
      if (this.milestones.has(key)) return;
      this.milestones.add(key);
      this.notify();
    },

    connect(id: string) {
      if (!this.accounts.some((item) => item.id === id)) return;
      this.connectedId = id;
      this.mark('connect');
      this.mark('address');
      this.mark('balance');
      this.mark('read');
      this.notify();
    },

    disconnect() {
      this.connectedId = null;
      this.notify();
    },

    setChain(chainId: ChainId) {
      if (!CHAINS[chainId]) return;
      this.chainId = chainId;
      this.notify();
    },

    addEvent(name: string, akun: string, jumlah: bigint, hash?: string) {
      const event = {
        name,
        akun,
        jumlah,
        hash: hash || makeHash('event'),
        block: this.block,
      };
      this.events.unshift(event);
      this.mark('event');
      this.notify();
      return event;
    },

    deposit(id: string, amountWei: bigint, hash?: string) {
      const account = this.accounts.find((item) => item.id === id);
      if (!account || this.connectedId !== id) throw new Error('Periksa kembali akun aktif.');
      if (this.chainId !== 11155111 && this.chainId !== 31337) {
        throw new Error('Chain tidak sesuai. Pindah ke Sepolia atau Anvil.');
      }
      if (amountWei <= 0n) throw new Error('ZeroAmount: nominal harus lebih dari 0.');
      if (amountWei + this.feeWei > account.balanceWei) {
        throw new Error('Insufficient funds: saldo tidak menutup nominal dan gas.');
      }

      account.balanceWei -= amountWei + this.feeWei;
      account.vaultWei += amountWei;
      networks[this.chainId].block += 1n;
      const event = this.addEvent('Deposited', account.address, amountWei, hash);
      this.mark('write');
      this.mark('status');
      this.notify();
      return { hash: event.hash, block: this.block, gasUsed: this.gasUsed };
    },

    externalDeposit(amountWei: bigint) {
      if (this.chainId === 1 || amountWei <= 0n) throw new Error('Setoran simulasi tidak valid.');
      networks[this.chainId].block += 1n;
      networks[this.chainId].externalWei += amountWei;
      const hash = makeHash('external' + this.block.toString());
      return this.addEvent('Deposited', '0xcccccccccccccccccccccccccccccccccccccccc', amountWei, hash);
    },
  };

  networks[11155111].events = [
    {
      name: 'Deposited',
      akun: sim.accounts[0].address,
      jumlah: 100000000000000000n,
      hash: makeHash('seed-1'),
      block: 8124301n,
    },
    {
      name: 'Deposited',
      akun: sim.accounts[1].address,
      jumlah: 100000000000000000n,
      hash: makeHash('seed-2'),
      block: 8124318n,
    },
    {
      name: 'Deposited',
      akun: sim.accounts[0].address,
      jumlah: 150000000000000000n,
      hash: makeHash('seed-3'),
      block: 8124340n,
    },
  ].reverse();

  return sim;
}
