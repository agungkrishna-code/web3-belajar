import { atom } from 'nanostores';
import { read } from './storage';

const entries = Array.from(document.querySelectorAll<HTMLAnchorElement>('.entry'), link => ({
  link,
  namespace: link.dataset.namespace!,
  ids: link.dataset.chapters!.split(','),
}));

function progress() {
  const last = read<{module: string; id: string} | null>('bukubesar.last', null);
  let total = 0, count = 0;
  let recent = '', partial = '', first = '';
  const completed = entries.map(({link, namespace, ids}) => {
    const saved = read<string[]>(namespace + '.progress.v1', []);
    const done = new Set(Array.isArray(saved) ? saved : []);
    const remaining = ids.filter(id => !done.has(id));
    const n = ids.length - remaining.length;
    total += ids.length;
    count += n;
    if (remaining.length) {
      const next = link.href + '#' + remaining[0];
      first ||= next;
      if (n) partial ||= next;
      if (last?.module === namespace && ids.includes(last.id)) {
        const id = ids.slice(ids.indexOf(last.id)).find(id => !done.has(id)) || remaining[0];
        recent = link.href + '#' + id;
      }
    }
    return n;
  });
  return { total, count, completed, resume: recent || partial || (count ? first : '') };
}

const learning = atom(progress());
learning.subscribe(({total, count, completed, resume}) => {
  entries.forEach(({link, ids}, i) => {
    link.querySelector('.saved')!.textContent = completed[i] ? `${completed[i]} dari ${ids.length} bab selesai` : '';
  });
  const bar = document.querySelector<HTMLProgressElement>('#overall')!;
  bar.max = total;
  bar.value = count;
  bar.setAttribute('aria-valuetext', `${count} dari ${total} bab selesai`);
  document.querySelector('#percent')!.textContent = Math.round(100 * count / total) + '%';
  const start = document.querySelector<HTMLAnchorElement>('#start')!;
  start.href = resume || (count === total ? '#kurikulum' : entries[0].link.href);
  start.querySelector('span')!.textContent = resume ? 'Lanjut belajar' : count === total ? 'Ulangi materi' : 'Mulai belajar';
});
window.addEventListener('pageshow', () => learning.set(progress()));
window.addEventListener('storage', () => learning.set(progress()));

const menuButton = document.querySelector<HTMLButtonElement>("#home-menu")!;
const mainNav = document.querySelector("#main-nav")!;
function setMenu(open: boolean) {
  menuButton.setAttribute("aria-expanded", String(open));
  mainNav.classList.toggle("open", open);
}
menuButton.addEventListener("click", () => {
  const open = !mainNav.classList.contains("open");
  setMenu(open);
  if (open) mainNav.querySelector("a")!.focus();
});
document.addEventListener("click", event => {
  if (!menuButton.contains(event.target as Node)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!mainNav.contains(event.target as Node) && !menuButton.contains(event.target as Node)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mainNav.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

const navigation = Array.from(mainNav.querySelectorAll("a"));
const pathStart = document.querySelector("#kurikulum")!;
const guideStart = document.querySelector("#panduan")!;
function markSection() {
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const active = bottom || guideStart.getBoundingClientRect().top <= 120 ? 2 :
    pathStart.getBoundingClientRect().top <= 120 ? 1 : 0;
  navigation.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("pageshow", markSection);

const library = document.querySelector<HTMLDialogElement>('#library')!;
const notebook = library.querySelector('#notebook')!;
const topics: {href:string; title:string; mark:string}[] = JSON.parse(document.querySelector('#catalog-data')!.textContent!);
function showLibrary() {
  const {total,count,completed} = progress();
  library.querySelector('#learned')!.textContent = count + ' dari ' + total + ' bab selesai';
  notebook.replaceChildren();
  library.querySelectorAll('.report').forEach((row,i) => {
    const {namespace,ids,link} = entries[i];
    const bar = row.querySelector('progress')!;
    bar.max = ids.length;
    bar.value = completed[i];
    const best = read<number|null>(namespace+'.quiz.v1',null);
    const label = row.querySelector('small')!;
    label.textContent = completed[i]+'/'+ids.length+' bab · '+(best === null ? 'Belum kuis' : 'Kuis '+best+'/'+label.dataset.total);
    for (const id of ids) {
      const item = read<{marked?:boolean; note?:string} | null>(namespace+'.study.'+id,null);
      if (!item?.marked && (typeof item?.note !== "string" || !item.note.trim())) continue;
      const href = link.getAttribute('href')+'#'+id;
      const topic = topics.find(t=>t.href===href);
      const a = document.createElement('a');
      a.href = href;
      a.textContent = (item.marked ? '★ ' : '')+(topic?.mark || '')+' · '+(topic?.title || id);
      notebook.append(a);
      if (item.note) {
        const p = document.createElement('p');
        p.textContent = item.note;
        notebook.append(p);
      }
    }
  });
  if (!notebook.childElementCount) notebook.textContent = 'Buka sebuah bab untuk menandai atau menulis catatan.';
  library.showModal();
}
document.querySelector<HTMLButtonElement>('#belajarku')!.onclick = showLibrary;
function fromReader() {
  if (location.hash !== '#belajarku') return;
  showLibrary();
  history.replaceState(null,'','#kurikulum');
}
window.addEventListener('pageshow',fromReader);
window.addEventListener('hashchange',fromReader);
library.addEventListener('click',e=>{ if ((e.target as Element).closest('a')) library.close(); });

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const button = library.querySelector<HTMLButtonElement>('#offline')!;
  const status = library.querySelector('#download-status')!;
  const done = () => {
    button.hidden = true;
    status.textContent = 'Semua seri siap dibaca offline di browser ini.';
  };
  button.hidden = false;
  if (navigator.serviceWorker.controller?.scriptURL === new URL('./sw.js',document.baseURI).href) done();
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = 'Mengunduh materi…';
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      const worker = registration.installing;
      if (worker) await new Promise<void>((resolve,reject) => {
        worker.onstatechange = () => {
          if (worker.state === 'activated') resolve();
          if (worker.state === 'redundant') reject();
        };
        worker.onstatechange(new Event('statechange'));
      });
      await navigator.serviceWorker.ready;
      done();
    } catch {
      status.textContent = 'Unduhan gagal. Periksa koneksi dan ruang penyimpanan, lalu coba lagi.';
      button.disabled = false;
    }
  };
}
