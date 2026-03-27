'use client';

import { useState } from 'react';
import { Clock, Users, BookOpen, ShoppingBag, ChefHat, ExternalLink } from 'lucide-react';
import type { Meal } from '@/types/meal';

interface MealCardProps {
  meal: Meal;
}

const mealTypeConfig = {
  breakfast: {
    label: '朝食',
    headerBg: 'bg-gradient-to-r from-orange-400 to-amber-400',
    badgeBg: 'bg-white/20',
  },
  lunch: {
    label: '昼食',
    headerBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    badgeBg: 'bg-white/20',
  },
  dinner: {
    label: '夕食',
    headerBg: 'bg-gradient-to-r from-indigo-500 to-blue-600',
    badgeBg: 'bg-white/20',
  },
};

type TabType = 'overview' | 'ingredients' | 'recipe';

export default function MealCard({ meal }: MealCardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const config = mealTypeConfig[meal.type];

  const cookpadUrl = `https://cookpad.com/search/${encodeURIComponent(meal.name)}`;
  const sirogohanUrl = `https://www.sirogohan.com/?s=${encodeURIComponent(meal.name)}`;

  const tabs: { key: TabType; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: '概要', icon: BookOpen },
    { key: 'ingredients', label: '材料', icon: ShoppingBag },
    { key: 'recipe', label: 'レシピ', icon: ChefHat },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 flex flex-col">
      {/* ── ヘッダー ── */}
      <div className={`${config.headerBg} p-5 text-white`}>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-bold ${config.badgeBg} px-3 py-1 rounded-full`}>
            {config.label}
          </span>
          <div className="flex gap-2">
            <a
              href={cookpadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs bg-white/20 hover:bg-white/35 px-2.5 py-1 rounded-full transition-colors"
            >
              <ExternalLink size={11} />
              クックパッド
            </a>
            <a
              href={sirogohanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs bg-white/20 hover:bg-white/35 px-2.5 py-1 rounded-full transition-colors"
            >
              <ExternalLink size={11} />
              白ご飯.com
            </a>
          </div>
        </div>
        <h3 className="text-xl font-bold leading-tight">{meal.name}</h3>
        <div className="flex gap-4 mt-2 text-sm text-white/80">
          <span className="flex items-center gap-1">
            <Clock size={13} />
            {meal.cookingTime}
          </span>
          <span className="flex items-center gap-1">
            <Users size={13} />
            {meal.servings}人前
          </span>
        </div>
      </div>

      {/* ── タブナビ ── */}
      <div className="flex border-b border-gray-100">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors ${
              activeTab === key
                ? 'text-gray-900 border-b-2 border-gray-800'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* ── タブコンテンツ ── */}
      <div className="p-5 flex-1">
        {activeTab === 'overview' && (
          <div>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">{meal.description}</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'エネルギー', value: `${meal.nutrition.energy}`, unit: 'kcal' },
                { label: 'タンパク質', value: `${meal.nutrition.protein}`, unit: 'g' },
                { label: '脂質', value: `${meal.nutrition.fat}`, unit: 'g' },
                { label: '炭水化物', value: `${meal.nutrition.carbohydrates}`, unit: 'g' },
              ].map((item) => (
                <div key={item.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-xl font-bold text-gray-800">
                    {item.value}
                    <span className="text-sm font-normal text-gray-400 ml-0.5">{item.unit}</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ingredients' && (
          <div>
            <p className="text-xs text-gray-400 mb-3">{meal.servings}人前の材料</p>
            <ul className="space-y-0">
              {meal.ingredients.map((ing, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0"
                >
                  <span className="text-sm text-gray-700">{ing.name}</span>
                  <span className="text-sm font-medium text-gray-400 ml-4 flex-shrink-0">{ing.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'recipe' && (
          <div>
            <ol className="space-y-3">
              {meal.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-gray-800 text-white rounded-full text-xs flex items-center justify-center font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-600 leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
