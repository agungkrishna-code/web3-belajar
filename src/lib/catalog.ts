import { getCollection } from 'astro:content';
import series from './series.json';

export type Question = { q: string; options: string[]; answer: number; explain: string };
const quizzes = import.meta.glob<Question[]>('../quizzes/*.json', { eager: true, import: 'default' });

export async function catalog() {
  const chapters = await getCollection('chapters');
  return series.map(info => {
    const questions = quizzes[`../quizzes/${info.dir}.json`];
    let count = 0;
    let labs = 0;
    const items = chapters
      .filter(entry => entry.id.startsWith(info.dir + '/'))
      .sort((a, b) => a.data.order - b.data.order)
      .map(entry => {
        const id = entry.id.split('/')[1];
        const number = entry.data.tracked ? String(++count).padStart(2, '0') : id === 'mulai' ? '00' : '';
        labs += entry.data.labs;
        return { id, number, entry, ...entry.data };
      });
    return { ...info, items, count, labs, questions };
  });
}

export type Series = Awaited<ReturnType<typeof catalog>>[number];
