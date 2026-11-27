'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';


const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
type QuestionKey = 'intolerances' | 'diet' | 'cuisine';

//the quiz questions each one sets a spoonacular filter
const QUESTIONS: { key: QuestionKey; question: string; options: string[] }[] = [
  { key: 'intolerances', question: 'What food allergies do you have?',
    options: ['dairy', 'egg', 'gluten', 'peanut', 'tree nut', 'shellfish', 'seafood', 'soy', 'sesame'] },
  { key: 'diet', question: 'What dietary restrictions do you have?',
    options: ['vegetarian', 'vegan', 'pescetarian', 'ketogenic', 'paleo'] },
  { key: 'cuisine', question: 'Do you have any cuisine preferences?',
    options: ['american', 'italian', 'mexican', 'chinese', 'indian', 'japanese', 'thai', 'mediterranean', 'middle eastern'] },
];

//personalized quiz shown after sign up
export default function QuizPage() {
  const [answers, setAnswers] = useState<Record<QuestionKey, string[]>>({ intolerances: [], diet: [], cuisine: [] });
  const [step, setStep] = useState(0);
  const router = useRouter();
  const [error, setError] = useState('');

  //checks or unchecks one answer
  const toggle = (key: QuestionKey, option: string) => {
    const list = answers[key];
    setAnswers({ ...answers, [key]: list.includes(option) ? list.filter(o => o !== option) : [...list, option] });
  };

    //saves the answers to the user who just signed up, then goes to the dashboard
  const submit = async () => {
    setError('');
    const user = new URLSearchParams(window.location.search).get('user') || 'demo';
    try {
      const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(user)}/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intolerances: answers.intolerances.join(','),
          diet: answers.diet.join(','),
          cuisine: answers.cuisine.join(','),
          quizDone: true,
        }),
      });
      if (!res.ok) throw new Error();
      router.push('/dashboard');
    } catch {
      setError("Couldn't save your answers. Is the server running?");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Tell us about you!</h1>
      <p>Question {step + 1} of {QUESTIONS.length}</p>

      {QUESTIONS.filter((_, i) => i === step).map(q => (
        <fieldset key={q.key}>
          <legend>{q.question}</legend>
          {q.options.map(option => (
            <label key={option} style={{ marginRight: 12 }}>
              <input type="checkbox" checked={answers[q.key].includes(option)} onChange={() => toggle(q.key, option)} /> {option}
            </label>
          ))}
        </fieldset>
      ))}
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>Back</button>}{' '}
      {step < QUESTIONS.length - 1 && <button type="button" onClick={() => setStep(step + 1)}>Next</button>}
      {step === QUESTIONS.length - 1 && (
        <button type="button" onClick={submit}>
          Submit
        </button>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}