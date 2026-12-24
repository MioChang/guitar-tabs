Mio’s Guitar Songbook ｜ Bars V7.8.1
時間軸維護與回歸檢查
============================================================

使用方式與啟動指令見根目錄 README.md。網站預設 YouTube 同步，等待使用者播放。
十首均為 Verified，代表使用者實際播放確認同步。光るなら與 V7.6 新增四首的歌詞待補。
吉他譜仍含簡化編曲。
舊版曾使用 Estimated、Analyzed、Calibrated，請勿依舊文件覆寫目前資料。

一、驗收版基準

曲名                     BPM    首拍秒    小節    拍點    歌詞與間奏列    和弦事件
群青                     135     3.01     137     548          69            118
Made My Night            124     9.79      64     256          53             82
Secret of my heart        85     0.96      93     372          50            152
Bad Apple!!              138    1.557     120     480          30            145
Bunny Girl               160    0.806     142     568          40            146
我們愛                    67     0.64      87     348          25            174
我們的愛                  68    3.727      80     320          25            159
住在祢裡面                66     0.95      51     204          13            102
滿有能力                 148    1.093     141     564          38            156
光るなら                 162    3.920     164     656          42            182

十曲均為 4/4。時間以各自指定影片開頭為零點，換影片版本後需重新核對片頭與偏移。
群青                   https://www.youtube.com/watch?v=Y4nEEZwckuU
Made My Night          https://www.youtube.com/watch?v=ZdgVpnHq70o
Secret of my heart     https://www.youtube.com/watch?v=--WAFunmzm8
Bad Apple!!            https://www.youtube.com/watch?v=ZW2_73pi_Pw
Bunny Girl             https://www.youtube.com/watch?v=RCltAg_iK0E
我們愛                 https://www.youtube.com/watch?v=fUijjKO3lYU
我們的愛               https://www.youtube.com/watch?v=c0Yu_wz4KGw
住在祢裡面             https://www.youtube.com/watch?v=IKGazOdWmH4
滿有能力               https://www.youtube.com/watch?v=uTGPl8f-reQ
光るなら               https://www.youtube.com/watch?v=SnXkhkEvNIM

二、載入順序與常見問題

1. practice.js 先讀歌曲 HTML 裡的 mp-timeline-fallback。HTTP(S) 下再依 data-timeline
   載入同名外部 JSON，通過 valid() 才採用。file: 模式跳過外部 JSON。
2. 同版本的本機有效校正優先於外部及內嵌資料。頁面能正常顯示，不保證外部檔案
   一定載入成功。請確認網路回應、版本、影片 ID、HTML 備份和本機校正。
3. 若整首譜面偏移，先檢查「樂譜延後」。YouTube 譜面時間等於影片時間減去延後秒數。
   正值讓譜面較晚出現，允許 −10 至 +10 秒。請勿把個人延後值再寫入整份 JSON。
4. 若只在預覽中偏一格，先比較原始事件秒數、實際高亮及預覽格。previewBoundary()
   與 measureSlots() 依相鄰拍點中點分格，render() 的和弦高亮依事件秒數切換。
   提早一點的和弦可顯示在下一小節首格，不需要把實際起音推到格線。
5. 影片無法嵌入時，先用 http://localhost:8711/index.html 檢查。舊測試曾在直接使用
   127.0.0.1 網址時遇到嵌入錯誤。另可切到本機模式隔離播放器問題。

三、資料與校正

• schemaVersion 為 1。beats 以秒數遞增，每小節依序為第 1 至 4 拍。小節與拍號從 1 起算，
  sections、rows、chords 的陣列位置，以及 row、marker 索引從 0 起算。
• collect() 依 data-score 收集 article 內的 .line、.ly、.bar、.fill，再依 button 或 b
  的順序對應和弦。新增、移除或改名時，須檢查譜面文字、指法表、row、marker、name、
  time 和段落界線。畫面優先採用 DOM 文字，Made My Night 會隨指法模式重繪。
• syncDerived() 依節拍與歌詞列重建 firstBeat、bars、gaps 和段落起訖。交付時 JSON
  也要包含正確的衍生欄位。請同步歌曲 HTML 的 mp-timeline-fallback 並核對內容一致。
• 校正支援歌詞列起訖、和弦、拍點和總長。固定拍數模式不提供校正。群青設定
  independentChords=true，和弦可跨越所屬歌詞列邊界；手動改歌詞列時不連動和弦。
  另外兩首仍有列內限制，調整列邊界會按比例改變該列和弦時間。
• 個人校正或匯入後顯示 Calibrated。匯出 JSON 不會自動更新網站。回復原始時間軸
  會移除目前的本機校正，操作前先匯出備份。勿直接清除 localStorage。
• 調整已驗收的歌曲時間時，保留原版、記錄實際依據及不確定處。估算資料應標明
  Estimated，局部校正用 Calibrated。使用者確認後才標 Verified 並更新 verification。

四、群青校準重點

• 既有校準使用使用者提供的同版本螢幕錄影。該次 MV 秒約為錄影秒減 1.84。
  這只適用於該次錄影。網站已完成換算，請勿再次扣除或套用到其他來源。
• 片頭氣聲不獨立計拍。首句提示 2.530 秒，第一小節 3.010 秒。135 BPM、137 小節。
  第 137 小節約 244.79 秒，最後拍點 246.121 秒，尾音保留到時間軸結束。
  duration=248，durationStatus=estimated，並非影片完整長度。
• 三段副歌伴奏入口約 42.12、106.12、186.12 秒，對應第 23、59、104 小節。
  最後副歌歌詞入口 185.14 秒早於伴奏。第 104 小節起實音 B♭ 轉 B，指法 G 轉 A♭，
  維持 Capo 3 到尾奏。HTML、JSON 與指法圖已移調，不要再升一次。
• V7.3 的 69 列歌詞時間沿用已驗收同步。118 筆和弦包含相鄰過渡修正。V7.0 的
  140 小節、早期第四格清單及舊事件序號不能直接套用到目前版本。
• 第 15 小節 Cmaj7 事件 27.88 秒，第 35 小節 Cmaj7 事件 63.50 秒。第 54 小節
  在第三格顯示 G。第 80 小節 Em 約 143.38 秒，保留略早起音。第 126 小節不另換
  E♭7，第 129 小節首格 A♭7，第 135 小節首格 E♭7。原始指法預覽的第二、四格
  目前無額外標記。這是本版檢查結果，程式仍須容許真正的第二拍、第四拍與切分。

Bad Apple!! 校準重點（V7.4 起）

• 指定影片播放音訊量測為固定 138.00 BPM，拍網相位 0.253 秒。第 n 個拍點（從 0 算）
  為 0.253 + (n + 3) × 60/138，每筆由絕對時間取至毫秒。
  影片開頭有三拍不成完整小節，不編號。第 1 小節 1.557 秒。
• 段落入口：樂句第 8 小節 13.731 秒、主歌第 16 小節 27.644 秒、半拍感第 48 小節
  83.296 秒、間奏第 64 小節 111.123 秒、升半音第 104 小節 180.688 秒、收尾第 120
  小節 208.514 秒。約 209 秒後伴奏已停。
• 實音 E♭m 轉 Em，Capo 6 不動，指法 Am 組轉 B♭m 組。已移調，請勿再升一次。
• 歌詞列以 4 小節樂句切換，沒有量測逐字人聲起點。E7 為 B♭7/D 的簡化按法。
• 歌詞由使用者提供。原文 64 行中，影片唱第 1–40 行與第 57–64 行，第 41–56 行未收錄。
  每列合併兩行，共 4 小節。第 104 小節接「動くのならば」。

Bunny Girl 校準重點（V7.5 起）

• 指定影片播放音訊量測為固定 160 BPM。第 n 個拍點（從 0 算）為 0.806 + n × 0.375，
  每筆由絕對時間取至毫秒。量測延遲以合成節拍聲校正，約 38 毫秒。
  第 1 小節前有兩拍，不編號。
• 段落入口：樂團第 16 小節 23.306 秒、主歌 1 第 24 小節 35.306 秒、副歌 1 樂團第 56
  小節 83.306 秒、獨奏第 92 小節 137.306 秒、升半音第 111 小節 165.806 秒。
  第 142 小節 212.306 秒為最後一小節，之後無伴奏。
• 實音 Fm 轉 F♯m，Capo 1 不動，指法 Em 組轉 Fm 組。已移調，請勿再升一次。
• 歌詞由使用者提供。歌詞列依影片畫面字幕的出現時間對到樂句，沒有量測逐字起點。
• 第 69、91、110 小節後半的 N.C. 起點依公開譜位置推估。第 141 小節譜面記 Cm7，
  音訊中 C7 的大三度也明顯，實播驗收後維持 Cm7。

V7.6 新增四首校準重點（歌詞待補）

• 四首均量測指定影片的播放音訊，延遲以合成節拍聲校正。和弦以公開譜為底，
  再用低音與音高核對。目前全為和弦列，補歌詞時須重核段落名稱與列界線。
• 我們愛：固定 67 BPM。第 61 小節約 215.5 秒起實音 D 轉 F，Capo 5 不動，指法 A 組
  轉 C 組。段落名稱依和弦反覆推定。第 18、46、61、74、75 小節的經過和弦較不確定。
• 我們的愛：不是單一等速，beats 為分段資料，請勿用 BPM 重算。第 34 小節自由延長，
  第 35 至 38 小節依起音定拍，第 39 至 59 小節 68 BPM，第 60 至 63 小節約 67 BPM，
  第 64 小節 223.865 秒起回到 68 BPM，比原拍網晚 0.212 秒。橋段離調後回原調。
• 住在祢裡面：第 1 至 45 小節前半為固定 66 BPM，之後漸慢並改用起音秒數。第 47 至
  48 小節延長及第 50 至 51 小節部分拍點為內插。第 37 小節約 131.9 秒升到 F。
• 滿有能力：固定 148 BPM。第 98 小節約 158.4 秒升全音，Capo 3 不動，指法 G 組轉 A 組。
  第 87 小節多停一小節 D，依量測。第 103、119 小節 B7 的七音為簡化按法。
  擷取資料在 81.5 至 82.9 秒有時鐘跳動，第 50 至 51 小節的和弦佐證較弱。
• 轉調均已寫入譜面，請勿再升一次。

光るなら 校準重點（V7.7 起，歌詞待補）

• 現場演奏，不是單一等速。beats 為逐拍量測後平滑的秒數，請勿用 BPM 重算。平均約
  162 BPM。延遲以合成節拍聲校正，約 17 毫秒。強起音與拍網差距中位數約 5 毫秒。
• 實音 A 大調，Capo 2，全曲不轉調，指法 G 組。
• 段落入口：樂團第 3 小節 7.459 秒、主歌 1 第 12 小節 20.578 秒、副歌 1 第 38 小節
  59.099 秒、主歌 2 第 55 小節 84.090 秒、副歌 2 第 81 小節 122.779 秒、橋段第 98 小節
  147.872 秒、輕副歌第 114 小節 171.773 秒、副歌 4 第 122 小節 183.738 秒、尾奏第 153
  小節 229.643 秒。第 164 小節為最後一小節，247.552 秒後不再排拍。
• 副歌的 D 在第 2 拍後半、Em7 在第 4 拍後半起音，為 25 組以上平均的量測結果，
  不要推到格線。第 95 小節例外，Em7 經重測在第 96 小節第 1 拍 144.892 秒才進。
  後半拍事件須不早於相鄰兩拍中點，否則底欄會畫到前一格（V7.7.1 已修正 20 處）。主歌 2 第 58 至 65 小節也有提前半拍的換和弦。
• 第 1 至 2 小節為清唱自由速度，拍點與和弦秒數為估計。第 136 至 139 小節無穩定鼓點，
  N.C. 與 Em7 的位置較不確定，第 139 小節的 C 量到第 2 拍才進。
• 第 120 小節公開譜記 D（指法 C），音訊低音為 B，本版記 Am7。

五、本機資料與版本

• V7.8 自訂和弦鍵為 mio-chords:v1: 加 HTML 檔名，格式為 {version, edits}。edits 以
  「列序.標記序」為鍵，存原和弦 o、新和弦 n、按法 f、Capo c。原和弦對不上時不套用
  但保留資料。不寫入時間軸 JSON 或校正鍵。
• songs/chords.js 須在 practice.js 之前載入。data-keys 為「起始小節:指法調」，只供推薦
  與排序，不影響譜面。Secret of my heart 與我們的愛橋段的調性是依和弦推定。
  未設定時讀取頁首 PLAY。新增歌曲請一併加入 chords.js 與 data-keys。
• V7.8 起十頁共用 practice.js?v=78、practice.css?v=78、chords.js?v=78，取代下列舊的
  practice 版本參數。JSON 版本參數與校正鍵不變。

• 收藏鍵為 mio-guitar: 加 location.pathname。練習偏好為 mio-practice:v1: 加 HTML 檔名。
• 校正鍵為 mio-timeline:v73:Gunjou.html、mio-timeline:v62:Made-My-Night.html、
  mio-timeline:v62:Secret-of-my-heart.html。群青筆記鍵為 mio-gunjo-0 至 mio-gunjo-3，
  Secret 筆記鍵為 mio-secret-of-my-heart-notes。Bad Apple 校正鍵為
  mio-timeline:v62:Bad-Apple.html，筆記鍵為 mio-bad-apple-notes。
  Bunny Girl 校正鍵為 mio-timeline:v62:Bunny-Girl.html，筆記鍵為 mio-bunny-girl-notes。網站壓縮檔不含使用者本機資料。
• 群青使用 practice.js?v=73、Gunjou.json?v=73verified、data-timing-version="73"。
  gunjouTiming 會檢查影片 ID 和 71、72、73 白名單。若日後變更校正版本，請一併
  檢查 independent() 與 calKey。只改文件或驗收狀態時無須建立新的校正鍵。
• Bad Apple 使用 practice.js?v=70、JSON ?v=74verified、data-timing-version="62"。
• 另兩首使用 practice.js?v=70、JSON ?v=63、data-timing-version="62"。
• Bunny Girl 使用 practice.js?v=70、JSON ?v=75verified、data-timing-version="62"。
• V7.6 四首使用 practice.js?v=70、JSON ?v=76verified、data-timing-version="62"。校正鍵為
  mio-timeline:v62: 加 HTML 檔名，筆記鍵為 mio- 加小寫檔名主體加 -notes，
  例如 mio-our-love-notes。
  光るなら使用 practice.js?v=70、JSON ?v=771verified、data-timing-version="62"。校正鍵為
  mio-timeline:v62:Hikaru-Nara.html，筆記鍵為 mio-hikaru-nara-notes。
  十頁共用 practice.css?v=70。快取參數與校正鍵用途不同。更新共用檔案後需檢查
  受影響頁面的資源版本，保留舊的個人校正。

六、交付前檢查

□ 首頁搜尋、排序、收藏、重新整理，確認十首歌曲路徑正確。
□ 檢查本機與 HTTP 載入、十份 JSON 與內嵌備份、譜面和弦順序與指法。
□ 測試預設不自動播放、三種模式、拖曳、段落跳轉、從畫面目前行開始、A–B、
  速度、預備拍、自動捲動、音效、背景暫停。另在測試環境檢查校正及匯入匯出。
□ 桌機與手機檢查等寬四小節、每節四格、逐拍填色、當前和下一和弦、指法、列印。
□ 自訂和弦：輸入、推薦、換按法、三種範圍、底欄同步、重新整理後保留、恢復原本。
□ Made My Night 核對兩種按法、第 25 小節間奏銜接及第 64 小節第四拍 N.C.。
  Secret 核對第 58、69 小節第四拍掛留解決、轉調與尾奏。
□ 完整網站 ZIP 根目錄直接包含 index.html、songs/ 及兩份 README。變更 ZIP 只放
  相對上一版變更的檔案，維持相同路徑。不要打包錄影、個人資料、歷史報告或舊 ZIP。
