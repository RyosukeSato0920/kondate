import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { Meal, NutritionInfo } from '@/types/meal';

// ────────────────────────────────────────────────
// デモデータ（APIキー未設定時のフォールバック）
// 複数セットからランダムに1セットを選択
// ────────────────────────────────────────────────
const DEMO_MEAL_SETS: Meal[][] = [
  // ── セット1：和食の定番 ──────────────────────
  [
    {
      type: 'breakfast',
      name: '納豆ご飯と味噌汁',
      description: '手軽に作れる定番の和朝食。発酵食品の納豆でタンパク質を補給し、味噌汁で体を温めます。',
      cookingTime: '10分',
      servings: 1,
      ingredients: [
        { name: 'ご飯', amount: '150g（茶碗1杯）' },
        { name: '納豆', amount: '1パック（40g）' },
        { name: 'だし入り味噌', amount: '大さじ1' },
        { name: '豆腐', amount: '50g' },
        { name: 'わかめ（乾燥）', amount: '小さじ1' },
        { name: '長ねぎ', amount: '5cm' },
        { name: '醤油', amount: '小さじ1/2' },
      ],
      steps: [
        '鍋に水200mlを入れて沸かし、豆腐を1cm角に切って加える。',
        '火を弱め、乾燥わかめを加えて30秒煮る。',
        '火を止めてから味噌を溶き入れ、小口切りにした長ねぎを散らす。',
        '納豆はパック付属のたれと醤油を加えて50回ほどかき混ぜる。',
        '温かいご飯に納豆をのせて完成。',
      ],
      nutrition: { energy: 350, protein: 16.5, fat: 7.2, carbohydrates: 52.0, fiber: 4.1, vitaminA: 12, vitaminC: 1, vitaminD: 0.0, calcium: 78, iron: 2.3, sodium: 620 },
    },
    {
      type: 'lunch',
      name: '親子丼',
      description: '鶏もも肉と卵でボリューム満点。甘辛いだしが染みた具をふわふわ卵でとじた人気の丼です。',
      cookingTime: '20分',
      servings: 1,
      ingredients: [
        { name: 'ご飯', amount: '200g' },
        { name: '鶏もも肉', amount: '100g' },
        { name: '卵', amount: '2個' },
        { name: '玉ねぎ', amount: '1/4個' },
        { name: 'だし汁', amount: '100ml' },
        { name: '醤油', amount: '大さじ1' },
        { name: 'みりん', amount: '大さじ1' },
        { name: '砂糖', amount: '小さじ1' },
        { name: '三つ葉', amount: '少々' },
      ],
      steps: [
        '鶏もも肉は一口大に切り、玉ねぎは薄切りにする。',
        '小さめのフライパンにだし汁・醤油・みりん・砂糖を合わせて中火にかける。',
        '沸騰したら玉ねぎを加えて2分、鶏肉を加えてさらに4分煮る。',
        '溶き卵を2回に分けて回し入れ、半熟になったら火を止める。',
        'ご飯の上にのせ、三つ葉を飾って完成。',
      ],
      nutrition: { energy: 580, protein: 31.2, fat: 14.8, carbohydrates: 74.5, fiber: 1.8, vitaminA: 105, vitaminC: 4, vitaminD: 1.5, calcium: 62, iron: 1.8, sodium: 890 },
    },
    {
      type: 'dinner',
      name: 'さばの味噌煮',
      description: 'こってりした味噌だれがさばに絡む定番の和食。DHA・EPAが豊富で栄養価も高い一品です。',
      cookingTime: '30分',
      servings: 1,
      ingredients: [
        { name: 'さば（切り身）', amount: '2切れ（200g）' },
        { name: '生姜', amount: '1かけ' },
        { name: '水', amount: '120ml' },
        { name: '酒', amount: '大さじ2' },
        { name: '砂糖', amount: '大さじ1.5' },
        { name: 'みりん', amount: '大さじ1' },
        { name: '味噌', amount: '大さじ2' },
        { name: '長ねぎ（付け合わせ）', amount: '5cm' },
      ],
      steps: [
        'さばは皮目に十字の切り込みを入れ、熱湯に10秒くぐらせて臭みを取る（霜降り）。',
        '生姜は薄切りにする。フライパンに水・酒・砂糖・みりんを入れて中火にかける。',
        '沸いたら生姜とさばを皮目を上にして並べ、蓋をして7分煮る。',
        '味噌を煮汁で溶いてから加え、スプーンで煮汁をかけながらさらに5分煮る。',
        '半量になったら火を止め、器に盛って白髪ねぎをのせて完成。',
      ],
      nutrition: { energy: 420, protein: 34.0, fat: 20.5, carbohydrates: 18.2, fiber: 1.2, vitaminA: 38, vitaminC: 2, vitaminD: 11.0, calcium: 28, iron: 1.5, sodium: 980 },
    },
  ],

  // ── セット2：洋食ミックス ────────────────────
  [
    {
      type: 'breakfast',
      name: 'フレンチトーストとフルーツ',
      description: '卵液をたっぷり染み込ませたふわふわのフレンチトースト。旬のフルーツを添えてビタミン補給。',
      cookingTime: '15分',
      servings: 1,
      ingredients: [
        { name: '食パン（4枚切）', amount: '1枚' },
        { name: '卵', amount: '1個' },
        { name: '牛乳', amount: '60ml' },
        { name: '砂糖', amount: '小さじ2' },
        { name: 'バター', amount: '10g' },
        { name: 'メープルシロップ', amount: '大さじ1' },
        { name: 'バナナ', amount: '1/2本' },
        { name: 'いちご', amount: '3粒' },
      ],
      steps: [
        'ボウルに卵・牛乳・砂糖を混ぜ合わせ、食パンを両面に5分ずつ浸す。',
        'フライパンにバターを溶かし、中火よりやや弱い火で食パンを3分焼く。',
        'きつね色になったら裏返し、さらに2分焼いて中まで火を通す。',
        '皿に盛り、スライスしたバナナといちごを添え、メープルシロップをかけて完成。',
      ],
      nutrition: { energy: 390, protein: 12.0, fat: 13.5, carbohydrates: 56.0, fiber: 2.2, vitaminA: 95, vitaminC: 18, vitaminD: 1.2, calcium: 110, iron: 1.2, sodium: 340 },
    },
    {
      type: 'lunch',
      name: 'ナポリタンスパゲティ',
      description: 'ケチャップベースの懐かしい味わいのナポリタン。ウインナーと野菜がたっぷり入った満足感のある昼食です。',
      cookingTime: '20分',
      servings: 1,
      ingredients: [
        { name: 'スパゲティ（1.6mm）', amount: '100g' },
        { name: 'ウインナー', amount: '3本' },
        { name: 'ピーマン', amount: '1個' },
        { name: '玉ねぎ', amount: '1/4個' },
        { name: 'マッシュルーム缶', amount: '40g' },
        { name: 'ケチャップ', amount: '大さじ3' },
        { name: 'ウスターソース', amount: '小さじ1' },
        { name: 'バター', amount: '10g' },
        { name: '塩・こしょう', amount: '各少々' },
      ],
      steps: [
        'スパゲティを袋の表示通りに塩茹でし、ザルに上げてバターをまぶす。',
        'ウインナーは斜め切り、玉ねぎとピーマンは細切りにする。',
        'フライパンに油を熱し、玉ねぎを炒め、ウインナー・ピーマン・マッシュルームを加えてさらに炒める。',
        'ケチャップとウスターソースを加えて全体に絡め、茹でたスパゲティを加えて炒め合わせる。',
        '塩・こしょうで味を調えて完成。',
      ],
      nutrition: { energy: 610, protein: 22.0, fat: 18.5, carbohydrates: 88.0, fiber: 4.5, vitaminA: 42, vitaminC: 22, vitaminD: 0.3, calcium: 40, iron: 2.5, sodium: 1050 },
    },
    {
      type: 'dinner',
      name: '鶏もも肉のトマト煮込み',
      description: 'トマトの旨みと鶏肉のコクが合わさった洋風煮込み。野菜も一緒に摂れる栄養バランスの良いメインです。',
      cookingTime: '40分',
      servings: 1,
      ingredients: [
        { name: '鶏もも肉', amount: '200g' },
        { name: 'カットトマト缶', amount: '1/2缶（200g）' },
        { name: '玉ねぎ', amount: '1/2個' },
        { name: 'にんにく', amount: '1かけ' },
        { name: 'ズッキーニ', amount: '1/2本' },
        { name: '白ワイン', amount: '大さじ2' },
        { name: 'オリーブオイル', amount: '大さじ1' },
        { name: 'バジル（乾燥）', amount: '小さじ1/2' },
        { name: '塩・こしょう', amount: '各少々' },
      ],
      steps: [
        '鶏もも肉は一口大に切り、塩・こしょうをふる。玉ねぎは薄切り、ズッキーニは1cm厚の輪切りにする。',
        'フライパンにオリーブオイルとつぶしたにんにくを入れて弱火で香りを出す。',
        '鶏肉を皮目から入れ、中火で両面をこんがり焼く。',
        '玉ねぎを加えてしんなりするまで炒め、白ワインを加えてアルコールを飛ばす。',
        'トマト缶・ズッキーニ・バジルを加え、蓋をして弱火で20分煮込み、塩・こしょうで味を調えて完成。',
      ],
      nutrition: { energy: 460, protein: 35.0, fat: 22.0, carbohydrates: 22.5, fiber: 4.8, vitaminA: 78, vitaminC: 28, vitaminD: 0.5, calcium: 55, iron: 2.0, sodium: 680 },
    },
  ],

  // ── セット3：和食バラエティ ──────────────────
  [
    {
      type: 'breakfast',
      name: 'おにぎりと豚汁',
      description: '具だくさんの豚汁で体を芯から温める朝食。梅とおかかのおにぎりで塩分もほどよく補給できます。',
      cookingTime: '15分',
      servings: 1,
      ingredients: [
        { name: 'ご飯', amount: '180g' },
        { name: '梅干し', amount: '1個' },
        { name: '焼きのり', amount: '適量' },
        { name: '豚バラ薄切り肉', amount: '30g' },
        { name: 'ごぼう', amount: '1/4本' },
        { name: 'にんじん', amount: '1/4本' },
        { name: 'こんにゃく', amount: '50g' },
        { name: '味噌', amount: '大さじ1' },
        { name: 'だし汁', amount: '200ml' },
        { name: 'ごま油', amount: '小さじ1' },
      ],
      steps: [
        'ごぼうはささがき、にんじんはいちょう切り、こんにゃくは手でちぎる。豚肉は2cm幅に切る。',
        '鍋にごま油を熱し、豚肉、ごぼう、にんじん、こんにゃくを炒める。',
        'だし汁を加えて沸騰したらアクを取り、蓋をして中火で8分煮る。',
        '火を止めて味噌を溶き入れる。',
        'ご飯で梅干しを包み、のりを巻いておにぎりを作って完成。',
      ],
      nutrition: { energy: 400, protein: 14.0, fat: 9.5, carbohydrates: 64.0, fiber: 5.2, vitaminA: 210, vitaminC: 3, vitaminD: 0.1, calcium: 42, iron: 1.6, sodium: 780 },
    },
    {
      type: 'lunch',
      name: 'ざるそば',
      description: '夏にぴったりのあっさり昼食。そばの香りとコシのある食感を楽しめます。天ぷらを添えてもOK。',
      cookingTime: '15分',
      servings: 1,
      ingredients: [
        { name: 'そば（乾麺）', amount: '100g' },
        { name: 'めんつゆ（3倍濃縮）', amount: '大さじ3' },
        { name: '水', amount: '180ml' },
        { name: '長ねぎ', amount: '5cm分' },
        { name: 'わさび', amount: '小さじ1/2' },
        { name: 'かつお節', amount: '1袋' },
        { name: '大根おろし', amount: '30g' },
      ],
      steps: [
        '鍋にたっぷりの湯を沸かし、そばを袋の表示通り（目安2〜3分）に茹でる。',
        'ザルにあけて流水でよくもみ洗いし、氷水で締めて水気をしっかり切る。',
        'めんつゆを水で希釈してつゆを作る。',
        'そばを皿に盛り、つゆ・薬味（ねぎ・わさび・大根おろし・かつお節）を添えて完成。',
      ],
      nutrition: { energy: 360, protein: 14.5, fat: 1.8, carbohydrates: 72.0, fiber: 3.2, vitaminA: 0, vitaminC: 2, vitaminD: 0.0, calcium: 25, iron: 2.1, sodium: 920 },
    },
    {
      type: 'dinner',
      name: '肉じゃが',
      description: '牛肉とじゃがいもを甘辛く煮た日本のソウルフード。ほっこりやさしい味わいで、ご飯との相性も抜群です。',
      cookingTime: '35分',
      servings: 2,
      ingredients: [
        { name: '牛こま切れ肉', amount: '150g' },
        { name: 'じゃがいも', amount: '3個（300g）' },
        { name: '玉ねぎ', amount: '1個' },
        { name: 'にんじん', amount: '1/2本' },
        { name: 'しらたき', amount: '100g' },
        { name: 'だし汁', amount: '200ml' },
        { name: '醤油', amount: '大さじ2.5' },
        { name: 'みりん', amount: '大さじ2' },
        { name: '砂糖', amount: '大さじ1.5' },
        { name: 'サラダ油', amount: '大さじ1' },
      ],
      steps: [
        'じゃがいもは大きめの乱切り、玉ねぎはくし切り、にんじんは乱切りにする。しらたきはざく切りにして下茹でする。',
        '鍋に油を熱し、牛肉を炒めて色が変わったら玉ねぎを加えてさらに炒める。',
        'じゃがいも・にんじん・しらたきを加えてさっと炒め、だし汁を加えて沸騰させる。',
        'アクを取り、醤油・みりん・砂糖を加えて落し蓋をし、弱中火で15〜20分煮る。',
        'じゃがいもが柔らかくなり、煮汁が少なくなったら火を止めて完成。',
      ],
      nutrition: { energy: 480, protein: 22.0, fat: 13.5, carbohydrates: 62.0, fiber: 5.0, vitaminA: 310, vitaminC: 35, vitaminD: 0.1, calcium: 38, iron: 2.8, sodium: 1100 },
    },
  ],

  // ── セット4：アジアン＆中華 ──────────────────
  [
    {
      type: 'breakfast',
      name: 'バナナとヨーグルトのパルフェ',
      description: 'グラノーラとヨーグルト、フルーツを重ねた栄養たっぷりの朝食。準備もほぼゼロで忙しい朝に最適です。',
      cookingTime: '5分',
      servings: 1,
      ingredients: [
        { name: 'ギリシャヨーグルト', amount: '120g' },
        { name: 'グラノーラ', amount: '30g' },
        { name: 'バナナ', amount: '1本' },
        { name: 'ブルーベリー', amount: '30g' },
        { name: 'はちみつ', amount: '小さじ2' },
        { name: 'くるみ', amount: '10g' },
      ],
      steps: [
        'グラスまたはボウルにグラノーラを敷き詰める。',
        'ヨーグルトを上に乗せ、スライスしたバナナとブルーベリーを並べる。',
        'はちみつをたらし、砕いたくるみを散らして完成。',
      ],
      nutrition: { energy: 340, protein: 12.5, fat: 9.0, carbohydrates: 52.0, fiber: 3.8, vitaminA: 15, vitaminC: 10, vitaminD: 0.0, calcium: 145, iron: 1.0, sodium: 60 },
    },
    {
      type: 'lunch',
      name: '中華風焼きそば',
      description: '野菜たっぷりのオイスターソース風味の焼きそば。手軽に作れて腹持ちも良い人気の昼食メニューです。',
      cookingTime: '15分',
      servings: 1,
      ingredients: [
        { name: '中華麺（蒸し麺）', amount: '1玉' },
        { name: '豚バラ薄切り肉', amount: '60g' },
        { name: 'キャベツ', amount: '2枚（80g）' },
        { name: 'もやし', amount: '50g' },
        { name: '長ねぎ', amount: '1/4本' },
        { name: 'にんじん', amount: '1/4本' },
        { name: 'オイスターソース', amount: '大さじ1' },
        { name: '醤油', amount: '小さじ1' },
        { name: 'ごま油', amount: '小さじ1' },
        { name: '紅しょうが', amount: '適量' },
      ],
      steps: [
        '豚肉は3cm幅、キャベツはざく切り、にんじんは千切り、長ねぎは斜め切りにする。',
        'フライパンに油を熱し、豚肉を炒める。色が変わったら野菜を加えて強火で炒める。',
        '野菜がしんなりしたら端に寄せ、麺を加えて少量の水を振り、ほぐしながら炒める。',
        'オイスターソースと醤油を回しかけ、全体を混ぜ炒め、ごま油を仕上げに回す。',
        '皿に盛り、紅しょうがを添えて完成。',
      ],
      nutrition: { energy: 560, protein: 22.5, fat: 17.0, carbohydrates: 78.0, fiber: 4.2, vitaminA: 175, vitaminC: 25, vitaminD: 0.2, calcium: 55, iron: 1.9, sodium: 1080 },
    },
    {
      type: 'dinner',
      name: '麻婆豆腐',
      description: '豆腐と豚ひき肉を使った本格中華。花椒の香りとコクのある豆板醤ソースがクセになる一品です。',
      cookingTime: '25分',
      servings: 2,
      ingredients: [
        { name: '絹豆腐', amount: '1丁（300g）' },
        { name: '豚ひき肉', amount: '100g' },
        { name: 'にんにく', amount: '1かけ' },
        { name: '生姜', amount: '1かけ' },
        { name: '長ねぎ', amount: '1/2本' },
        { name: '豆板醤', amount: '小さじ1' },
        { name: '甜麺醤', amount: '大さじ1' },
        { name: '醤油', amount: '大さじ1' },
        { name: '鶏がらスープ', amount: '150ml' },
        { name: '水溶き片栗粉', amount: '適量' },
        { name: 'ごま油', amount: '小さじ1' },
        { name: '花椒（あれば）', amount: '少々' },
      ],
      steps: [
        '豆腐は2cm角に切り、熱湯で2分下茹でしてザルに上げる。',
        'フライパンにごま油を熱し、みじん切りにしたにんにく・生姜を弱火で炒める。',
        '香りが出たら豆板醤を加えて炒め、ひき肉を加えてポロポロになるまで炒める。',
        '甜麺醤・醤油を加えて炒め、鶏がらスープを注いで沸騰させる。',
        '豆腐を加えて3分煮て、水溶き片栗粉でとろみをつけ、小口切りの長ねぎを散らして完成。',
      ],
      nutrition: { energy: 390, protein: 28.0, fat: 20.5, carbohydrates: 16.0, fiber: 1.8, vitaminA: 20, vitaminC: 3, vitaminD: 0.0, calcium: 145, iron: 2.5, sodium: 1150 },
    },
  ],

  // ── セット5：シンプル健康食 ──────────────────
  [
    {
      type: 'breakfast',
      name: 'トーストとスクランブルエッグ',
      description: 'カリカリのトーストにやさしい食感のスクランブルエッグを合わせた洋朝食の定番。手早く作れます。',
      cookingTime: '10分',
      servings: 1,
      ingredients: [
        { name: '食パン（6枚切）', amount: '2枚' },
        { name: '卵', amount: '2個' },
        { name: '牛乳', amount: '大さじ2' },
        { name: 'バター', amount: '10g' },
        { name: '塩・こしょう', amount: '各少々' },
        { name: 'ミニトマト', amount: '3個' },
        { name: 'パセリ（乾燥）', amount: '少々' },
      ],
      steps: [
        '食パンをトースターで3〜4分焼いてカリカリにする。',
        'ボウルに卵・牛乳・塩・こしょうを入れてよく混ぜる。',
        'フライパンにバターを溶かし、中火で卵液を注ぐ。',
        'ゴムベラで大きく混ぜながら半熟手前でパンに盛り付ける（余熱で仕上げる）。',
        'ミニトマトを半分に切って添え、パセリを振って完成。',
      ],
      nutrition: { energy: 420, protein: 18.5, fat: 17.0, carbohydrates: 50.0, fiber: 2.0, vitaminA: 180, vitaminC: 8, vitaminD: 1.8, calcium: 105, iron: 2.0, sodium: 580 },
    },
    {
      type: 'lunch',
      name: '鶏むね肉のサラダうどん',
      description: 'ヘルシーな鶏むね肉をのせた冷たいうどん。ごまだれをかけてさっぱり食べられる低カロリーランチです。',
      cookingTime: '20分',
      servings: 1,
      ingredients: [
        { name: '冷凍うどん', amount: '1玉' },
        { name: '鶏むね肉', amount: '100g' },
        { name: 'きゅうり', amount: '1/2本' },
        { name: 'トマト', amount: '1/2個' },
        { name: 'サニーレタス', amount: '2枚' },
        { name: '白ごまだれ', amount: '大さじ2' },
        { name: '醤油', amount: '小さじ1' },
        { name: '酢', amount: '小さじ1' },
      ],
      steps: [
        '鶏むね肉を耐熱容器に入れ、酒・塩少々をふりラップをして600Wレンジで3分加熱し、そのまま5分蒸らす。',
        '粗熱が取れたら手でほぐす。',
        'うどんを袋の表示通りに茹でて冷水で締め、水気を切る。',
        'きゅうりは千切り、トマトはくし切りにする。',
        'うどんを皿に盛り、野菜と鶏肉をのせ、白ごまだれ・醤油・酢を合わせたソースをかけて完成。',
      ],
      nutrition: { energy: 450, protein: 30.0, fat: 8.5, carbohydrates: 62.0, fiber: 3.0, vitaminA: 55, vitaminC: 18, vitaminD: 0.1, calcium: 45, iron: 1.2, sodium: 820 },
    },
    {
      type: 'dinner',
      name: '豚の生姜焼き',
      description: '甘辛い生姜ダレが食欲をそそる定番おかず。キャベツの千切りと一緒に食べるとバランス抜群です。',
      cookingTime: '20分',
      servings: 1,
      ingredients: [
        { name: '豚ロース薄切り肉', amount: '150g' },
        { name: '生姜', amount: '1.5かけ' },
        { name: '醤油', amount: '大さじ1.5' },
        { name: 'みりん', amount: '大さじ1.5' },
        { name: '酒', amount: '大さじ1' },
        { name: 'キャベツ', amount: '150g' },
        { name: 'サラダ油', amount: '大さじ1/2' },
        { name: 'ご飯', amount: '150g' },
      ],
      steps: [
        'キャベツは千切りにして冷水に5分さらし、水気を切る。',
        '生姜はすりおろし、醤油・みりん・酒と合わせてたれを作る。',
        '豚肉をたれに10分漬け込む。',
        'フライパンに油を熱し、中火で豚肉を並べて焼く。焼き色がついたら裏返し、残りのたれを加えて絡める。',
        '皿にキャベツを盛り、その上に豚肉をのせ、ご飯と共に提供して完成。',
      ],
      nutrition: { energy: 590, protein: 33.0, fat: 22.0, carbohydrates: 64.0, fiber: 2.5, vitaminA: 30, vitaminC: 30, vitaminD: 0.3, calcium: 42, iron: 1.8, sodium: 950 },
    },
  ],
];

function calcTotal(meals: Meal[]): NutritionInfo {
  const zero: NutritionInfo = { energy: 0, protein: 0, fat: 0, carbohydrates: 0, fiber: 0, vitaminA: 0, vitaminC: 0, vitaminD: 0, calcium: 0, iron: 0, sodium: 0 };
  return meals.reduce((acc, meal) => ({
    energy: acc.energy + meal.nutrition.energy,
    protein: +(acc.protein + meal.nutrition.protein).toFixed(1),
    fat: +(acc.fat + meal.nutrition.fat).toFixed(1),
    carbohydrates: +(acc.carbohydrates + meal.nutrition.carbohydrates).toFixed(1),
    fiber: +(acc.fiber + meal.nutrition.fiber).toFixed(1),
    vitaminA: acc.vitaminA + meal.nutrition.vitaminA,
    vitaminC: acc.vitaminC + meal.nutrition.vitaminC,
    vitaminD: +(acc.vitaminD + meal.nutrition.vitaminD).toFixed(1),
    calcium: acc.calcium + meal.nutrition.calcium,
    iron: +(acc.iron + meal.nutrition.iron).toFixed(1),
    sodium: acc.sodium + meal.nutrition.sodium,
  }), zero);
}

// ────────────────────────────────────────────────

export async function POST() {
  // APIキー未設定時はデモデータをランダムに返す
  if (!process.env.OPENAI_API_KEY) {
    const meals = DEMO_MEAL_SETS[Math.floor(Math.random() * DEMO_MEAL_SETS.length)];
    return NextResponse.json({
      meals,
      totalNutrition: calcTotal(meals),
      isDemo: true,
    });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const today = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const prompt = `あなたは栄養士とシェフを兼ねた日本食の専門家です。
今日（${today}）の1日3食分の献立を提案してください。

条件：
- 朝食：軽めで準備が簡単なもの（調理時間15分以内）
- 昼食：簡単に作れるもの（調理時間20分以内）
- 夕食：多少手がかかっても良い、栄養バランスの良いもの（和食・洋食・中華など幅広く）
- 3食全体で栄養バランスが取れていること
- 季節感があると良い

以下のJSON形式のみで返答してください（前後に余分なテキストは不要）：
{
  "meals": [
    {
      "type": "breakfast",
      "name": "料理名（日本語）",
      "description": "料理の簡単な説明（1〜2文）",
      "cookingTime": "調理時間（例：15分）",
      "servings": 1,
      "ingredients": [
        {"name": "食材名", "amount": "分量（例：2個、大さじ1など）"}
      ],
      "steps": [
        "手順1の詳しい説明",
        "手順2の詳しい説明"
      ],
      "nutrition": {
        "energy": 数値(kcal整数),
        "protein": 数値(g小数点1桁),
        "fat": 数値(g小数点1桁),
        "carbohydrates": 数値(g小数点1桁),
        "fiber": 数値(g小数点1桁),
        "vitaminA": 数値(μg RAE整数),
        "vitaminC": 数値(mg整数),
        "vitaminD": 数値(μg小数点1桁),
        "calcium": 数値(mg整数),
        "iron": 数値(mg小数点1桁),
        "sodium": 数値(mg整数)
      }
    },
    {
      "type": "lunch",
      "name": "...",
      ...同様の形式...
    },
    {
      "type": "dinner",
      "name": "...",
      ...同様の形式...
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: '栄養バランスを考慮した日本食の献立を提案するアシスタントです。必ずJSON形式のみで返答してください。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.85,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('AIからの応答が空です');
    }

    const mealPlan = JSON.parse(content);

    if (!Array.isArray(mealPlan.meals) || mealPlan.meals.length !== 3) {
      throw new Error('献立データの形式が正しくありません');
    }

    const zero = { energy: 0, protein: 0, fat: 0, carbohydrates: 0, fiber: 0, vitaminA: 0, vitaminC: 0, vitaminD: 0, calcium: 0, iron: 0, sodium: 0 };
    const totalNutrition = mealPlan.meals.reduce(
      (acc: typeof zero, meal: { nutrition: typeof zero }) => ({
        energy: acc.energy + (meal.nutrition.energy ?? 0),
        protein: +(acc.protein + (meal.nutrition.protein ?? 0)).toFixed(1),
        fat: +(acc.fat + (meal.nutrition.fat ?? 0)).toFixed(1),
        carbohydrates: +(acc.carbohydrates + (meal.nutrition.carbohydrates ?? 0)).toFixed(1),
        fiber: +(acc.fiber + (meal.nutrition.fiber ?? 0)).toFixed(1),
        vitaminA: acc.vitaminA + (meal.nutrition.vitaminA ?? 0),
        vitaminC: acc.vitaminC + (meal.nutrition.vitaminC ?? 0),
        vitaminD: +(acc.vitaminD + (meal.nutrition.vitaminD ?? 0)).toFixed(1),
        calcium: acc.calcium + (meal.nutrition.calcium ?? 0),
        iron: +(acc.iron + (meal.nutrition.iron ?? 0)).toFixed(1),
        sodium: acc.sodium + (meal.nutrition.sodium ?? 0),
      }),
      zero
    );

    return NextResponse.json({ meals: mealPlan.meals, totalNutrition });
  } catch (error) {
    console.error('Error generating meals:', error);
    return NextResponse.json(
      { error: '献立の生成に失敗しました。しばらく待ってから再試行してください。' },
      { status: 500 }
    );
  }
}
