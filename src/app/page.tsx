'use client';

import { useState } from 'react';
import { Sparkles, RefreshCw, ChefHat, BarChart2, Save, CalendarDays, Check } from 'lucide-react';
import type { Meal, NutritionInfo } from '@/types/meal';
import MealCard from '@/components/MealCard';
import NutritionChart from '@/components/NutritionChart';
import CalendarView from '@/components/CalendarView';
import { useMealHistory } from '@/hooks/useMealHistory';

interface MealPlan {
  meals: Meal[];
  totalNutrition: NutritionInfo;
  isDemo?: boolean;
}

type ActiveTab = 'plan' | 'calendar';

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Home() {
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('plan');
  const [justSaved, setJustSaved] = useState(false);

  const { history, save, remove, getByDate } = useMealHistory();
  const todayKey = getTodayKey();
  const isSavedToday = !!getByDate(todayKey);

  const generateMeals = async () => {
    setLoading(true);
    setError(null);
    setJustSaved(false);

    try {
      const res = await fetch('/api/generate-meals', { method: 'POST' });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? '献立の生成に失敗しました');
      }

      setMealPlan(data as MealPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!mealPlan) return;
    save({ date: todayKey, meals: mealPlan.meals, totalNutrition: mealPlan.totalNutrition });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 3000);
  };

  const today = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-indigo-50">
      {/* ── ヘッダー ── */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-xl">
              <ChefHat className="text-orange-500" size={22} />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">AI 献立アシスタント</h1>
              <p className="text-xs text-gray-400">栄養バランスの良い1日3食をAIが提案</p>
            </div>
          </div>

          {/* タブ切り替え */}
          <div className="flex bg-gray-100 rounded-xl p-1 gap-1 flex-shrink-0">
            <button
              onClick={() => setActiveTab('plan')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'plan'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Sparkles size={13} />
              <span className="hidden sm:inline">献立生成</span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <CalendarDays size={13} />
              <span className="hidden sm:inline">カレンダー</span>
              {history.length > 0 && (
                <span className="bg-orange-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {history.length > 9 ? '9+' : history.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10">
        {/* ══════════ 献立生成タブ ══════════ */}
        {activeTab === 'plan' && (
          <>
            <div className="text-center mb-10">
              <p className="text-sm text-gray-400 mb-6">{today}</p>
              <button
                onClick={generateMeals}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 px-10 rounded-2xl shadow-lg shadow-orange-200/60 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 text-base"
              >
                {loading ? (
                  <>
                    <RefreshCw size={20} className="animate-spin" />
                    AIが献立を考えています…
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    {mealPlan ? '献立を再生成する' : '今日の献立を生成する'}
                  </>
                )}
              </button>
              {!mealPlan && !loading && (
                <p className="text-xs text-gray-400 mt-3">
                  ボタンを押すとOpenAI GPT-4oが朝食・昼食・夕食を提案します
                </p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6 text-sm">
                ⚠️ {error}
              </div>
            )}

            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                    <div className="h-28 bg-gray-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 bg-gray-200 rounded-full w-3/4" />
                      <div className="h-3 bg-gray-200 rounded-full w-1/2" />
                      <div className="h-3 bg-gray-200 rounded-full w-5/6" />
                      <div className="h-3 bg-gray-200 rounded-full w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {mealPlan && !loading && (
              <>
                {mealPlan.isDemo && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-2xl px-5 py-3.5 mb-6 text-sm flex items-start gap-2">
                    <span className="text-base leading-tight mt-0.5">⚠️</span>
                    <div>
                      <span className="font-semibold">デモモード：</span>
                      OpenAI APIキーが未設定のため、サンプル献立を表示しています。
                      <code className="mx-1 bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">.env.local</code>
                      に <code className="bg-amber-100 px-1.5 py-0.5 rounded text-xs font-mono">OPENAI_API_KEY</code> を設定するとAIが献立を生成します。
                    </div>
                  </div>
                )}

                {/* 献立カード */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                  {mealPlan.meals.map((meal) => (
                    <MealCard key={meal.type} meal={meal} />
                  ))}
                </div>

                {/* 保存ボタン */}
                <div className="flex justify-center mb-12">
                  {justSaved ? (
                    <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-600 font-semibold py-3 px-8 rounded-2xl text-sm">
                      <Check size={17} />
                      カレンダーに保存しました！
                    </div>
                  ) : (
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 bg-white border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 text-gray-700 hover:text-orange-600 font-semibold py-3 px-8 rounded-2xl text-sm transition-colors shadow-sm"
                    >
                      <Save size={16} />
                      {isSavedToday
                        ? '今日の献立を上書き保存する'
                        : 'この献立をカレンダーに保存する'}
                    </button>
                  )}
                </div>

                {/* 栄養ダッシュボード */}
                <section>
                  <div className="flex items-center gap-2.5 mb-6">
                    <div className="p-2 bg-indigo-100 rounded-xl">
                      <BarChart2 className="text-indigo-500" size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-gray-900">栄養管理ダッシュボード</h2>
                      <p className="text-xs text-gray-400">1日3食の合計栄養素</p>
                    </div>
                  </div>
                  <NutritionChart meals={mealPlan.meals} totalNutrition={mealPlan.totalNutrition} />
                </section>
              </>
            )}

            {!mealPlan && !loading && !error && (
              <div className="text-center py-24 text-gray-300">
                <ChefHat size={72} className="mx-auto mb-5 opacity-40" />
                <p className="text-lg font-semibold text-gray-400">献立がまだ生成されていません</p>
                <p className="text-sm text-gray-300 mt-1">上のボタンを押して今日の献立を作りましょう</p>
              </div>
            )}
          </>
        )}

        {/* ══════════ カレンダータブ ══════════ */}
        {activeTab === 'calendar' && (
          <>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="p-2 bg-orange-100 rounded-xl">
                <CalendarDays className="text-orange-500" size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">食事カレンダー</h2>
                <p className="text-xs text-gray-400">保存した献立を日付で振り返る</p>
              </div>
            </div>
            <CalendarView history={history} onDelete={remove} />
          </>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-300">
        栄養素の数値はAI推定値です。正確な栄養管理には専門家にご相談ください。
      </footer>
    </div>
  );
}



