import type { EscapeProgress, NightEvent, Supplies } from './gameTypes';

export type MorningLine = { speaker: string; text: string; mood: 'calm' | 'worried' | 'hopeful' };

type MorningSituation = {
  day: number;
  captain?: string;
  supplies: Supplies;
  progress: EscapeProgress;
  strength: number;
  nightEvent?: NightEvent | null;
};

export function makeMorningDialogue({ day, captain, supplies, progress, strength, nightEvent }: MorningSituation): MorningLine[] {
  const leader = captain ?? 'Рик';
  const supplyLine = supplies.water < 16 || supplies.food < 16
    ? `На всех припасов не хватит. Воды ${supplies.water}, еды ${supplies.food} — сегодня нельзя возвращаться с пустыми руками.`
    : `После завтрака у нас останется вода и еда. Но запас всего на несколько дней.`;
  const escapeLine = progress.radio >= progress.boat
    ? `Радио готово на ${progress.radio} из 8. Ещё немного деталей — и мы сможем подать сигнал.`
    : `Лодка готова на ${progress.boat} из 12. Если найдём дерево, путь с острова станет реальнее.`;

  return [
    { speaker: 'Морти', text: nightEvent ? `Я почти не спал. Ночью было событие: «${nightEvent.title}». Все целы?` : `Уже утро ${day}-го дня. Кажется, сегодня в лесу стало ещё тише.`, mood: 'worried' },
    { speaker: 'Бет', text: supplyLine, mood: supplies.water < 16 || supplies.food < 16 ? 'worried' : 'calm' },
    { speaker: 'Рик', text: strength < 45 ? `Силы команды упали до ${strength}%. Сначала бережём людей, потом геройствуем.` : escapeLine, mood: strength < 45 ? 'worried' : 'hopeful' },
    { speaker: leader, text: `План на день ${day}: работаем группами, держимся рядом и до заката возвращаемся к костру. Выбирайте задачу.`, mood: 'hopeful' },
  ];
}
