// Comprehension questions (DESIGN.md 5 item 5): the reader picks an option, then sees whether it is right
// and a short explanation in simple Estonian. Answers go to the event log; they do not count as words read.
import { useEffect, useState } from 'preact/hooks';
import { ui } from '../lib/i18n';
import { record, subscribe, summarise } from '../lib/state';
import type { Question } from '../lib/types';
import T from './T';

interface Props {
  textId: string;
  questions: Question[];
}

const LETTERS = 'ABC';
const TASKS = {
  choice: 'Vali õige vastus.',
  truefalse: 'Kas see on õige või vale?',
};

export default function Questions({ textId, questions }: Props) {
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  useEffect(() => {
    const load = () => setAnswers(summarise().texts[textId]?.answers ?? {});
    load();
    return subscribe(load);
  }, [textId]);

  const answer = (question: number, option: number | null) => record({ type: 'answer', text: textId, question, option });
  const answered = questions.filter((_, i) => answers[i] != null).length;
  const right = questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <section class="questions" aria-labelledby="questions-h">
      <h2 id="questions-h">
        <T m={ui.questions} />
      </h2>
      {questions.map((q, qi) => {
        const chosen = answers[qi] ?? null;
        const done = chosen !== null;
        return (
          <div class="question" lang="et">
            <p class="task">{TASKS[q.type]}</p>
            <p class="q-text">{q.text}</p>
            <ol class="options" role="list">
              {q.options.map((o, oi) => {
                const state = !done ? '' : oi === q.answer ? 'is-right' : oi === chosen ? 'is-wrong' : 'is-other';
                return (
                  <li>
                    <button type="button" class={`option ${state}`} disabled={done} aria-pressed={chosen === oi} onClick={() => answer(qi, oi)}>
                      <span class="letter">{q.type === 'truefalse' ? '' : LETTERS[oi]}</span> {o}
                    </button>
                  </li>
                );
              })}
            </ol>
            {done && (
              <div class={`verdict ${chosen === q.answer ? 'is-right' : 'is-wrong'}`} aria-live="polite">
                <p class="verdict-line">{chosen === q.answer ? 'Õige!' : `Vale. Õige vastus: ${q.type === 'truefalse' ? q.options[q.answer] : LETTERS[q.answer]}.`}</p>
                <p>{q.explanation}</p>
              </div>
            )}
          </div>
        );
      })}
      {answered > 0 && (
        <p class="q-summary">
          <T m={ui.rightOf} a={[right, questions.length]} />{' '}
          <button type="button" class="link-btn" onClick={() => questions.forEach((_, i) => answer(i, null))}>
            <T m={ui.answerAgain} />
          </button>
        </p>
      )}
    </section>
  );
}
