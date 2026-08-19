import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { SurvivorTask } from '../lib/gameTypes';

type AiCaptainAdviceProps = { captain?: string; day: number; task: SurvivorTask };

export function AiCaptainAdvice({ captain = 'Капитан', day, task }: AiCaptainAdviceProps) {
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);

  const askCaptain = async () => {
    setLoading(true);
    setAdvice('');
    const { data, error } = await supabase.functions.invoke('ai', {
      body: {
        prompt: `День ${day}. Моё задание: «${task}». Дай один полезный совет перед выходом.`,
        system: `Ты капитан ${captain} в игре про выживание на острове. Отвечай по-русски, дружелюбно и не длиннее двух предложений.`,
      },
    });
    setAdvice(error ? 'ИИ пока не подключён. Настрой ключ Gemini и попробуй снова.' : String(data?.text ?? 'Совета пока нет.'));
    setLoading(false);
  };

  return (
    <section className="ai-captain-advice">
      <div><span>✦ ИИ-СОВЕТ КАПИТАНА</span>{advice && <p>«{advice}»</p>}</div>
      <button type="button" onClick={() => void askCaptain()} disabled={loading}>
        {loading ? 'Капитан думает…' : 'Спросить совет'}
      </button>
    </section>
  );
}
