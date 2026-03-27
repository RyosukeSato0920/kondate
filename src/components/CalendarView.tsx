'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2, CalendarDays } from 'lucide-react';
import type { MealRecord } from '@/types/meal';
import MealCard from './MealCard';
import NutritionChart from './NutritionChart';

interface Props {
  history: MealRecord[];
  onDelete: (date: string) => void;
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

const mealColors = {
  breakfast: 'bg-orange-400',
  lunch: 'bg-emerald-500',
  dinner: 'bg-indigo-500',
} as const;

const mealLabels = {
  breakfast: '朝',
  lunch: '昼',
  dinner: '夕',
} as const;

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function CalendarView({ history, onDelete }: Props) {
  const now = new Date();
  const [viewing, setViewing] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const { year, month } = viewing;
  const todayStr = getTodayStr();

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const historyMap = new Map(history.map((r) => [r.date, r]));

  const toDateStr = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const goPrev = () =>
    setViewing((v) =>
      v.month === 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: v.month - 1 }
    );
  const goNext = () =>
    setViewing((v) =>
      v.month === 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: v.month + 1 }
    );

  // null = empty padding cell, number = day
  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedRecord = selectedDate ? historyMap.get(selectedDate) ?? null : null;

  const handleDelete = (date: string) => {
    if (pendingDelete === date) {
      onDelete(date);
      setPendingDelete(null);
      if (selectedDate === date) setSelectedDate(null);
    } else {
      setPendingDelete(date);
      setTimeout(() => setPendingDelete(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── カレンダーカード ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* 月ナビ */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <button
            onClick={goPrev}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="前の月"
          >
            <ChevronLeft size={18} className="text-gray-500" />
          </button>
          <h3 className="text-base font-bold text-gray-800">
            {year}年{month + 1}月
          </h3>
          <button
            onClick={goNext}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="次の月"
          >
            <ChevronRight size={18} className="text-gray-500" />
          </button>
        </div>

        {/* 曜日ヘッダー */}
        <div className="grid grid-cols-7 border-b border-gray-50">
          {WEEKDAYS.map((d, i) => (
            <div
              key={d}
              className={`py-2 text-center text-xs font-semibold ${
                i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        {/* 日付グリッド */}
        <div className="grid grid-cols-7 gap-px bg-gray-100">
          {cells.map((day, i) => {
            if (!day) return <div key={i} className="bg-white min-h-[68px]" />;

            const ds = toDateStr(day);
            const record = historyMap.get(ds);
            const isToday = ds === todayStr;
            const isSelected = ds === selectedDate;
            const colIdx = i % 7;

            return (
              <div
                key={i}
                onClick={() => record && setSelectedDate((prev) => (prev === ds ? null : ds))}
                className={`bg-white min-h-[68px] p-1.5 transition-colors ${
                  record
                    ? 'cursor-pointer hover:bg-orange-50'
                    : 'cursor-default'
                } ${isSelected ? 'ring-2 ring-inset ring-orange-400 bg-orange-50' : ''}`}
              >
                {/* 日付数字 */}
                <div className="flex justify-end mb-1">
                  <span
                    className={`text-xs w-5 h-5 flex items-center justify-center rounded-full font-medium ${
                      isToday
                        ? 'bg-orange-500 text-white font-bold'
                        : colIdx === 0
                        ? 'text-red-400'
                        : colIdx === 6
                        ? 'text-blue-400'
                        : 'text-gray-700'
                    }`}
                  >
                    {day}
                  </span>
                </div>

                {/* 食事インジケーター */}
                {record && (
                  <div className="space-y-0.5">
                    {record.meals.map((meal) => (
                      <div
                        key={meal.type}
                        className={`flex items-center gap-0.5 px-1 py-0.5 rounded text-white text-[9px] font-semibold leading-tight ${
                          mealColors[meal.type]
                        }`}
                      >
                        <span className="flex-shrink-0">{mealLabels[meal.type]}</span>
                        <span className="truncate hidden sm:block">{meal.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 凡例 ── */}
      <div className="flex flex-wrap gap-4 justify-center text-xs text-gray-500">
        {(Object.keys(mealColors) as (keyof typeof mealColors)[]).map((type) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-sm ${mealColors[type]}`} />
            {mealLabels[type]}食
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
          今日
        </div>
      </div>

      {/* ── 選択日の詳細 ── */}
      {selectedRecord && selectedDate && (
        <div className="space-y-6 pt-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString('ja-JP', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long',
                })}
                の献立
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                保存日時：{new Date(selectedRecord.savedAt).toLocaleString('ja-JP')}
              </p>
            </div>
            <button
              onClick={() => handleDelete(selectedDate)}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl transition-colors ${
                pendingDelete === selectedDate
                  ? 'bg-red-500 text-white'
                  : 'text-red-400 hover:text-red-600 hover:bg-red-50'
              }`}
            >
              <Trash2 size={13} />
              {pendingDelete === selectedDate ? 'もう一度押して確認' : '削除'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {selectedRecord.meals.map((meal) => (
              <MealCard key={meal.type} meal={meal} />
            ))}
          </div>

          <div>
            <h4 className="text-sm font-bold text-gray-800 mb-5">この日の栄養バランス</h4>
            <NutritionChart
              meals={selectedRecord.meals}
              totalNutrition={selectedRecord.totalNutrition}
            />
          </div>
        </div>
      )}

      {/* ── 空状態 ── */}
      {history.length === 0 && (
        <div className="text-center py-16">
          <CalendarDays size={56} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-400 font-medium">まだ記録がありません</p>
          <p className="text-sm text-gray-300 mt-1">
            献立を生成して「カレンダーに保存する」ボタンを押すと記録されます
          </p>
        </div>
      )}
    </div>
  );
}
