'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type QuestionKey = 'intolerances' | 'diet' | 'cuisine';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

//the quiz questions each one sets a spoonacular filter
const QUESTIONS: { key: QuestionKey; question: string; options: string[] }[] = [
  { key: 'intolerances', question: 'What food allergies do you have?',
    options: ['dairy', 'egg', 'gluten', 'peanut', 'tree nut', 'shellfish', 'seafood', 'soy', 'sesame'] },
  { key: 'diet', question: 'What dietary restrictions do you have?',
    options: ['vegetarian', 'vegan', 'pescetarian', 'ketogenic', 'paleo'] },
  { key: 'cuisine', question: 'Do you have any cuisine preferences?',
    options: ['american', 'italian', 'mexican', 'chinese', 'indian', 'japanese', 'thai', 'mediterranean', 'middle eastern'] },
];

function getUsername(): string {
  if (typeof window === 'undefined') return 'demo';
  try {
    const raw = localStorage.getItem('savorSaverUser');
    if (!raw) return 'demo';
    const parsed = JSON.parse(raw);
    return parsed?.username || 'demo';
  } catch {
    return 'demo';
  }
}

//personalized quiz shown after sign up
export default function QuizPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<QuestionKey, string[]>>({ intolerances: [], diet: [], cuisine: [] });
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  //checks or unchecks one answer
  const toggle = (key: QuestionKey, option: string) => {
    const list = answers[key];
    setAnswers({ ...answers, [key]: list.includes(option) ? list.filter(o => o !== option) : [...list, option] });
  };

  const savePreferences = async () => {
      setSaving(true);
      setError(null);
      setStatusMessage(null);

      const username = getUsername();

      try {
        const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(username)}/preferences`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dietary_preferences: answers }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          setError(data.error || 'Failed to save preferences.');
          setSaving(false);
          return;
        }

        setStatusMessage('Preferences saved!');
        setSaving(false);
        router.push('/dashboard');
        router.refresh();
      } catch {
        setError('Could not reach the server. Check that the backend is running.');
        setSaving(false);
      }
    };

  const isLastStep = step === QUESTIONS.length - 1;

  return (
    <div style={{ padding: 20 }}>
      <h1 className="font-display px-7 py-3 leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      <h1 className = "font-sans text-3xl">Save your dietary preferences here!</h1>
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

      <div style={{ marginTop: 12 }}>
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>Back</button>}{' '}
        {!isLastStep && (<button type="button" onClick={() => setStep(step + 1)} disabled={saving}>Next</button>)}
        {isLastStep && (<button type="button" onClick={savePreferences} disabled={saving}> {saving ? 'Saving...' : 'Save Preferences'} </button>)}
      </div>

      {error && <p role="alert" style={{ color: 'red', marginTop: 10 }}>{error}</p>}
            {statusMessage && <p style={{ color: 'green', marginTop: 10 }}>{statusMessage}</p>}
    </div>
  );
}