import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import type { Question } from '../lib/catalog';
import { storageKeys, watchStorage } from '../lib/storage';
import { readQuiz, saveQuiz } from '../features/progress/model';
import { readMistakes, reviewKey, saveMistakes } from '../features/progress/review';

type Props = {
  questions: Question[];
  chapterTitles: Record<string, string>;
  pass: number;
  namespace: string;
};

export default function QuizForm({ questions, chapterTitles, pass, namespace }: Props) {
  const [ready, setReady] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [review, setReview] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [status, setStatus] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const graded = answers.length > 0;
  const total = questions.length;
  const active = review ?? questions;
  const score = active.filter((question, i) => answers[i] === question.answer).length;
  const passed = review ? score === active.length : score >= pass;

  useEffect(() => {
    const ids = questions.map((question) => question.id);
    const refresh = () => {
      setBest(readQuiz(namespace, total));
      setMistakes(readMistakes(namespace, ids));
    };
    refresh();
    const url = new URL(location.href);
    if (url.hash === '#uji' && url.searchParams.get('latihan') === 'ulang') {
      const pending = readMistakes(namespace, ids);
      if (pending.length) setReview(questions.filter(({ id }) => pending.includes(id)));
      url.searchParams.delete('latihan');
      history.replaceState(history.state, '', url);
    }
    setReady(true);
    return watchStorage([storageKeys.quiz(namespace), reviewKey(namespace)], refresh);
  }, [namespace, questions, total]);
  useEffect(() => {
    if (graded) result.current?.focus();
  }, [graded]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || graded) return;
    const data = new FormData(event.currentTarget);
    const missing = active.findIndex((_, i) => !data.has(`q${i}`));
    if (missing >= 0) {
      setStatus(`Pilih jawaban untuk soal nomor ${missing + 1}.`);
      form.current?.querySelector<HTMLInputElement>(`input[name="q${missing}"]`)?.focus();
      return;
    }
    const ids = questions.map((question) => question.id);
    const values = active.map((_, i) => Number(data.get(`q${i}`)));
    const attempted = active.map((question) => question.id);
    const incorrect = attempted.filter((_, i) => active[i].answer !== values[i]);
    const points = active.length - incorrect.length;
    setReady(false);
    setStatus('Menyimpan hasil…');
    const [saved, recorded] = await Promise.all([
      review ? null : saveQuiz(namespace, points, total),
      saveMistakes(namespace, attempted, incorrect, ids),
    ]);
    if (saved === 'saved') {
      setBest(readQuiz(namespace, total));
      if (points >= pass) document.dispatchEvent(new Event('quiz-passed'));
    }
    setMistakes(recorded === 'saved' ? readMistakes(namespace, ids) : incorrect);
    setAnswers(values);
    setReady(true);
    const failures = [];
    if (saved && saved !== 'saved') failures.push('skor');
    if (recorded !== 'saved') failures.push('daftar soal yang salah');
    setStatus(
      failures.length
        ? `Gagal menyimpan ${failures.join(' dan ')}. Periksa penyimpanan browser.`
        : 'Baca penjelasan di bawah setiap soal.',
    );
  }

  function reset(next: Question[] | null) {
    form.current?.reset();
    setReview(next);
    setStatus('');
    setAnswers([]);
    requestAnimationFrame(() => form.current?.querySelector('input')?.focus());
  }

  const retry = mistakes.length > 0 && (
    <button
      className="btn btn-quiet"
      id="quiz-review"
      type="button"
      disabled={!ready}
      onClick={() => reset(questions.filter(({ id }) => mistakes.includes(id)))}
    >
      Ulangi {mistakes.length} soal yang salah
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
        <p>
          Skor terbaik{' '}
          <strong id="quiz-best">
            {best ?? 0} dari {total}
          </strong>
        </p>
        <p>
          Batas lulus{' '}
          <strong>
            {pass} dari {total}
          </strong>
        </p>
      </div>
      {review ? (
        <p className="quiz-review-note">
          <strong>Latihan ulang: {active.length} soal.</strong> Latihan ini tidak mengubah skor atau status
          kelulusan kuis.
        </p>
      ) : (
        !graded && retry
      )}
      <form id="quiz-form" autoComplete="off" onSubmit={submit} ref={form}>
        {active.map(({ id, chapter, q, options, answer, explain }, i) => (
          <fieldset className="quiz-q" key={id} data-question={id}>
            <legend>
              <span className="q-num">{String(i + 1).padStart(2, '0')}</span>
              {q}
            </legend>
            {options.map((option, j) => {
              const correct = graded && j === answer;
              const wrong = graded && !correct && j === answers[i];
              return (
                <label key={option} className={`option${correct ? ' is-correct' : wrong ? ' is-wrong' : ''}`}>
                  <input type="radio" disabled={!ready || graded} name={`q${i}`} value={j} />
                  <span className="min-w-0 wrap-anywhere">{option}</span>
                  {correct && <Check aria-label="Benar" size={18} className="mark shrink-0" />}
                  {wrong && <X aria-label="Salah" size={18} className="mark shrink-0" />}
                </label>
              );
            })}
            {graded && <p className="quiz-explain">{explain}</p>}
            {(graded ? answers[i] !== answer : review !== null) && (
              <a className="quiz-chapter" href={`#${chapter}`}>
                Baca ulang: {chapterTitles[chapter]}
              </a>
            )}
          </fieldset>
        ))}
        <div className="lab-actions">
          <button className="btn btn-primary" id="quiz-submit" disabled={!ready || graded} type="submit">
            Periksa jawaban
          </button>
          <button
            className="btn btn-quiet"
            disabled={!ready}
            id="quiz-retry"
            type="button"
            onClick={() => reset(null)}
          >
            <RotateCcw size={16} aria-hidden="true" />
            {review ? 'Kembali ke kuis lengkap' : 'Ulangi semua soal'}
          </button>
        </div>
      </form>
      <p className="status" id="quiz-status" role="status">
        {status}
      </p>
      <div id="quiz-result" ref={result} tabIndex={-1}>
        {graded && (
          <div className={passed ? 'quiz-summary' : 'quiz-summary is-fail'}>
            {review ? (
              <>
                <h3>
                  Latihan ulang: {score} dari {active.length} benar
                </h3>
                <p>Skor kuis dan status kelulusanmu tetap sama.</p>
              </>
            ) : (
              <>
                <h3>
                  Skor {score} dari {total}
                </h3>
                <p>
                  {passed ? 'Kamu lulus.' : 'Kamu belum lulus.'}
                  {best !== null && ` Skor terbaikmu ${best} dari ${total}.`}
                </p>
              </>
            )}
            {retry}
          </div>
        )}
      </div>
    </>
  );
}
