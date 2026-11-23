'use client';

import { useState } from 'react';

type QuestionKey = 'intolerances' | 'diet' | 'cuisine';

//the quiz questions, each one sets a spoonacular filter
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

  //checks or unchecks one answer
  const toggle = (key: QuestionKey, option: string) => {
    const list = answers[key];
    setAnswers({ ...answers, [key]: list.includes(option) ? list.filter(o => o !== option) : [...list, option] });
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Tell us about you</h1>

      {QUESTIONS.map(q => (
        <fieldset key={q.key}>
          <legend>{q.question}</legend>
          {q.options.map(option => (
            <label key={option} style={{ marginRight: 12 }}>
              <input type="checkbox" checked={answers[q.key].includes(option)} onChange={() => toggle(q.key, option)} /> {option}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}