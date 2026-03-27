'use client';

import { useState, useEffect } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { Meal, NutritionInfo } from '@/types/meal';

interface NutritionChartProps {
  meals: Meal[];
  totalNutrition: NutritionInfo;
}

// 日本人の食事摂取基準（2020年版）成人男性目安値
const DRI: Record<keyof NutritionInfo, number> = {
  energy: 2200,
  protein: 65,
  fat: 73,          // 30% of 2200 kcal / 9
  carbohydrates: 303, // 55% of 2200 kcal / 4
  fiber: 21,
  vitaminA: 900,
  vitaminC: 100,
  vitaminD: 8.5,
  calcium: 800,
  iron: 7.5,
  sodium: 2400,
};

const mealLabels: Record<string, string> = {
  breakfast: '朝食',
  lunch: '昼食',
  dinner: '夕食',
};

const mealBarColors: Record<string, string> = {
  breakfast: '#fb923c',
  lunch: '#34d399',
  dinner: '#6366f1',
};

export default function NutritionChart({ meals, totalNutrition }: NutritionChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // レーダーチャート用データ（DRI比 %）
  const radarData = [
    { subject: 'タンパク質', value: Math.min(Math.round((totalNutrition.protein / DRI.protein) * 100), 150) },
    { subject: '脂質', value: Math.min(Math.round((totalNutrition.fat / DRI.fat) * 100), 150) },
    { subject: '炭水化物', value: Math.min(Math.round((totalNutrition.carbohydrates / DRI.carbohydrates) * 100), 150) },
    { subject: '食物繊維', value: Math.min(Math.round((totalNutrition.fiber / DRI.fiber) * 100), 150) },
    { subject: 'ビタミンA', value: Math.min(Math.round((totalNutrition.vitaminA / DRI.vitaminA) * 100), 150) },
    { subject: 'ビタミンC', value: Math.min(Math.round((totalNutrition.vitaminC / DRI.vitaminC) * 100), 150) },
    { subject: 'カルシウム', value: Math.min(Math.round((totalNutrition.calcium / DRI.calcium) * 100), 150) },
    { subject: '鉄', value: Math.min(Math.round((totalNutrition.iron / DRI.iron) * 100), 150) },
  ];

  // エネルギーバーチャート用データ
  const energyData = meals.map((meal) => ({
    name: mealLabels[meal.type] ?? meal.type,
    エネルギー: meal.nutrition.energy,
    fill: mealBarColors[meal.type] ?? '#94a3b8',
  }));

  // マクロ栄養素スタックバー用データ
  const macroData = meals.map((meal) => ({
    name: mealLabels[meal.type] ?? meal.type,
    タンパク質: meal.nutrition.protein,
    脂質: meal.nutrition.fat,
    炭水化物: meal.nutrition.carbohydrates,
    食物繊維: meal.nutrition.fiber,
  }));

  // サマリーカード
  const summaryItems = [
    { key: 'energy' as const, label: 'エネルギー', unit: 'kcal', color: 'bg-red-50 border-red-100', textColor: 'text-red-500' },
    { key: 'protein' as const, label: 'タンパク質', unit: 'g', color: 'bg-blue-50 border-blue-100', textColor: 'text-blue-500' },
    { key: 'fat' as const, label: '脂質', unit: 'g', color: 'bg-yellow-50 border-yellow-100', textColor: 'text-yellow-500' },
    { key: 'carbohydrates' as const, label: '炭水化物', unit: 'g', color: 'bg-green-50 border-green-100', textColor: 'text-green-500' },
  ];

  return (
    <div className="space-y-6">
      {/* マクロ栄養素サマリーカード */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryItems.map((item) => {
          const val = totalNutrition[item.key];
          const pct = Math.round((val / DRI[item.key]) * 100);
          return (
            <div key={item.key} className={`${item.color} border rounded-2xl p-4`}>
              <div className={`text-2xl font-bold ${item.textColor}`}>
                {val}
                <span className="text-sm font-normal text-gray-400 ml-1">{item.unit}</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{item.label}</div>
              <div className="mt-2">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>基準比</span>
                  <span className="font-medium">{pct}%</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${pct >= 100 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* チャート 2列グリッド */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* レーダーチャート */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">栄養バランス</h3>
          <p className="text-xs text-gray-400 mb-4">1日の食事摂取基準比（%）</p>
          {mounted ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
                <Radar
                  name="摂取率"
                  dataKey="value"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Tooltip formatter={(v: number) => [`${v}%`, '基準値比']} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] bg-gray-100 rounded-xl animate-pulse" />
          )}
        </div>

        {/* エネルギーバーチャート */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">食事別エネルギー</h3>
          <p className="text-xs text-gray-400 mb-4">各食事のカロリー（kcal）</p>
          {mounted ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={energyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fontSize: 13, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={45} />
                <Tooltip
                  formatter={(v: number) => [`${v} kcal`, 'エネルギー']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                />
                <Bar dataKey="エネルギー" radius={[8, 8, 0, 0]}>
                  {energyData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] bg-gray-100 rounded-xl animate-pulse" />
          )}
        </div>
      </div>

      {/* マクロ栄養素スタックバー */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-1">食事別マクロ栄養素</h3>
        <p className="text-xs text-gray-400 mb-4">各食事の三大栄養素・食物繊維（g）</p>
        {mounted ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={macroData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 13, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={40} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                formatter={(v: number, name: string) => [`${v}g`, name]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="タンパク質" stackId="a" fill="#60a5fa" />
              <Bar dataKey="脂質" stackId="a" fill="#fbbf24" />
              <Bar dataKey="炭水化物" stackId="a" fill="#34d399" />
              <Bar dataKey="食物繊維" stackId="a" fill="#a78bfa" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[220px] bg-gray-100 rounded-xl animate-pulse" />
        )}
      </div>

      {/* ビタミン・ミネラルグリッド */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">ビタミン・ミネラル（1日合計）</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'ビタミンA', value: totalNutrition.vitaminA, unit: 'μg', dri: DRI.vitaminA },
            { label: 'ビタミンC', value: totalNutrition.vitaminC, unit: 'mg', dri: DRI.vitaminC },
            { label: 'ビタミンD', value: totalNutrition.vitaminD, unit: 'μg', dri: DRI.vitaminD },
            { label: 'カルシウム', value: totalNutrition.calcium, unit: 'mg', dri: DRI.calcium },
            { label: '鉄', value: totalNutrition.iron, unit: 'mg', dri: DRI.iron },
            { label: '食物繊維', value: totalNutrition.fiber, unit: 'g', dri: DRI.fiber },
          ].map((item) => {
            const pct = Math.min(Math.round((item.value / item.dri) * 100), 100);
            return (
              <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-xs font-medium text-gray-700">{item.label}</span>
                  <span className="text-xs font-semibold text-gray-600">
                    {item.value}
                    <span className="text-gray-400 ml-0.5">{item.unit}</span>
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-right text-xs text-gray-400 mt-1">{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
