'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type QuestionKey = 'intolerances' | 'diet' | 'cuisine';

const DB_API_BASE = process.env.NEXT_PUBLIC_DB_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

//the quiz questions each one sets a spoonacular filter
const QUESTIONS: { key: QuestionKey; question: string; options: string[] }[] = [
  { key: 'intolerances', question: 'What food allergies do you have?',
    options: ['dairy', 'egg', 'gluten', 'peanut', 'tree nut', 'shellfish', 'seafood', 'soy', 'sesame'] },
  { key: 'diet', question: 'What dietary restrictions do you have?',
    options: ['vegetarian', 'vegan', 'pescetarian', 'ketogenic', 'paleo'] },
  { key: 'cuisine', question: 'Do you have any cuisine preferences?',
    options: ['american', 'italian', 'mexican', 'chinese', 'indian', 'japanese', 'thai', 'mediterranean', 'middle eastern'] },
];

function getUsername(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('savorSaverUser');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.username || parsed?.user?.username || null;
  } catch {
    return null;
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
      if (!username) {
      setError('No logged-in user found. Please log in first.');
      setSaving(false);
      router.push('/login');
      return;
    }

      try {
        const res = await fetch(`${DB_API_BASE}/api/users/${encodeURIComponent(username)}/preferences`, {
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
    <div className = "mb-5 min-h-screen bg-cream text-ink font-sans text-1xl px-14 py-7">
      <h1 className="-mb-3 font-display leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      <div className = "flex flex-col gap-4">
      <h1 className = "font-sans text-brown font-bold text-3xl">Save your dietary preferences here!</h1>
      <div className = "">
        <p className = "font-sans text-brown font-bold text-2xl">Question {step + 1} of {QUESTIONS.length}</p>
        {QUESTIONS.filter((_, i) => i === step).map(q => (
          <fieldset key={q.key}>
            <legend className = "text-olive text-3xl py-2">{q.question}</legend>
            <h5 className = "mb-3 font-sans text-maroon text-1xl">Check all that apply</h5>
            <div className = "flex flex-wrap gap-x-4 gap-y-2 block max-w-3xl rounded-xl border-3 border-maroon bg-mist text-1xl px-8 pb-6 pt-5">
              {q.options.map(option => (
                <label key={option} style={{ marginRight: 25 }}>
                  <input type="checkbox" checked={answers[q.key].includes(option)} onChange={() => toggle(q.key, option)} /> {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      </div>
      <div className="mt-3 flex gap-2">
        <div style={{ marginTop: 12 }}>
          {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className ="rounded-md bg-maroon px-6 py-2 text-center text-cream">Back</button>}{' '}
          {!isLastStep && (<button type="button" onClick={() => setStep(step + 1)} disabled={saving} className ="rounded-md bg-maroon px-6 py-2 text-center text-cream">Next</button>)}
          {isLastStep && (<button type="button" onClick={savePreferences} disabled={saving} className ="rounded-md bg-maroon px-6 py-2 text-center text-cream"> {saving ? 'Saving...' : 'Save Preferences'} </button>)}
        </div>
      </div>

      {error && <p role="alert" style={{ color: 'red', marginTop: 10 }}>{error}</p>}
            {statusMessage && <p style={{ color: 'green', marginTop: 10 }}>{statusMessage}</p>}
    </div>
  );
}