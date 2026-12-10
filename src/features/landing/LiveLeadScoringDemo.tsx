import { useState } from 'react';

// Synthetic profiles scored by the deployed six-field artifact. The public landing page needs no tenant credentials.
const examples = [
  { title: 'Người đi làm', score: '84,68', answers: ['Google Ads', 'Người đi làm', 'Muốn bắt đầu ngay', 'Biết qua người quen'] },
  { title: 'Sinh viên', score: '28,50', answers: ['Tìm kiếm tự nhiên', 'Sinh viên năm 3–4', 'Chưa quyết định thời điểm học'] },
];

export function LiveLeadScoringDemo() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  return (
    <div data-ui="smartedu-lead-scoring-demo" className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h3 className="text-xl font-semibold text-white">Điểm hồ sơ mẫu</h3>
      <div className="my-4 flex gap-2">
        {examples.map((item, index) => <button key={item.title} type="button" aria-pressed={selected === index}
          className={selected === index ? 'rounded-lg bg-blue-600 px-3 py-2 text-white' : 'rounded-lg bg-slate-800 px-3 py-2 text-slate-200'}
          onClick={() => setSelected(index)}>{item.title}</button>)}
      </div>
      <div aria-live="polite">
        <strong className="text-3xl text-white">{example.score}/100</strong>
        <p className="mt-2 text-slate-300">{example.answers.join(' · ')}</p>
      </div>
    </div>
  );
}
