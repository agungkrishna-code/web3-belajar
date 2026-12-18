import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import type { Question } from '../lib/catalog';
import { read, save } from '../lib/storage';

type Props = { questions: Question[]; pass: number; namespace: string };

export default function QuizForm({ questions, pass, namespace }: Props) {
  const key = namespace + '.quiz.v1';
  const [ready, setReady] = useState(false);
  const [best, setBest] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [status, setStatus] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const graded = answers.length > 0;
  const total = questions.length;
  const score = questions.filter((question, i) => answers[i] === question.answer).length;
  const passed = score >= pass;

  useEffect(() => { setBest(read(key, 0)); setReady(true); }, [key]);
  useEffect(() => { if (graded) result.current?.focus(); }, [graded]);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (graded) return;
    const data = new FormData(event.currentTarget);
    const missing = questions.findIndex((_, i) => !data.has('q' + i));
    if (missing >= 0) {
      setStatus('Pilih jawaban untuk soal nomor ' + (missing + 1) + '.');
      form.current?.querySelector<HTMLInputElement>(`input[name="q${missing}"]`)?.focus();
      return;
    }
    const values = questions.map((_, i) => Number(data.get('q' + i)));
    const points = questions.filter((q, i) => q.answer === values[i]).length;
    const highest = Math.max(best, read(key, 0), points);
    save(key, highest);
    setBest(highest);
    setAnswers(values);
    setStatus('Baca penjelasan di bawah setiap soal.');
    if (points >= pass) document.dispatchEvent(new Event('quiz-passed'));
  }

  function reset() {
    form.current?.reset();
    setStatus('');
    setAnswers([]);
    requestAnimationFrame(() => form.current?.querySelector('input')?.focus());
  }

  return <>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
      <p>Skor terbaik <strong id="quiz-best">{best} dari {total}</strong></p>
      <p>Batas lulus <strong>{pass} dari {total}</strong></p>
    </div>
    <form id="quiz-form" onSubmit={submit} ref={form}>
      {questions.map(({ q, options, answer, explain }, i) => (
        <fieldset className="quiz-q" key={i}>
          <legend><span className="q-num">{String(i+1).padStart(2,'0')}</span>{q}</legend>
          {options.map((option, j) => {
            const correct = graded && j === answer;
            const wrong = graded && !correct && j === answers[i];
            return <label key={j} className={'option' + (correct ? ' is-correct' : wrong ? ' is-wrong' : '')}>
              <input type="radio" disabled={!ready || graded} name={'q'+i} value={j} />
              <span className="min-w-0 wrap-anywhere">{option}</span>
              {correct && <Check aria-label="Benar" size={18} className="mark shrink-0" />}
              {wrong && <X aria-label="Salah" size={18} className="mark shrink-0" />}
            </label>;
          })}
          {graded && <p className="quiz-explain">{explain}</p>}
        </fieldset>
      ))}
      <div className="lab-actions">
        <button className="btn btn-primary" id="quiz-submit" disabled={!ready || graded} type="submit">Periksa jawaban</button>
        <button className="btn btn-quiet" disabled={!ready} id="quiz-retry" type="button" onClick={reset}>
          <RotateCcw size={16} aria-hidden="true" /> Ulangi
        </button>
      </div>
    </form>
    <p className="status" id="quiz-status" role="status">{status}</p>
    <div id="quiz-result" ref={result} tabIndex={-1}>
      {graded && <div className={passed ? 'quiz-summary' : 'quiz-summary is-fail'}>
        <h3>Skor {score} dari {total}</h3>
        <p>{passed ? 'Kamu lulus.' : 'Kamu belum lulus.'} Skor terbaikmu {best} dari {total}.</p>
      </div>}
    </div>
  </>;
}
