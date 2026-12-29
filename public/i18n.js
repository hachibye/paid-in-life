// All wording. An item is [name, the short word used in the closing line].

export const LANGS = { "zh-Hant": "繁中", ja: "日本語", en: "English", ko: "한국어" };

// value, unit, times, per
export const PRESETS = {
  life: [["sleep", 7.5, "hour", 1, "day"], ["work", 8, "hour", 1, "workday"], ["commute", 90, "min", 1, "workday"], ["shorts", 65, "min", 1, "day"],
    ["scroll", 40, "min", 1, "day"], ["dinner", 15, "min", 1, "day"], ["lost", 10, "min", 1, "day"]],
  worker: [["meeting", 60, "min", 3, "week"], ["overtime", 90, "min", 2, "week"], ["commute", 90, "min", 1, "workday"], ["reply", 5, "min", 6, "workday"],
    ["boss", 25, "min", 1, "workday"], ["busy", 20, "min", 1, "workday"]],
  love: [["waiting", 30, "min", 1, "day"], ["reread", 10, "min", 1, "day"], ["missing", 20, "min", 1, "day"], ["date", 2, "hour", 1, "month"]],
  joy: [["dog", 20, "min", 1, "day"], ["series", 2, "hour", 3, "week"], ["travel", 16, "hour", 5, "year"], ["daze", 15, "min", 1, "day"], ["together", 4, "hour", 2, "week"]],
};

export const EXTRAS = {
  life: [["chores", 40, "min", 1, "day"], ["parking", 15, "min", 3, "week"], ["hesitate", 20, "min", 1, "day"], ["queue", 20, "min", 3, "week"], ["pet", 30, "min", 1, "day"], ["together", 4, "hour", 2, "week"]],
  worker: [["repeat", 45, "min", 1, "workday"], ["lunch", 10, "min", 1, "workday"], ["file", 10, "min", 1, "workday"], ["parking", 15, "min", 3, "week"], ["sunday", 60, "min", 1, "week"]],
  love: [["chat", 40, "min", 1, "day"], ["profile", 10, "min", 1, "day"], ["draft", 5, "min", 2, "day"], ["outfit", 40, "min", 1, "month"], ["argue", 60, "min", 1, "month"]],
  joy: [["pet", 30, "min", 1, "day"], ["read", 30, "min", 1, "day"], ["music", 30, "min", 1, "day"], ["walk", 30, "min", 3, "week"], ["cook", 60, "min", 1, "week"], ["chat", 40, "min", 1, "day"]],
};

const zh = {
  title: "人生時間收據｜Time Receipt",
  question: "如果時間是一種貨幣，你今年都花在哪裡？",
  intro: "填幾個大概的數字，印一張收據給自己。",
  private: "你填的內容只留在這個瀏覽器分頁，不會上傳。",
  modes: { life: "人生", worker: "打工人", love: "戀愛", joy: "快樂" },
  modeLabel: "哪一種收據", styleLabel: "收據樣式", formatLabel: "圖片尺寸", languageLabel: "語言", itemsLabel: "消費明細", periodLabel: "統計期間", detailsLabel: "最後修飾",
  formats: { post: "貼文 4:5", story: "限動 9:16" },
  styles: { konbini: "便利商店", typewriter: "打字機", cinema: "電影票", boarding: "登機證", annual: "年度結算", luxe: "精品帳單", pharmacy: "藥袋", album: "唱片", library: "借書卡" },
  periods: { this: "今年", last: "去年", sofar: "今年到今天", custom: "自訂" },
  from: "開始", to: "結束", badPeriod: "結束日期要在開始日期之後。", workdayNote: "工作日以週一到週五計算，不扣國定假日。",
  name: "項目名稱", value: "每次多久", unit: "單位", times: "次數", timesUnit: "次", remove: "刪除", move: "拖曳或按上下鍵調整順序", add: "自己寫一筆", suggestions: "加一筆", newItem: "未命名的時間", full: "收據最多 10 筆，先刪掉一筆再加。",
  units: { min: "分鐘", hour: "小時" },
  pers: { day: "每天", workday: "每個工作日", weekend: "每個假日", week: "每週", month: "每月", year: "每年", once: "整段期間" },
  customer: "顧客姓名（可不填）", closing: "最後一句話", closingHint: "留白就用自動產生的句子。", signature: "印上小小的署名", reset: "全部重來",
  over: "可以同時做兩件事，但一天還是只有 24 小時。收據照印。", wrong: "「{x}」一天就要 {n} 小時，是不是填錯了？",
  share: "分享圖片", download: "下載圖片", copy: "複製圖片", copied: "已複製圖片", saved: "圖片已下載", failed: "沒有成功，請改用下載。", hold: "長按圖片就能儲存或分享。", close: "關閉",
  preview: "收據預覽",
  receipt: {
    titles: { life: "LIFE RECEIPT", worker: "WORK RECEIPT", love: "LOVE RECEIPT", joy: "JOY RECEIPT" },
    subtitles: { life: "{p}人生消費明細", worker: "{p}打工消費明細", love: "{p}感情消費明細", joy: "{p}快樂消費明細" },
    year: "{y} 年度", hours: "小時", days: "天", min: "分", hr: "時", total: "合計", customer: "顧客", you: "你", issued: "開立日期", payment: "付款方式", life: "生命", change: "找零", none: "無",
    equalDays: "相當於 {n} 天", equalWork: "相當於 {n} 個八小時工作日", equalShare: "佔這段時間的 {n}", equalLife: "照這樣過 {l} 年，會花掉 {n} 年",
    refund: "時間一經售出，概不退換",
    overdrawn: "時間超支：一天花了 {n} 小時",
    roast: { life: "人生不提供分期付款。", worker: "第 25 個小時，公司不會付你薪水。", love: "多出來的時間，是你從自己身上借給對方的。", joy: "快樂可以超支，這筆不催收。" }, auditor: "查核意見", stamp: "已用生命付清", item: "項目", share: "占比", feature: "正片", from: "出發", to: "抵達", cls: "艙等", clsName: "單程艙", seat: "座位", baggage: "隨身行李",
    rx: "內服藥", dose: "{p} {t} 次，每次 {v} {u}", totalDose: "總劑量", effect: "副作用：回過神來，時間已經不見了。", tracks: "曲目", running: "總長度", card: "時間借閱卡", due: "歸還日期", never: "無法歸還",
  },
  closers: { life: "{p}最昂貴的消費，是{x}。", worker: "{p}最昂貴的消費，是{x}。", love: "{p}最昂貴的消費，是{x}。", joy: "{p}最值得的消費，是{x}。" },
  spans: { year: "本年度", other: "這段時間" },
  special: { sleep: "花最多的是睡眠，卻還是覺得不夠。", meeting: "這些會議，其實一封信就夠了。", date: "真正見面的時間，比等待還多。這很難得。" },
  empty: "什麼都沒花，也是一種富有。",
  items: {
    sleep: ["睡眠", "睡眠"], work: ["工作", "工作"], commute: ["通勤", "通勤"], shorts: ["短影音", "短影音"], scroll: ["無目的刷新社群", "刷新社群"], dinner: ["思考晚餐吃什麼", "想晚餐吃什麼"], lost: ["找東西", "找東西"],
    meeting: ["一封信就能解決的會議", "開會"], overtime: ["加班", "加班"], reply: ["回覆「收到」", "回覆「收到」"], boss: ["等主管回覆", "等主管回覆"], busy: ["假裝很忙", "假裝很忙"],
    waiting: ["等待對方回訊息", "等待"], reread: ["反覆閱讀聊天紀錄", "反覆閱讀"], missing: ["想念對方", "想念"], date: ["實際見面", "見面"],
    dog: ["摸狗", "摸狗"], series: ["追劇", "追劇"], travel: ["旅行", "旅行"], daze: ["發呆", "發呆"], together: ["陪伴喜歡的人", "陪伴"],
    chores: ["家事", "家事"], parking: ["尋找停車位", "找停車位"], hesitate: ["猶豫不決", "猶豫"], queue: ["排隊", "排隊"], pet: ["照顧寵物", "照顧寵物"],
    repeat: ["重複性工作", "重複性工作"], lunch: ["討論午餐吃什麼", "討論午餐"], file: ["找「最終版_v7」", "找檔案"], sunday: ["週日晚上的憂鬱", "週日的憂鬱"],
    chat: ["聊天", "聊天"], profile: ["偷看對方動態", "偷看動態"], draft: ["打了又刪的訊息", "沒送出的訊息"], outfit: ["見面前挑衣服", "挑衣服"], argue: ["吵架與和好", "吵架與和好"],
    read: ["看書", "看書"], music: ["聽音樂", "聽音樂"], walk: ["散步", "散步"], cook: ["慢慢做一頓飯", "做飯"],
  },
};

const ja = {
  title: "人生の時間レシート｜Time Receipt",
  question: "時間がお金だったら、今年は何に使いましたか？",
  intro: "だいたいの数字を入れて、自分宛てのレシートを発行しましょう。",
  private: "入力内容はこのブラウザのタブにだけ残り、送信されません。",
  modes: { life: "人生", worker: "会社員", love: "恋愛", joy: "しあわせ" },
  modeLabel: "レシートの種類", styleLabel: "デザイン", formatLabel: "画像サイズ", languageLabel: "言語", itemsLabel: "ご利用明細", periodLabel: "集計期間", detailsLabel: "仕上げ",
  formats: { post: "投稿 4:5", story: "ストーリー 9:16" },
  styles: { konbini: "コンビニ", typewriter: "タイプライター", cinema: "映画の半券", boarding: "搭乗券", annual: "年次決算", luxe: "高級店の伝票", pharmacy: "薬袋", album: "レコード", library: "図書カード" },
  periods: { this: "今年", last: "去年", sofar: "今年の今日まで", custom: "指定する" },
  from: "開始日", to: "終了日", badPeriod: "終了日は開始日以降にしてください。", workdayNote: "平日は月〜金で計算し、祝日は除いていません。",
  name: "項目名", value: "1回の時間", unit: "単位", times: "回数", timesUnit: "回", remove: "削除", move: "ドラッグまたは上下キーで並べ替え", add: "自分で書く", suggestions: "追加する", newItem: "名前のない時間", full: "明細は10件までです。1件削除してから追加してください。",
  units: { min: "分", hour: "時間" },
  pers: { day: "毎日", workday: "平日ごと", weekend: "土日ごと", week: "毎週", month: "毎月", year: "毎年", once: "期間中" },
  customer: "お名前（任意）", closing: "最後のひとこと", closingHint: "空欄なら自動の文章が入ります。", signature: "小さな署名を入れる", reset: "最初からやり直す",
  over: "「ながら」はできても、1日は24時間のまま。このまま発行します。", wrong: "「{x}」だけで1日 {n}時間です。入力まちがいではありませんか？",
  share: "画像をシェア", download: "画像を保存", copy: "画像をコピー", copied: "画像をコピーしました", saved: "画像を保存しました", failed: "できませんでした。「画像を保存」をお試しください。", hold: "画像を長押しすると保存やシェアができます。", close: "閉じる",
  preview: "レシートのプレビュー",
  receipt: {
    titles: zh.receipt.titles,
    subtitles: { life: "{p} 人生のご利用明細", worker: "{p} 会社員のご利用明細", love: "{p} 恋愛のご利用明細", joy: "{p} しあわせのご利用明細" },
    year: "{y}年", hours: "時間", days: "日", min: "分", hr: "時間", total: "合計", customer: "お客様", you: "あなた", issued: "発行日", payment: "お支払い", life: "人生", change: "お釣り", none: "なし",
    equalDays: "{n}日分に相当", equalWork: "8時間勤務 {n}日分に相当", equalShare: "この期間の {n}", equalLife: "このまま{l}年生きると {n}年分",
    refund: "お使いになった時間は返品できません",
    overdrawn: "時間の使いすぎ：1日 {n}時間",
    roast: { life: "人生に分割払いはありません。", worker: "25時間目の給料は、会社からは出ません。", love: "足りない分は、自分から借りて相手に渡しています。", joy: "しあわせの使いすぎは、請求しません。" }, auditor: "監査意見", stamp: "人生で支払済", item: "項目", share: "割合", feature: "本編", from: "出発", to: "到着", cls: "クラス", clsName: "片道のみ", seat: "座席", baggage: "手荷物",
    rx: "内服薬", dose: "{p} {t}回、1回 {v}{u}", totalDose: "総量", effect: "副作用：気づくと、時間がなくなっています。", tracks: "収録曲", running: "総再生時間", card: "時間貸出カード", due: "返却日", never: "返却不可",
  },
  closers: { life: "{p}いちばん高くついたのは、{x}。", worker: "{p}いちばん高くついたのは、{x}。", love: "{p}いちばん高くついたのは、{x}。", joy: "{p}いちばん価値があったのは、{x}。" },
  spans: { year: "この一年で", other: "この期間で" },
  special: { sleep: "いちばん使ったのは睡眠。それでも、まだ眠い。", meeting: "その会議、メール一通で足りました。", date: "待った時間より、会えた時間のほうが長い。それは、なかなかない。" },
  empty: "何も使っていない。それもひとつの豊かさ。",
  items: {
    sleep: ["睡眠", "睡眠"], work: ["仕事", "仕事"], commute: ["通勤", "通勤"], shorts: ["ショート動画", "ショート動画"], scroll: ["なんとなくSNSを更新", "SNSの更新"], dinner: ["夕飯を何にするか考える", "夕飯の悩み"], lost: ["探しもの", "探しもの"],
    meeting: ["メールで済んだ会議", "会議"], overtime: ["残業", "残業"], reply: ["「承知しました」の返信", "「承知しました」"], boss: ["上司の返事待ち", "上司の返事待ち"], busy: ["忙しいふり", "忙しいふり"],
    waiting: ["返信を待つ", "待つ時間"], reread: ["トークを何度も読み返す", "読み返す時間"], missing: ["相手を想う", "想う時間"], date: ["実際に会う", "会う時間"],
    dog: ["犬をなでる", "犬をなでる時間"], series: ["ドラマを観る", "ドラマ"], travel: ["旅行", "旅"], daze: ["ぼーっとする", "ぼーっとする時間"], together: ["好きな人と過ごす", "好きな人との時間"],
    chores: ["家事", "家事"], parking: ["駐車場を探す", "駐車場探し"], hesitate: ["迷って決められない", "迷う時間"], queue: ["行列に並ぶ", "行列"], pet: ["ペットのお世話", "ペットのお世話"],
    repeat: ["くり返しの作業", "くり返しの作業"], lunch: ["ランチの相談", "ランチの相談"], file: ["「最終版_v7」を探す", "ファイル探し"], sunday: ["日曜夜のゆううつ", "日曜夜のゆううつ"],
    chat: ["おしゃべり", "おしゃべり"], profile: ["相手の投稿をのぞく", "投稿をのぞく時間"], draft: ["書いては消したメッセージ", "送らなかった言葉"], outfit: ["会う前の服選び", "服選び"], argue: ["けんかと仲直り", "けんかと仲直り"],
    read: ["読書", "読書"], music: ["音楽を聴く", "音楽"], walk: ["散歩", "散歩"], cook: ["ゆっくり料理する", "料理"],
  },
};

const en = {
  title: "Time Receipt: where did your year go?",
  question: "If time were money, what did you spend this year on?",
  intro: "Enter a few rough numbers and print yourself a receipt.",
  private: "What you enter stays in this browser tab. Nothing is uploaded.",
  modes: { life: "Life", worker: "Work", love: "Love", joy: "Joy" },
  modeLabel: "Kind of receipt", styleLabel: "Receipt style", formatLabel: "Image size", languageLabel: "Language", itemsLabel: "Purchases", periodLabel: "Period", detailsLabel: "Finishing touches",
  formats: { post: "Post 4:5", story: "Story 9:16" },
  styles: { konbini: "Corner shop", typewriter: "Typewriter", cinema: "Cinema ticket", boarding: "Boarding pass", annual: "Annual report", luxe: "Boutique bill", pharmacy: "Medicine bag", album: "Record sleeve", library: "Library card" },
  periods: { this: "This year", last: "Last year", sofar: "This year to today", custom: "Custom" },
  from: "From", to: "To", badPeriod: "The end date must be on or after the start date.", workdayNote: "Workdays are Monday to Friday. Public holidays are not removed.",
  name: "Item name", value: "Time each", unit: "Unit", times: "How often", timesUnit: "×", remove: "Remove", move: "Drag or use the arrow keys to reorder", add: "Write your own", suggestions: "Add an item", newItem: "Unnamed time", full: "A receipt holds 10 items. Remove one to add another.",
  units: { min: "min", hour: "hr" },
  pers: { day: "a day", workday: "a workday", weekend: "a weekend day", week: "a week", month: "a month", year: "a year", once: "in total" },
  customer: "Customer name (optional)", closing: "Closing line", closingHint: "Leave empty to use the automatic line.", signature: "Print a small signature", reset: "Start over",
  over: "You can do two things at once, but a day still has 24 hours. The receipt prints anyway.", wrong: "“{x}” alone takes {n} hours a day. Is that a typo?",
  share: "Share image", download: "Download image", copy: "Copy image", copied: "Image copied", saved: "Image downloaded", failed: "That did not work. Try downloading instead.", hold: "Press and hold the image to save or share it.", close: "Close",
  preview: "Receipt preview",
  receipt: {
    titles: zh.receipt.titles,
    subtitles: { life: "Statement of a life, {p}", worker: "Statement of labour, {p}", love: "Statement of affection, {p}", joy: "Statement of joy, {p}" },
    year: "{y}", hours: "h", days: "days", min: "min", hr: "h", total: "TOTAL", customer: "Customer", you: "You", issued: "Issued", payment: "Paid with", life: "Life", change: "Change", none: "None",
    equalDays: "That is {n} days", equalWork: "or {n} eight-hour workdays", equalShare: "{n} of this period", equalLife: "At this rate, {n} years of an {l}-year life",
    refund: "Time sold is non-refundable",
    overdrawn: "Overdrawn: {n} hours used in one day",
    roast: { life: "Life does not offer instalments.", worker: "Nobody pays you for hour 25.", love: "The extra hours were borrowed from yourself and lent to them.", joy: "Overspending on joy will not be collected." }, auditor: "Auditor's note", stamp: "PAID IN LIFE", item: "Item", share: "Share", feature: "Feature", from: "From", to: "To", cls: "Class", clsName: "One way", seat: "Seat", baggage: "Carry-on",
    rx: "Medicine", dose: "{v} {u}, {t}× {p}", totalDose: "Total dose", effect: "Side effect: you look up and the time is gone.", tracks: "Tracks", running: "Running time", card: "Time lending card", due: "Due back", never: "Never",
  },
  closers: { life: "The most expensive thing {p}: {x}.", worker: "The most expensive thing {p}: {x}.", love: "The most expensive thing {p}: {x}.", joy: "The best money spent {p}: {x}." },
  spans: { year: "that year", other: "in this period" },
  special: { sleep: "Mostly spent on sleep. Still tired.", meeting: "Those meetings could have been emails.", date: "More time together than spent waiting. That is rare." },
  empty: "Nothing spent. That is a kind of wealth.",
  items: {
    sleep: ["Sleeping", "sleep"], work: ["Working", "work"], commute: ["Commuting", "commuting"], shorts: ["Short videos", "short videos"], scroll: ["Refreshing feeds for no reason", "refreshing feeds"], dinner: ["Deciding what to eat", "deciding what to eat"], lost: ["Looking for things", "looking for things"],
    meeting: ["Meetings that were emails", "meetings"], overtime: ["Overtime", "overtime"], reply: ["Replying “Noted”", "replying “Noted”"], boss: ["Waiting for the boss to reply", "waiting for the boss"], busy: ["Looking busy", "looking busy"],
    waiting: ["Waiting for a reply", "waiting"], reread: ["Rereading our chats", "rereading"], missing: ["Missing them", "missing them"], date: ["Actually meeting", "meeting"],
    dog: ["Petting the dog", "the dog"], series: ["Watching series", "a good series"], travel: ["Travelling", "travelling"], daze: ["Staring into space", "staring into space"], together: ["Being with people I love", "people you love"],
    chores: ["Housework", "housework"], parking: ["Finding a parking spot", "finding parking"], hesitate: ["Not deciding", "not deciding"], queue: ["Standing in line", "standing in line"], pet: ["Looking after a pet", "looking after a pet"],
    repeat: ["Doing the same task again", "the same task again"], lunch: ["Discussing lunch", "discussing lunch"], file: ["Finding “final_v7”", "finding files"], sunday: ["Sunday night dread", "Sunday night dread"],
    chat: ["Talking", "talking"], profile: ["Checking their profile", "checking their profile"], draft: ["Messages typed, then deleted", "unsent messages"], outfit: ["Choosing an outfit", "choosing an outfit"], argue: ["Fighting and making up", "fighting and making up"],
    read: ["Reading", "reading"], music: ["Listening to music", "music"], walk: ["Walking", "walking"], cook: ["Cooking slowly", "cooking"],
  },
};

const ko = {
  title: "인생 시간 영수증｜Time Receipt",
  question: "시간이 돈이라면, 올해는 어디에 썼나요?",
  intro: "대략적인 숫자를 넣고 나에게 영수증을 발행해 보세요.",
  private: "입력한 내용은 이 브라우저 탭에만 남고 전송되지 않습니다.",
  modes: { life: "인생", worker: "직장인", love: "연애", joy: "행복" },
  modeLabel: "영수증 종류", styleLabel: "디자인", formatLabel: "이미지 크기", languageLabel: "언어", itemsLabel: "이용 내역", periodLabel: "집계 기간", detailsLabel: "마무리",
  formats: { post: "게시물 4:5", story: "스토리 9:16" },
  styles: { konbini: "편의점", typewriter: "타자기", cinema: "영화표", boarding: "탑승권", annual: "연간 결산", luxe: "부티크 계산서", pharmacy: "약봉투", album: "레코드", library: "도서 대출 카드" },
  periods: { this: "올해", last: "작년", sofar: "올해 오늘까지", custom: "직접 선택" },
  from: "시작일", to: "종료일", badPeriod: "종료일은 시작일 이후여야 합니다.", workdayNote: "평일은 월~금으로 계산하며 공휴일은 빼지 않습니다.",
  name: "항목 이름", value: "한 번에", unit: "단위", times: "횟수", timesUnit: "회", remove: "삭제", move: "끌거나 위아래 키로 순서 변경", add: "직접 쓰기", suggestions: "항목 추가", newItem: "이름 없는 시간", full: "항목은 10개까지입니다. 하나를 삭제한 뒤 추가하세요.",
  units: { min: "분", hour: "시간" },
  pers: { day: "매일", workday: "평일마다", weekend: "주말 하루마다", week: "매주", month: "매월", year: "매년", once: "기간 전체" },
  customer: "이름 (선택)", closing: "마지막 한마디", closingHint: "비워 두면 자동 문구가 들어갑니다.", signature: "작은 서명 넣기", reset: "처음부터 다시",
  over: "두 가지를 동시에 할 수는 있어도 하루는 24시간입니다. 그대로 발행합니다.", wrong: "‘{x}’만으로 하루 {n}시간이에요. 잘못 입력한 건 아닌가요?",
  share: "이미지 공유", download: "이미지 저장", copy: "이미지 복사", copied: "이미지를 복사했습니다", saved: "이미지를 저장했습니다", failed: "실패했습니다. 이미지 저장을 이용해 주세요.", hold: "이미지를 길게 누르면 저장하거나 공유할 수 있습니다.", close: "닫기",
  preview: "영수증 미리보기",
  receipt: {
    titles: zh.receipt.titles,
    subtitles: { life: "{p} 인생 이용 내역", worker: "{p} 직장인 이용 내역", love: "{p} 연애 이용 내역", joy: "{p} 행복 이용 내역" },
    year: "{y}년", hours: "시간", days: "일", min: "분", hr: "시간", total: "합계", customer: "고객", you: "나", issued: "발행일", payment: "결제 수단", life: "인생", change: "거스름돈", none: "없음",
    equalDays: "{n}일에 해당", equalWork: "8시간 근무 {n}일에 해당", equalShare: "이 기간의 {n}", equalLife: "이대로 {l}년을 살면 {n}년",
    refund: "사용한 시간은 환불되지 않습니다",
    overdrawn: "시간 초과 지출: 하루 {n}시간",
    roast: { life: "인생은 할부가 되지 않습니다.", worker: "25번째 시간의 월급은 나오지 않습니다.", love: "모자란 시간은 나에게서 빌려 상대에게 준 것입니다.", joy: "행복의 초과 지출은 청구하지 않습니다." }, auditor: "감사 의견", stamp: "인생으로 결제 완료", item: "항목", share: "비율", feature: "본편", from: "출발", to: "도착", cls: "등급", clsName: "편도", seat: "좌석", baggage: "휴대 수하물",
    rx: "내복약", dose: "{p} {t}회, 1회 {v}{u}", totalDose: "총 용량", effect: "부작용: 정신 차려 보면 시간이 사라져 있습니다.", tracks: "수록곡", running: "총 재생 시간", card: "시간 대출 카드", due: "반납일", never: "반납 불가",
  },
  closers: { life: "{p} 가장 비싼 지출은 ‘{x}’.", worker: "{p} 가장 비싼 지출은 ‘{x}’.", love: "{p} 가장 비싼 지출은 ‘{x}’.", joy: "{p} 가장 값진 지출은 ‘{x}’." },
  spans: { year: "한 해 동안", other: "이 기간 동안" },
  special: { sleep: "가장 많이 쓴 건 잠. 그래도 아직 졸리다.", meeting: "그 회의, 메일 한 통이면 충분했다.", date: "기다린 시간보다 만난 시간이 더 길다. 흔치 않은 일이다." },
  empty: "아무것도 쓰지 않았다. 그것도 일종의 부유함.",
  items: {
    sleep: ["잠", "잠"], work: ["일", "일"], commute: ["출퇴근", "출퇴근"], shorts: ["짧은 영상", "짧은 영상"], scroll: ["이유 없는 SNS 새로고침", "SNS 새로고침"], dinner: ["저녁 메뉴 고민", "저녁 메뉴 고민"], lost: ["물건 찾기", "물건 찾기"],
    meeting: ["메일이면 됐을 회의", "회의"], overtime: ["야근", "야근"], reply: ["“확인했습니다” 답장", "“확인했습니다”"], boss: ["상사 답장 기다리기", "상사 답장"], busy: ["바쁜 척하기", "바쁜 척"],
    waiting: ["답장 기다리기", "기다림"], reread: ["대화 다시 읽기", "다시 읽기"], missing: ["그리워하기", "그리움"], date: ["실제로 만나기", "만남"],
    dog: ["강아지 쓰다듬기", "강아지"], series: ["드라마 보기", "드라마"], travel: ["여행", "여행"], daze: ["멍 때리기", "멍 때리기"], together: ["좋아하는 사람과 함께", "함께한 시간"],
    chores: ["집안일", "집안일"], parking: ["주차 자리 찾기", "주차 자리 찾기"], hesitate: ["결정 못 하기", "망설임"], queue: ["줄 서기", "줄 서기"], pet: ["반려동물 돌보기", "반려동물 돌보기"],
    repeat: ["반복 업무", "반복 업무"], lunch: ["점심 메뉴 회의", "점심 메뉴 회의"], file: ["‘최종_v7’ 찾기", "파일 찾기"], sunday: ["일요일 밤의 우울", "일요일 밤의 우울"],
    chat: ["대화", "대화"], profile: ["상대 프로필 훔쳐보기", "프로필 보기"], draft: ["썼다 지운 메시지", "보내지 못한 말"], outfit: ["만나기 전 옷 고르기", "옷 고르기"], argue: ["다툼과 화해", "다툼과 화해"],
    read: ["독서", "독서"], music: ["음악 듣기", "음악"], walk: ["산책", "산책"], cook: ["천천히 요리하기", "요리"],
  },
};

export const TEXT = { "zh-Hant": zh, ja, en, ko };

export function pickLang(wanted, preferred) {
  for (const tag of [wanted, ...preferred]) {
    if (!tag) continue;
    if (TEXT[tag]) return tag;
    const base = String(tag).toLowerCase().split("-")[0];
    if (base === "zh") return "zh-Hant";
    if (TEXT[base]) return base;
  }
  return "en";
}

export const fill = (template, values) => template.replace(/\{(\w)\}/g, (_, key) => values[key]);
