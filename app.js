(() => {
  "use strict";

  const records = typeof CORPUS_RECORDS === "undefined" ? [] : CORPUS_RECORDS;
  const recordIndexById = new Map(records.map((record, index) => [record.id, index]));
  const SHIFT_LABELS = {
    "Nominal to Verbal": { en: "Nominal to verbal", zh: "名詞轉動詞" },
    "Terminological Equivalence": { en: "Terminological equivalence", zh: "術語對等" },
    "Paratactic / Coverb Shift": { en: "Paratactic / coverb shift", zh: "並列／介詞動詞轉換" },
    "Passive to Active": { en: "Passive to active", zh: "被動轉主動" },
    "Inanimate Subject Shift": { en: "Inanimate subject shift", zh: "非生命主語轉換" },
  };
  const SUBJECT_LABELS = {
    "Citizenship and Social Development": {
      en: "Citizenship and Social Development",
      zh: "公民與社會發展",
    },
  };
  const SHIFT_ORDER = [
    "Nominal to Verbal",
    "Terminological Equivalence",
    "Paratactic / Coverb Shift",
    "Passive to Active",
    "Inanimate Subject Shift",
  ];
  const CODEBOOK = [
    {
      shift: "Nominal to Verbal",
      code: "N → V",
      en: "An English nominal or nominalised process becomes a Chinese verb or verb phrase.",
      zh: "英語名詞或名詞化過程在中文中改寫為動詞或動詞短語。",
    },
    {
      shift: "Terminological Equivalence",
      code: "TERM",
      en: "A legal, institutional or curriculum term takes a stable, established Chinese equivalent.",
      zh: "法律、制度或課程術語採用穩定且公認的中文對應詞。",
    },
    {
      shift: "Paratactic / Coverb Shift",
      code: "PARA",
      en: "A hypotactic English relation becomes a linked clause or coverb construction in Chinese.",
      zh: "英語的形合關係改寫為中文並列小句或介詞動詞結構。",
    },
    {
      shift: "Passive to Active",
      code: "ACT",
      en: "An English passive construction becomes an active or subjectless Chinese clause.",
      zh: "英語被動結構改寫為主動或無主語中文小句。",
    },
    {
      shift: "Inanimate Subject Shift",
      code: "SUBJ",
      en: "An English inanimate subject becomes an adverbial, object or different grammatical subject.",
      zh: "英語的非生命主語在中文中改為狀語、賓語或不同語法主語。",
    },
  ];
  const NOMINAL_SUFFIX =
    /(?:tion|sion|ment|ness|ity|ance|ence|ship|hood|ism|acy|ure|age|ery)$/i;
  const NOMINAL_LEXICON = new Set(
    `
      knowledge law laws policy policies system systems state states government governance
      people person persons student students teacher teachers citizen citizens resident residents
      material materials resource resources right rights duty duties power powers authority
      education learning teaching culture history society community communities relationship
      constitution framework principle principles procedure procedures process processes
      information evidence reason reasons issue issues topic topics subject subjects content
      context role roles value values interest interests benefit benefits impact result results
      support protection participation responsibility opportunity opportunities challenge
      understanding awareness identity identities development environment security freedom
      democracy rule rules order lawmaking legislation budget report reports plan plans
    `
      .trim()
      .split(/\s+/)
  );
  const NOMINAL_EXCEPTIONS = new Set([
    "during",
    "nothing",
    "something",
    "anything",
    "everything",
    "national",
    "international",
    "social",
    "local",
    "general",
    "special",
    "official",
    "financial",
    "educational",
    "personal",
  ]);
  const CHINESE_VERBS = new Set(
    `
      掌握 利用 解釋 說明 認識 運用 應用 適用 強調 幫助 促進 發展 建立 確保 提高 維持 維護
      保障 尊重 保護 遵守 享有 行使 履行 參與 制定 修訂 通過 審查 審批 批准 執行 實施 實行
      採取 提供 支援 支持 推廣 弘揚 培養 培育 學習 教授 講授 介紹 闡釋 分析 評估 比較 討論
      研究 探究 調查 了解 理解 明白 關注 重視 加強 增加 減少 提升 改善 完善 成立 組織 籌辦
      安排 設立 規定 要求 建議 提醒 鼓勵 引導 引領 帶領 協助 允許 禁止 限制 保衛 捍衛 抵抗
      反對 贊成 同意 決定 選擇 查找 查閱 搜尋 下載 上傳 使用 帶備 攜帶 配備 發布 發佈 播放
      顯示 表示 指出 認為 相信 知道 意識 體會 感受 表達 溝通 交流 合作 共享 分享 貢獻 服務
      負責 管理 推動 改變 撤銷 任命 罷免 選舉 產生 組成 代表 修改 監督 處理 頒布 廢止 符合
      達成 實現 完成 繼續 開始 結束 保持 形成 帶來 造成 影響 證明 體現 反映 包含 涵蓋 涉及
      屬於 具有 擁有 獲得 取得 失去 面對 應對 克服 解決 防止 避免 應付 接納 容納 連接 聯繫
      對應 分類 整合 歸納 總結 引用 摘錄 記錄 編寫 撰寫 寫作 閱讀 聆聽 觀看 判斷 推論 檢視
      核對 確認 驗證 測試 標示 爭取 維護 推選 委任 授權 限制 廢除 解釋 通過 民主 協商 貫徹
      落實 執行 遵守 宣誓 效忠 認同 擁護 熱愛 保衛 抵抗 侵略 維護 守護 傳承 珍惜 推動 拓展
    `
      .trim()
      .split(/\s+/)
  );
  const MESSAGES = {
    en: {
      pageTitle: "Translation Bilingual Corpus Explorer",
      loading: "Loading corpus…",
      visibleResults: ({ visible, total }) =>
        `${number(visible)} of ${number(total)} sentence pairs`,
      oneResult: "1 sentence pair",
      noResults: "0 sentence pairs",
      fullCorpus: "Showing the full corpus",
      filteredCorpus: ({ visible, total }) =>
        `${number(visible)} of ${number(total)} records shown`,
      clear: "Clear filters",
      searchAria: "Search all corpus fields",
      recordListAria: "Bilingual corpus records",
      recordLabel: ({ number, id }) => `Open record ${number}, ${id}`,
      recordNumber: ({ number }) => `Record ${number}`,
      subject: "Citizenship and Social Development",
      englishSource: "English source",
      chineseTarget: "Traditional Chinese translation",
      nominalNote: "Nominalisation candidates are underlined for close reading.",
      verbNote: "Chinese action forms from the shift lexicon are underlined.",
      copyRecord: "Copy record",
      copyLink: "Copy link",
      randomRecord: "Another record",
      copied: "Record copied to the clipboard.",
      linkCopied: "Record link copied to the clipboard.",
      copyFailed: "Copying was unavailable in this browser.",
      analyzeSelected: "Analyze selected pair",
      analyzeAria: "Analyze the selected sentence pair",
      customTest: "Custom sentence test",
      customEnglish: "English test sentence",
      customChinese: "Chinese test translation",
      customPlaceholder: "Paste or write an English sentence…",
      customTargetPlaceholder: "Paste or write its Chinese translation…",
      testPair: "Test this pair",
      invalidCustom: "Add both an English sentence and a Chinese translation to test.",
      settings: "API settings",
      provider: "Provider",
      apiKey: "API key",
      keyPlaceholder: "Paste an API key",
      keyPlaceholderSaved: "A key is saved for this provider",
      saveKey: "Save key",
      forgetKey: "Forget saved key",
      keySaved: "API key saved locally for this browser.",
      keyRemoved: "Saved API key removed.",
      keyMissing: "Enter an API key before saving.",
      storageError: "The key could not be saved in this browser.",
      offlineStatus: "No API key saved. Showing the built-in offline analysis.",
      offlineBadge: "Offline sample",
      analyzing: "Analyzing the grammatical move…",
      apiBadge: "AI analysis",
      apiError: "The API request could not complete. An offline reading is shown below.",
      keyStatusSaved: "A key is saved locally for the selected provider.",
      keyStatusEmpty: "No key saved. The analyzer will use the offline sample.",
      security:
        "Keys are stored in this browser’s localStorage. Use a restricted demo key and do not use this page on a shared computer.",
      shiftAnalysis: "Nominal-to-verbal transposition",
      interpretingTip: "Interpreting tip",
      pattern: "Pattern",
      heuristic: "Heuristic sample",
      highConfidence: "High confidence",
      offlineShift: ({ nominals, verbs }) =>
        `The English source compresses meaning into nominal forms such as ${nominals}. The Chinese translation recasts the action through verbal forms such as ${verbs}, making agency and process more explicit.`,
      offlineShiftNoNominals: ({ verbs }) =>
        `The source phrase is less visibly nominal, while the Chinese translation foregrounds a process through ${verbs}. Read the shift as a movement from compact attribution to explicit action.`,
      offlineTip:
        "In interpreting, preserve the proposition but let the Chinese verb carry the action. Recover the implied subject or agent before deciding whether to expand the nominal phrase or compress it further.",
      noApiFallback: "Built-in offline analysis is active until an OpenAI or Gemini key is saved.",
      apiNotice: "Generated through the saved provider. Verify terminology against the source context.",
      defaultTip:
        "Treat the shift as an interpretive cue: identify what action the English noun hides, then decide whether Chinese should verbalise it, retain it as a nominal, or recast the clause.",
      noAnalysis: "Run an analysis to see the transposition and a practical interpreting prompt.",
      filterQuery: "query",
      filterSubject: "subject",
      filterShift: "shift",
      showingNarrowed: ({ count, filters }) =>
        `${number(count)} records · ${filters}`,
      filterJoiner: " + ",
      searchScope: "search scope",
      customSelectedTip:
        "Ask who performs the recovered action, where aspect is marked, and whether the verbalisation changes the rhetorical weight.",
    },
    zh: {
      pageTitle: "雙語翻譯語料探索器",
      loading: "正在載入語料庫…",
      visibleResults: ({ visible, total }) =>
        `${number(visible)}／${number(total)} 對句子`,
      oneResult: "1 對句子",
      noResults: "0 對句子",
      fullCorpus: "顯示完整語料庫",
      filteredCorpus: ({ visible, total }) =>
        `顯示 ${number(visible)}／${number(total)} 筆紀錄`,
      clear: "清除篩選",
      searchAria: "搜尋語料庫所有欄位",
      recordListAria: "雙語語料紀錄",
      recordLabel: ({ number, id }) => `開啟第 ${number} 筆紀錄，${id}`,
      recordNumber: ({ number }) => `第 ${number} 筆紀錄`,
      subject: "公民與社會發展",
      englishSource: "英語原文",
      chineseTarget: "繁體中文譯文",
      nominalNote: "名詞化候選詞已加底線，方便逐句細讀。",
      verbNote: "轉換詞庫所識別的中文動詞形式已加底線。",
      copyRecord: "複製紀錄",
      copyLink: "複製連結",
      randomRecord: "另一筆紀錄",
      copied: "紀錄已複製到剪貼簿。",
      linkCopied: "紀錄連結已複製到剪貼簿。",
      copyFailed: "此瀏覽器無法使用複製功能。",
      analyzeSelected: "分析所選句對",
      analyzeAria: "分析所選句子",
      customTest: "自訂句子測試",
      customEnglish: "英語測試句子",
      customChinese: "中文測試譯文",
      customPlaceholder: "貼上或輸入一個英語句子…",
      customTargetPlaceholder: "貼上或輸入其中文譯文…",
      testPair: "測試此句對",
      invalidCustom: "請同時輸入英文句子與中文譯文。",
      settings: "API 設定",
      provider: "服務供應商",
      apiKey: "API 金鑰",
      keyPlaceholder: "貼上 API 金鑰",
      keyPlaceholderSaved: "此供應商已有儲存的金鑰",
      saveKey: "儲存金鑰",
      forgetKey: "刪除已存金鑰",
      keySaved: "API 金鑰已儲存在此瀏覽器。",
      keyRemoved: "已刪除儲存的 API 金鑰。",
      keyMissing: "請先輸入 API 金鑰。",
      storageError: "無法在此瀏覽器儲存金鑰。",
      offlineStatus: "未儲存 API 金鑰，現顯示內建離線分析。",
      offlineBadge: "離線樣本",
      analyzing: "正在分析語法轉換…",
      apiBadge: "AI 分析",
      apiError: "API 請求未能完成，以下顯示離線分析。",
      keyStatusSaved: "已為所選供應商在本機儲存金鑰。",
      keyStatusEmpty: "未儲存金鑰，分析器將使用離線樣本。",
      security:
        "金鑰會儲存在此瀏覽器的 localStorage。請使用受限制的示範金鑰，並避免在共用電腦上使用此頁面。",
      shiftAnalysis: "名詞轉動詞分析",
      interpretingTip: "傳譯提示",
      pattern: "語言模式",
      heuristic: "啟發式樣本",
      highConfidence: "高信度",
      offlineShift: ({ nominals, verbs }) =>
        `英語原文把意義壓縮於 ${nominals} 等名詞形式之中；中文譯文則以 ${verbs} 等動詞形式重構動作，使施事者與過程更加明晰。`,
      offlineShiftNoNominals: ({ verbs }) =>
        `原文的名詞化痕跡較不明顯，而中文譯文透過 ${verbs} 等動詞形式突顯過程。可把它理解為由壓縮描述轉向明確行動。`,
      offlineTip:
        "傳譯時應保留命題內容，並讓中文動詞承載行動與語氣。決定擴展或壓縮名詞短語之前，先恢復其中隱含的施事者或主體。",
      noApiFallback: "儲存 OpenAI 或 Gemini 金鑰之前，系統會使用內建離線分析。",
      apiNotice: "由已儲存的服務供應商生成，請對照原文核實術語。",
      defaultTip:
        "把語法轉換視為理解提示：找出英語名詞所隱藏的行動，再判斷中文應否動詞化、保留名詞，或重構整個小句。",
      noAnalysis: "執行分析後，將顯示語法轉換與實用的傳譯提示。",
      filterQuery: "關鍵字",
      filterSubject: "科目",
      filterShift: "轉換",
      showingNarrowed: ({ count, filters }) =>
        `${number(count)} 筆紀錄 · ${filters}`,
      filterJoiner: " + ",
      searchScope: "搜尋範圍",
      customSelectedTip:
        "判斷誰執行被恢復的動作、體貌如何標示，以及動詞化是否改變原文的修辭比重。",
    },
  };

  const elements = {
    statPairs: document.querySelector("#stat-pairs"),
    statNominals: document.querySelector("#stat-nominals"),
    statVerbs: document.querySelector("#stat-verbs"),
    shiftBars: document.querySelector("#shift-bars"),
    codebookRows: document.querySelector("#codebook-rows"),
    searchInput: document.querySelector("#search-input"),
    searchScope: document.querySelector("#search-scope"),
    subjectFilter: document.querySelector("#subject-filter"),
    shiftFilter: document.querySelector("#shift-filter"),
    activeFilterSummary: document.querySelector("#active-filter-summary"),
    resultsSummary: document.querySelector("#results-summary"),
    recordList: document.querySelector("#record-list"),
    emptyState: document.querySelector("#empty-state"),
    clearFilters: document.querySelector("#clear-filters"),
    emptyClear: document.querySelector("#empty-clear"),
    randomRecord: document.querySelector("#random-record"),
    copyTop: document.querySelector("#copy-top"),
    csvDownload: document.querySelector("#csv-download"),
    desktopReader: document.querySelector("#desktop-reader"),
    mobileReader: document.querySelector("#mobile-reader"),
    readerDialog: document.querySelector("#reader-dialog"),
    closeReaderDialog: document.querySelector("#close-reader-dialog"),
    toast: document.querySelector("#toast"),
  };

  const state = {
    language: getSavedLanguage(),
    query: "",
    scope: "all",
    subject: "",
    shift: "",
    filteredRecords: [...records],
    selectedId: records[0]?.id || null,
  };

  let toastTimer = 0;
  let searchTimer = 0;

  function number(value) {
    return new Intl.NumberFormat(state.language === "zh" ? "zh-Hant" : "en").format(value);
  }

  function t(key, values = {}) {
    const message = MESSAGES[state.language][key] ?? MESSAGES.en[key] ?? key;
    return typeof message === "function" ? message(values) : message;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function getSavedLanguage() {
    try {
      const stored = localStorage.getItem("tbc.language");
      return stored === "zh" ? "zh" : "en";
    } catch {
      return "en";
    }
  }

  function saveLanguage(language) {
    try {
      localStorage.setItem("tbc.language", language);
    } catch {
      // The interface still works when storage is unavailable.
    }
  }

  function getSubjectLabel(subject) {
    return SUBJECT_LABELS[subject]?.[state.language] || subject;
  }

  function getShiftLabel(shift) {
    return SHIFT_LABELS[shift]?.[state.language] || shift;
  }

  function extractNominals(text) {
    const words = String(text).match(/[A-Za-z]+(?:[’'][A-Za-z]+)?/g) || [];
    return words
      .map((word) => word.replace(/[’']s$/i, "").toLowerCase())
      .filter((word) => {
        if (word.length < 5 || NOMINAL_EXCEPTIONS.has(word)) return false;
        return NOMINAL_LEXICON.has(word) || NOMINAL_SUFFIX.test(word);
      });
  }

  function extractChineseVerbs(text) {
    const source = String(text);
    return [...CHINESE_VERBS].filter((verb) => source.includes(verb));
  }

  function buildCorpusStats() {
    const shiftCounts = new Map();
    const uniqueNominals = new Set();
    const uniqueVerbs = new Set();

    records.forEach((record) => {
      shiftCounts.set(
        record.transition_shift,
        (shiftCounts.get(record.transition_shift) || 0) + 1
      );
      const nominals = extractNominals(record.source_text);
      nominals.forEach((nominal) => uniqueNominals.add(nominal));
      extractChineseVerbs(record.target_text).forEach((verb) => uniqueVerbs.add(verb));
    });

    return {
      uniqueNominals: uniqueNominals.size,
      uniqueVerbs: uniqueVerbs.size,
      shiftDistribution: [...shiftCounts.entries()].sort(
        (a, b) => b[1] - a[1] || SHIFT_ORDER.indexOf(a[0]) - SHIFT_ORDER.indexOf(b[0])
      ),
    };
  }

  const corpusStats = buildCorpusStats();

  function renderStats() {
    elements.statPairs.textContent = number(records.length);
    elements.statNominals.textContent = number(corpusStats.uniqueNominals);
    elements.statVerbs.textContent = number(corpusStats.uniqueVerbs);

    const maximumShift = corpusStats.shiftDistribution[0]?.[1] || 1;
    elements.shiftBars.innerHTML = corpusStats.shiftDistribution
      .map(([shift, count], index) => {
        const width = Math.max(8, Math.round((count / maximumShift) * 100));
        const share = Math.round((count / records.length) * 100);
        const active = shift === state.shift ? " is-active" : "";
        return `
          <button
            class="shift-bar${active}"
            type="button"
            data-filter-shift="${escapeHtml(shift)}"
            aria-pressed="${shift === state.shift}"
            title="${escapeHtml(
              state.language === "zh"
                ? `按「${getShiftLabel(shift)}」篩選`
                : `Filter records by ${getShiftLabel(shift)}`
            )}"
          >
            <span class="shift-bar-rank" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
            <span class="shift-bar-label">${escapeHtml(getShiftLabel(shift))}</span>
            <span class="shift-bar-track" aria-hidden="true">
              <span style="--bar-width: ${width}%"></span>
            </span>
            <span class="shift-bar-count">
              ${number(count)}
              <small>${share}%</small>
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderCodebook() {
    const counts = new Map(corpusStats.shiftDistribution);
    elements.codebookRows.innerHTML = CODEBOOK.map((entry, index) => {
      const count = counts.get(entry.shift) || 0;
      const share = records.length === 0 ? 0 : Math.round((count / records.length) * 100);
      return `
        <li class="codebook-row">
          <span class="codebook-index">${String(index + 1).padStart(2, "0")}</span>
          <span class="codebook-code">${escapeHtml(entry.code)}</span>
          <div class="codebook-definition">
            <h3>${escapeHtml(getShiftLabel(entry.shift))}</h3>
            <p>${escapeHtml(entry[state.language])}</p>
          </div>
          <span class="codebook-count">
            <strong>${number(count)}</strong>
            <small>${share}%</small>
          </span>
        </li>
      `;
    }).join("");
  }

  function makeOption(value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }

  function renderFilterOptions() {
    const subjectValue = state.subject;
    const shiftValue = state.shift;

    elements.subjectFilter.replaceChildren(
      makeOption("", state.language === "zh" ? "所有科目" : "All subjects")
    );
    [...new Set(records.map((record) => record.subject))].sort().forEach((subject) => {
      elements.subjectFilter.append(makeOption(subject, getSubjectLabel(subject)));
    });

    elements.shiftFilter.replaceChildren(
      makeOption("", state.language === "zh" ? "所有轉換" : "All shifts")
    );
    const availableShifts = [...new Set(records.map((record) => record.transition_shift))];
    availableShifts
      .sort((a, b) => {
        const aIndex = SHIFT_ORDER.indexOf(a);
        const bIndex = SHIFT_ORDER.indexOf(b);
        return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
      })
      .forEach((shift) => {
        elements.shiftFilter.append(makeOption(shift, getShiftLabel(shift)));
      });

    elements.subjectFilter.value = subjectValue;
    elements.shiftFilter.value = shiftValue;
  }

  function translatedShift(shift) {
    return SHIFT_LABELS[shift]?.zh || shift;
  }

  function allFieldText(record) {
    return [
      record.id,
      record.source_text,
      record.target_text,
      record.subject,
      record.transition_shift,
      getSubjectLabel(record.subject),
      translatedShift(record.transition_shift),
    ].join(" ");
  }

  function recordSearchText(record) {
    if (state.scope === "source_text") return record.source_text;
    if (state.scope === "target_text") return record.target_text;
    return allFieldText(record);
  }

  function applyFilters() {
    const query = state.query.toLocaleLowerCase("en").trim();
    state.filteredRecords = records.filter((record) => {
      if (state.subject && record.subject !== state.subject) return false;
      if (state.shift && record.transition_shift !== state.shift) return false;
      if (!query) return true;
      return recordSearchText(record).toLocaleLowerCase("en").includes(query);
    });
    renderRecordList();
  }

  function hasActiveFilters() {
    return Boolean(
      state.query ||
        state.subject ||
        state.shift ||
        state.scope !== "all"
    );
  }

  function renderRecordList() {
    const visible = state.filteredRecords;
    elements.resultsSummary.textContent =
      visible.length === 0
        ? t("noResults")
        : visible.length === 1
          ? t("oneResult")
          : t("visibleResults", { visible: visible.length, total: records.length });

    elements.emptyState.hidden = visible.length !== 0;
    elements.recordList.hidden = visible.length === 0;
    elements.clearFilters.disabled = !hasActiveFilters();

    const filters = [];
    if (state.query) filters.push(`${t("filterQuery")}: “${state.query}”`);
    if (state.subject) filters.push(`${t("filterSubject")}: ${getSubjectLabel(state.subject)}`);
    if (state.shift) filters.push(`${t("filterShift")}: ${getShiftLabel(state.shift)}`);
    if (state.scope !== "all") {
      const scopeLabel =
        state.scope === "source_text"
          ? state.language === "zh"
            ? "英語原文"
            : "English source"
          : state.language === "zh"
            ? "中文譯文"
            : "Chinese translation";
      filters.push(`${t("searchScope")}: ${scopeLabel}`);
    }

    elements.activeFilterSummary.textContent =
      filters.length === 0
        ? t("fullCorpus")
        : t("showingNarrowed", {
            count: visible.length,
            filters: filters.join(t("filterJoiner")),
          });

    elements.recordList.innerHTML = visible
      .map((record) => {
        const index = recordIndexById.get(record.id) + 1;
        const recordNumber = String(index).padStart(3, "0");
        const selected = record.id === state.selectedId;
        return `
          <button
            class="record-card"
            type="button"
            role="option"
            aria-selected="${selected}"
            data-record-id="${escapeHtml(record.id)}"
            aria-label="${escapeHtml(t("recordLabel", { number: recordNumber, id: record.id }))}"
          >
            <span class="record-card-top">
              <span class="record-number">${recordNumber}</span>
              <span class="shift-pill${
                record.transition_shift === "Nominal to Verbal" ? "" : " is-neutral"
              }">${escapeHtml(getShiftLabel(record.transition_shift))}</span>
              <span class="record-id">${escapeHtml(record.id)}</span>
            </span>
            <span class="record-snippet">${escapeHtml(record.source_text)}</span>
            <span class="record-snippet record-snippet-target">${escapeHtml(
              record.target_text
            )}</span>
            <span class="record-card-footer">
              <span>${escapeHtml(getSubjectLabel(record.subject))}</span>
              <span class="record-open-label">${state.language === "zh" ? "開啟 ↗" : "Open ↗"}</span>
            </span>
          </button>
        `;
      })
      .join("");
  }

  function highlightedText(text, terms, { english = false } = {}) {
    const uniqueTerms = [...new Set(terms.filter(Boolean))].sort(
      (a, b) => b.length - a.length
    );
    if (uniqueTerms.length === 0) return escapeHtml(text);

    const escapedTerms = uniqueTerms.map((term) =>
      term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    const pattern = english
      ? new RegExp(`\\b(${escapedTerms.join("|")})\\b`, "giu")
      : new RegExp(`(${escapedTerms.join("|")})`, "gu");
    const lowerTerms = new Set(uniqueTerms.map((term) => term.toLocaleLowerCase("en")));

    return String(text)
      .split(pattern)
      .map((part) => {
        if (!part) return "";
        return lowerTerms.has(part.toLocaleLowerCase("en"))
          ? `<mark>${escapeHtml(part)}</mark>`
          : escapeHtml(part);
      })
      .join("");
  }

  function selectedRecord() {
    return records.find((record) => record.id === state.selectedId) || records[0] || null;
  }

  function readerMarkup(record, prefix) {
    if (!record) return `<div class="reader-placeholder">${t("noAnalysis")}</div>`;
    const recordNumber = String(recordIndexById.get(record.id) + 1).padStart(3, "0");
    const nominals = extractNominals(record.source_text);
    const verbs = extractChineseVerbs(record.target_text);

    return `
      <article class="record-reader" data-record-id="${escapeHtml(record.id)}">
        <header class="record-reader-header">
          <div class="record-reader-meta">
            <span class="reader-record-number">${escapeHtml(
              t("recordNumber", { number: recordNumber })
            )}</span>
            <span class="reader-record-id">${escapeHtml(record.id)}</span>
          </div>
          <div class="reader-title-row">
            <div>
              <h4>${escapeHtml(getSubjectLabel(record.subject))}</h4>
              <p class="reader-subject">${escapeHtml(record.id)}</p>
            </div>
            <span class="shift-pill${
              record.transition_shift === "Nominal to Verbal" ? "" : " is-neutral"
            }">${escapeHtml(getShiftLabel(record.transition_shift))}</span>
          </div>
        </header>

        <section class="reading-block reading-block-source" aria-labelledby="${prefix}-source-label">
          <div class="reading-label" id="${prefix}-source-label">
            <span class="reading-language">
              <span class="language-chip">EN</span>
              ${escapeHtml(t("englishSource"))}
            </span>
            <span>${nominals.length} ${state.language === "zh" ? "個名詞候選" : "nominal forms"}</span>
          </div>
          <p class="reading-text">${highlightedText(record.source_text, nominals, {
            english: true,
          })}</p>
          <p class="reading-note">${escapeHtml(t("nominalNote"))}</p>
        </section>

        <section class="reading-block reading-block-target" aria-labelledby="${prefix}-target-label">
          <div class="reading-label" id="${prefix}-target-label">
            <span class="reading-language">
              <span class="language-chip">繁</span>
              ${escapeHtml(t("chineseTarget"))}
            </span>
            <span>${verbs.length} ${state.language === "zh" ? "個動詞形式" : "verb forms"}</span>
          </div>
          <p class="reading-text">${highlightedText(record.target_text, verbs)}</p>
          <p class="reading-note">${escapeHtml(t("verbNote"))}</p>
        </section>

        <div class="reader-actions">
          <button class="reader-action" type="button" data-reader-action="copy">
            <span aria-hidden="true">⧉</span>${escapeHtml(t("copyRecord"))}
          </button>
          <button class="reader-action" type="button" data-reader-action="copy-link">
            <span aria-hidden="true">↗</span>${escapeHtml(t("copyLink"))}
          </button>
          <button class="reader-action" type="button" data-reader-action="random">
            <span aria-hidden="true">↝</span>${escapeHtml(t("randomRecord"))}
          </button>
        </div>

        ${analyzerMarkup(record, prefix)}
      </article>
    `;
  }

  function providerKeyName(provider) {
    return provider === "gemini" ? "tbc.gemini.key" : "tbc.openai.key";
  }

  function getProvider() {
    try {
      return localStorage.getItem("tbc.ai.provider") === "gemini" ? "gemini" : "openai";
    } catch {
      return "openai";
    }
  }

  function setProvider(provider) {
    try {
      localStorage.setItem("tbc.ai.provider", provider === "gemini" ? "gemini" : "openai");
    } catch {
      // Settings remain usable for the current page session.
    }
  }

  function getApiKey(provider = getProvider()) {
    try {
      return localStorage.getItem(providerKeyName(provider)) || "";
    } catch {
      return "";
    }
  }

  function saveApiKey(provider, key) {
    try {
      localStorage.setItem(providerKeyName(provider), key);
      return true;
    } catch {
      return false;
    }
  }

  function removeApiKey(provider) {
    try {
      localStorage.removeItem(providerKeyName(provider));
    } catch {
      // Ignore unavailable storage.
    }
  }

  function analyzerMarkup(record, prefix) {
    const provider = getProvider();
    const hasKey = Boolean(getApiKey(provider));
    return `
      <section class="ai-panel" aria-labelledby="${prefix}-ai-title">
        <header class="ai-panel-header">
          <div class="ai-title">
            <span class="ai-mark" aria-hidden="true">AI</span>
            <div>
              <h4 id="${prefix}-ai-title">AI Shift &amp; Interpreting Analyzer</h4>
              <p>${state.language === "zh" ? "名詞轉動詞分析及傳譯提示" : "Nominal-to-verb transposition & interpreting tips"}</p>
            </div>
          </div>
          <span class="analysis-source-badge">${hasKey ? escapeHtml(provider) : escapeHtml(t("offlineBadge"))}</span>
        </header>
        <div class="ai-panel-body">
          <p class="ai-intro">${escapeHtml(
            hasKey ? t("apiNotice") : t("noApiFallback")
          )}</p>
          <div class="ai-actions">
            <button class="primary-button" type="button" data-reader-action="analyze-selected">
              <span>${escapeHtml(t("analyzeSelected"))}</span>
              <span class="button-icon" aria-hidden="true">↗</span>
            </button>
          </div>
          <div class="ai-output" data-ai-output="${prefix}" aria-live="polite">
            ${offlineAnalysisMarkup(record.source_text, record.target_text, record.transition_shift)}
          </div>

          <details class="custom-test">
            <summary>${escapeHtml(t("customTest"))}</summary>
            <div class="custom-fields">
              <label class="field-label">
                ${escapeHtml(t("customEnglish"))}
                <textarea
                  data-custom-source="${prefix}"
                  spellcheck="false"
                  placeholder="${escapeHtml(t("customPlaceholder"))}"
                ></textarea>
              </label>
              <label class="field-label">
                ${escapeHtml(t("customChinese"))}
                <textarea
                  data-custom-target="${prefix}"
                  data-language="zh"
                  spellcheck="false"
                  placeholder="${escapeHtml(t("customTargetPlaceholder"))}"
                ></textarea>
              </label>
              <button class="secondary-button" type="button" data-reader-action="analyze-custom">
                ${escapeHtml(t("testPair"))} <span aria-hidden="true">↗</span>
              </button>
            </div>
          </details>

          <details class="ai-settings" data-settings="${prefix}">
            <summary>${escapeHtml(t("settings"))}</summary>
            <div class="settings-fields">
              <label class="field-label">
                ${escapeHtml(t("provider"))}
                <select data-provider-select="${prefix}">
                  <option value="openai"${provider === "openai" ? " selected" : ""}>OpenAI</option>
                  <option value="gemini"${provider === "gemini" ? " selected" : ""}>Google Gemini</option>
                </select>
              </label>
              <label class="field-label">
                ${escapeHtml(t("apiKey"))}
                <span class="settings-row">
                  <input
                    type="password"
                    autocomplete="off"
                    spellcheck="false"
                    data-key-input="${prefix}"
                    placeholder="${escapeHtml(
                      hasKey ? t("keyPlaceholderSaved") : t("keyPlaceholder")
                    )}"
                  />
                  <button class="settings-save" type="button" data-reader-action="save-key">
                    ${escapeHtml(t("saveKey"))}
                  </button>
                </span>
              </label>
              <button class="forget-key" type="button" data-reader-action="forget-key">
                ${escapeHtml(t("forgetKey"))}
              </button>
              <p class="key-status" data-key-status="${prefix}">
                ${escapeHtml(hasKey ? t("keyStatusSaved") : t("keyStatusEmpty"))}
              </p>
              <p class="security-note">${escapeHtml(t("security"))}</p>
            </div>
          </details>
        </div>
      </section>
    `;
  }

  function offlineAnalysisMarkup(source, target, shift) {
    const nominals = [...new Set(extractNominals(source))].slice(0, 4);
    const verbs = [...new Set(extractChineseVerbs(target))].slice(0, 4);
    const nominalText =
      nominals.length > 0
        ? nominals.map((word) => `“${word}”`).join(", ")
        : state.language === "zh"
          ? "數量較少的顯性名詞"
          : "few explicit nominal forms";
    const verbText =
      verbs.length > 0
        ? verbs.map((word) => `「${word}」`).join("、")
        : state.language === "zh"
          ? "中文譯文中的行動表達"
          : "the action expressions in the Chinese target";
    const analysis =
      nominals.length > 0
        ? t("offlineShift", { nominals: nominalText, verbs: verbText })
        : t("offlineShiftNoNominals", { verbs: verbText });
    const patternSource = nominals.length > 0 ? nominals[0] : "nominal phrase";
    const patternTarget = verbs.length > 0 ? verbs[0] : "verbal process";

    return `
      <div class="analysis-result">
        <div class="analysis-result-head">
          <strong>${escapeHtml(t("offlineBadge"))}</strong>
          <span class="analysis-confidence">${escapeHtml(t("heuristic"))}</span>
        </div>
        <div class="analysis-block">
          <span class="analysis-block-label">${escapeHtml(t("shiftAnalysis"))}</span>
          <p>${escapeHtml(analysis)}</p>
        </div>
        <div class="analysis-block">
          <span class="analysis-block-label">${escapeHtml(t("pattern"))}</span>
          <div class="analysis-pattern">
            <span class="pattern-chip">${escapeHtml(patternSource)}</span>
            <span class="pattern-arrow" aria-hidden="true">→</span>
            <span class="pattern-chip">${escapeHtml(patternTarget)}</span>
          </div>
        </div>
        <div class="analysis-block">
          <span class="analysis-block-label">${escapeHtml(t("interpretingTip"))}</span>
          <p>${escapeHtml(shift === "Nominal to Verbal" ? t("offlineTip") : t("defaultTip"))}</p>
        </div>
      </div>
    `;
  }

  function renderCurrentReader() {
    const record = selectedRecord();
    elements.desktopReader.innerHTML = readerMarkup(record, "desktop");
    elements.mobileReader.innerHTML = readerMarkup(record, "mobile");
  }

  function isMobileLayout() {
    return window.matchMedia("(max-width: 980px)").matches;
  }

  function updateHash(recordId, mode = "push") {
    const hash = `#record=${encodeURIComponent(recordId)}`;
    if (window.location.hash === hash) return;
    try {
      const method = mode === "replace" ? "replaceState" : "pushState";
      window.history[method]({ record: recordId }, "", hash);
    } catch {
      window.location.hash = hash;
    }
  }

  function recordIdFromHash() {
    const match = window.location.hash.match(/^#record=(.+)$/);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return null;
    }
  }

  function openReaderDialog() {
    if (!isMobileLayout()) return;
    elements.mobileReader.scrollIntoView({ block: "start" });
    if (!elements.readerDialog.open) {
      elements.readerDialog.showModal();
    }
    elements.readerDialog.scrollTop = 0;
  }

  function closeReaderDialog() {
    if (elements.readerDialog.open) elements.readerDialog.close();
  }

  function selectRecord(recordId, options = {}) {
    const record = records.find((item) => item.id === recordId);
    if (!record) return false;
    const changed = state.selectedId !== record.id;
    state.selectedId = record.id;
    renderRecordList();
    renderCurrentReader();
    if (options.updateHash !== false) updateHash(record.id, options.hashMode || "push");
    if (options.openDialog && isMobileLayout()) openReaderDialog();
    if (changed && !options.preserveReaderScroll) {
      elements.desktopReader.closest(".reader-sticky").scrollTop = 0;
    }
    return true;
  }

  function selectRandomRecord() {
    const pool = state.filteredRecords.length > 0 ? state.filteredRecords : records;
    if (pool.length === 0) return;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && next.id === state.selectedId) {
      const index = pool.findIndex((record) => record.id === state.selectedId);
      next = pool[(index + 1) % pool.length];
    }
    selectRecord(next.id, { openDialog: isMobileLayout() });
  }

  function flashToast(messageKey) {
    elements.toast.textContent = t(messageKey);
    elements.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyText(text, successKey) {
    try {
      await navigator.clipboard.writeText(text);
      flashToast(successKey);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.append(textArea);
      textArea.select();
      const copied = document.execCommand("copy");
      textArea.remove();
      flashToast(copied ? successKey : "copyFailed");
    }
  }

  function recordAsText(record) {
    if (!record) return "";
    return [
      `${t("recordNumber", {
        number: String(recordIndexById.get(record.id) + 1).padStart(3, "0"),
      })} · ${record.id}`,
      "",
      `[EN / ${t("englishSource")}]`,
      record.source_text,
      "",
      `[繁 / ${t("chineseTarget")}]`,
      record.target_text,
      "",
      `${t("filterSubject")}: ${getSubjectLabel(record.subject)}`,
      `${t("filterShift")}: ${getShiftLabel(record.transition_shift)}`,
    ].join("\n");
  }

  function copySelectedRecord() {
    copyText(recordAsText(selectedRecord()), "copied");
  }

  function copySelectedLink() {
    const record = selectedRecord();
    if (!record) return;
    const url = `${window.location.href.split("#")[0]}#record=${encodeURIComponent(record.id)}`;
    copyText(url, "linkCopied");
  }

  function clearFilters({ refocus = false } = {}) {
    state.query = "";
    state.scope = "all";
    state.subject = "";
    state.shift = "";
    elements.searchInput.value = "";
    elements.searchScope.value = "all";
    elements.subjectFilter.value = "";
    elements.shiftFilter.value = "";
    renderStats();
    applyFilters();
    if (refocus) elements.searchInput.focus();
  }

  function jumpToElement(element) {
    if (!element) return;
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    element.scrollIntoView({ block: "start" });
    root.style.scrollBehavior = previousBehavior;
  }

  function filterByShift(shift) {
    state.query = "";
    state.scope = "all";
    state.subject = "";
    state.shift = shift;
    elements.searchInput.value = "";
    elements.searchScope.value = "all";
    elements.subjectFilter.value = "";
    elements.shiftFilter.value = shift;
    renderStats();
    applyFilters();
    jumpToElement(document.querySelector("#corpus-explorer"));
  }

  function applyLanguage(language, { persist = true } = {}) {
    state.language = language === "zh" ? "zh" : "en";
    const isChinese = state.language === "zh";
    document.documentElement.lang = isChinese ? "zh-Hant" : "en";
    document.title = t("pageTitle");

    document.querySelectorAll("[data-en][data-zh]").forEach((node) => {
      node.textContent = node.dataset[state.language];
    });

    document
      .querySelectorAll("[data-placeholder-en][data-placeholder-zh]")
      .forEach((input) => {
        input.placeholder = isChinese
          ? input.dataset.placeholderZh
          : input.dataset.placeholderEn;
      });

    document.querySelectorAll(".language-button[data-language]").forEach((button) => {
      const active = button.dataset.language === state.language;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    elements.searchInput.setAttribute("aria-label", t("searchAria"));
    elements.recordList.setAttribute("aria-label", t("recordListAria"));
    elements.clearFilters.setAttribute("aria-label", t("clear"));
    elements.csvDownload.setAttribute("aria-label", isChinese ? "下載原始 CSV" : "Download source CSV");
    renderFilterOptions();
    renderStats();
    renderCodebook();
    renderRecordList();
    renderCurrentReader();
    if (persist) saveLanguage(state.language);
  }

  function setAnalysisLoading(prefix) {
    const output = document.querySelector(`[data-ai-output="${prefix}"]`);
    if (!output) return;
    output.innerHTML = `
      <div class="analysis-loading" role="status">
        <span class="loading-dots" aria-hidden="true"><span></span><span></span><span></span></span>
        ${escapeHtml(t("analyzing"))}
      </div>
    `;
  }

  function setAnalysisResult(prefix, result, sourceLabel, notice = "") {
    const output = document.querySelector(`[data-ai-output="${prefix}"]`);
    if (!output) return;
    output.innerHTML = `
      <div class="analysis-result">
        <div class="analysis-result-head">
          <strong>${escapeHtml(sourceLabel)}</strong>
          <span class="analysis-confidence">${escapeHtml(t("highConfidence"))}</span>
        </div>
        ${
          notice
            ? `<p class="reading-note" role="status">${escapeHtml(notice)}</p>`
            : ""
        }
        <div class="analysis-block">
          <span class="analysis-block-label">${escapeHtml(t("shiftAnalysis"))}</span>
          <p>${escapeHtml(result.shift_analysis || result.transposition || result.text || "")}</p>
        </div>
        <div class="analysis-block">
          <span class="analysis-block-label">${escapeHtml(t("interpretingTip"))}</span>
          <p>${escapeHtml(result.interpreting_tip || result.tip || t("defaultTip"))}</p>
        </div>
      </div>
    `;
  }

  function buildPrompt(source, target, shift) {
    const languageInstruction =
      state.language === "zh"
        ? "Write the two prose answers in natural Traditional Chinese."
        : "Write the two prose answers in clear academic English.";
    return `
You are a translation studies analyst examining English nominalisation and Chinese verbal restructuring.
Analyze the sentence pair as evidence of a translator's grammatical and interpretive choices.
${languageInstruction}
Return only a JSON object with these string keys:
"shift_analysis": a concise explanation of the nominal-to-verb or other relevant transposition;
"interpreting_tip": one practical, specific simultaneous or consecutive interpreting suggestion.
Do not invent corpus claims. Mention uncertainty where the syntax is ambiguous.

Declared translation shift: ${shift || "unclassified"}
English source:
"""${source}"""

Traditional Chinese translation:
"""${target}"""
`.trim();
  }

  function extractJsonObject(text) {
    const cleaned = String(text)
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch {
          return null;
        }
      }
      return null;
    }
  }

  async function analyzeWithOpenAI(source, target, key, shift) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a careful bilingual corpus linguist and interpreter trainer. Return valid JSON only.",
          },
          { role: "user", content: buildPrompt(source, target, shift) },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`OpenAI request failed (${response.status}).`);
    }
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";
    return extractJsonObject(text) || { shift_analysis: text };
  }

  async function analyzeWithGemini(source, target, key, shift) {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(source, target, shift) }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    if (!response.ok) {
      throw new Error(`Gemini request failed (${response.status}).`);
    }
    const data = await response.json();
    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("") || "";
    return extractJsonObject(text) || { shift_analysis: text };
  }

  function readerPrefixFrom(element) {
    return element.closest("#mobile-reader") ? "mobile" : "desktop";
  }

  async function runAnalysis(prefix, { custom = false } = {}) {
    const record = selectedRecord();
    if (!record) return;

    let source = record.source_text;
    let target = record.target_text;
    let shift = record.transition_shift;

    if (custom) {
      source = document.querySelector(`[data-custom-source="${prefix}"]`)?.value.trim() || "";
      target = document.querySelector(`[data-custom-target="${prefix}"]`)?.value.trim() || "";
      shift = "Custom nominal-to-verbal test";
      if (!source || !target) {
        flashToast("invalidCustom");
        return;
      }
    }

    const provider = getProvider();
    const key = getApiKey(provider);
    const root = prefix === "mobile" ? elements.mobileReader : elements.desktopReader;
    const buttons = root.querySelectorAll('[data-reader-action^="analyze"]');
    buttons.forEach((button) => {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    });

    try {
      if (!key) {
        const output = document.querySelector(`[data-ai-output="${prefix}"]`);
        if (output) {
          output.innerHTML = offlineAnalysisMarkup(source, target, shift);
          const note = document.createElement("p");
          note.className = "reading-note";
          note.setAttribute("role", "status");
          note.textContent = t("offlineStatus");
          output.append(note);
        }
        return;
      }

      setAnalysisLoading(prefix);
      const result =
        provider === "gemini"
          ? await analyzeWithGemini(source, target, key, shift)
          : await analyzeWithOpenAI(source, target, key, shift);
      setAnalysisResult(
        prefix,
        result,
        `${t("apiBadge")} · ${provider === "gemini" ? "Gemini" : "OpenAI"}`,
        t("apiNotice")
      );
    } catch (error) {
      console.warn(error);
      setAnalysisResult(
        prefix,
        {
          shift_analysis: t("offlineShift", {
            nominals:
              [...new Set(extractNominals(source))].slice(0, 3).join(", ") ||
              (state.language === "zh" ? "有限名詞形式" : "limited nominal forms"),
            verbs:
              [...new Set(extractChineseVerbs(target))].slice(0, 3).join("、") ||
              (state.language === "zh" ? "譯文行動表達" : "target action forms"),
          }),
          interpreting_tip: t("defaultTip"),
        },
        t("offlineBadge"),
        t("apiError")
      );
    } finally {
      buttons.forEach((button) => {
        button.disabled = false;
        button.removeAttribute("aria-busy");
      });
    }
  }

  function syncKeySettings(prefix) {
    const settings = document.querySelector(`[data-settings="${prefix}"]`);
    if (!settings) return;
    const provider = settings.querySelector("[data-provider-select]")?.value || "openai";
    const hasKey = Boolean(getApiKey(provider));
    const input = settings.querySelector("[data-key-input]");
    const status = settings.querySelector("[data-key-status]");
    if (input) {
      input.placeholder = hasKey ? t("keyPlaceholderSaved") : t("keyPlaceholder");
    }
    if (status) {
      status.textContent = hasKey ? t("keyStatusSaved") : t("keyStatusEmpty");
    }
  }

  function handleReaderAction(action, sourceElement) {
    const prefix = readerPrefixFrom(sourceElement);
    if (action === "copy") copySelectedRecord();
    if (action === "copy-link") copySelectedLink();
    if (action === "random") selectRandomRecord();
    if (action === "analyze-selected") runAnalysis(prefix);
    if (action === "analyze-custom") runAnalysis(prefix, { custom: true });
    if (action === "save-key") {
      const settings = sourceElement.closest("[data-settings]");
      const provider = settings?.querySelector("[data-provider-select]")?.value || "openai";
      const input = settings?.querySelector("[data-key-input]");
      const key = input?.value.trim() || "";
      if (!key) {
        flashToast("keyMissing");
        input?.focus();
        return;
      }
      setProvider(provider);
      if (!saveApiKey(provider, key)) {
        flashToast("storageError");
        return;
      }
      input.value = "";
      syncKeySettings(prefix);
      flashToast("keySaved");
      const badge = sourceElement.closest(".ai-panel")?.querySelector(".analysis-source-badge");
      if (badge) badge.textContent = provider;
    }
    if (action === "forget-key") {
      const settings = sourceElement.closest("[data-settings]");
      const provider = settings?.querySelector("[data-provider-select]")?.value || "openai";
      removeApiKey(provider);
      setProvider(provider);
      syncKeySettings(prefix);
      flashToast("keyRemoved");
      const badge = sourceElement.closest(".ai-panel")?.querySelector(".analysis-source-badge");
      if (badge) badge.textContent = t("offlineBadge");
    }
  }

  function bindEvents() {
    document.querySelectorAll(".language-button[data-language]").forEach((button) => {
      button.addEventListener("click", () => applyLanguage(button.dataset.language));
    });

    elements.searchInput.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.query = elements.searchInput.value;
        renderStats();
        applyFilters();
      }, 90);
    });

    elements.searchScope.addEventListener("change", () => {
      state.scope = elements.searchScope.value;
      applyFilters();
    });

    elements.subjectFilter.addEventListener("change", () => {
      state.subject = elements.subjectFilter.value;
      applyFilters();
    });

    elements.shiftFilter.addEventListener("change", () => {
      state.shift = elements.shiftFilter.value;
      applyFilters();
    });

    elements.clearFilters.addEventListener("click", () => clearFilters({ refocus: true }));
    elements.emptyClear.addEventListener("click", () => clearFilters({ refocus: true }));
    elements.randomRecord.addEventListener("click", selectRandomRecord);
    elements.copyTop.addEventListener("click", copySelectedRecord);

    elements.recordList.addEventListener("click", (event) => {
      const card = event.target.closest("[data-record-id]");
      if (!card) return;
      selectRecord(card.dataset.recordId, {
        openDialog: isMobileLayout(),
        hashMode: "push",
      });
    });

    elements.shiftBars.addEventListener("click", (event) => {
      const bar = event.target.closest("[data-filter-shift]");
      if (bar) filterByShift(bar.dataset.filterShift);
    });

    document.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-reader-action]");
      if (actionButton) handleReaderAction(actionButton.dataset.readerAction, actionButton);
    });

    document.addEventListener("change", (event) => {
      const providerSelect = event.target.closest("[data-provider-select]");
      if (!providerSelect) return;
      const settings = providerSelect.closest("[data-settings]");
      const prefix = settings?.dataset.settings || "desktop";
      setProvider(providerSelect.value);
      const input = settings.querySelector("[data-key-input]");
      if (input) input.value = "";
      syncKeySettings(prefix);
    });

    elements.closeReaderDialog.addEventListener("click", closeReaderDialog);
    elements.readerDialog.addEventListener("click", (event) => {
      if (event.target === elements.readerDialog) closeReaderDialog();
    });

    window.addEventListener("hashchange", () => {
      const id = recordIdFromHash();
      if (id && records.some((record) => record.id === id)) {
        selectRecord(id, {
          updateHash: false,
          openDialog: isMobileLayout(),
          preserveReaderScroll: true,
        });
      }
    });

    window.addEventListener("resize", () => {
      if (!isMobileLayout() && elements.readerDialog.open) closeReaderDialog();
    });

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;
      if (
        (!typing && event.key === "/") ||
        ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase("en") === "k")
      ) {
        event.preventDefault();
        elements.searchInput.focus();
        elements.searchInput.select();
      }
    });
  }

  function setupSectionNavigation() {
    const links = [...document.querySelectorAll("[data-section-link]")];
    const sections = links
      .map((link) => document.getElementById(link.dataset.sectionLink))
      .filter(Boolean);
    if (links.length === 0 || sections.length === 0) return;

    const activate = (id) => {
      links.forEach((link) => {
        const active = link.dataset.sectionLink === id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const updateActiveSection = () => {
      const marker = window.scrollY + Math.min(window.innerHeight * 0.32, 260);
      let current = sections[0]?.id;
      sections.forEach((section) => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = section.id;
      });
      if (current) activate(current);
    };

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          updateActiveSection();
          ticking = false;
        });
      },
      { passive: true }
    );

    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        const section = document.getElementById(link.dataset.sectionLink);
        if (!section) return;
        event.preventDefault();
        jumpToElement(section);
        window.history.replaceState(null, "", `#${section.id}`);
        activate(section.id);
      });
    });

    updateActiveSection();
  }

  function init() {
    if (records.length === 0) {
      elements.resultsSummary.textContent = "Corpus data could not be loaded.";
      return;
    }

    bindEvents();
    setupSectionNavigation();
    applyLanguage(state.language, { persist: false });

    const hashId = recordIdFromHash();
    const hasValidHash = hashId && records.some((record) => record.id === hashId);
    selectRecord(hasValidHash ? hashId : records[0].id, {
      updateHash: Boolean(hasValidHash),
      hashMode: "replace",
      openDialog: Boolean(hasValidHash) && isMobileLayout(),
      preserveReaderScroll: true,
    });
  }

  init();
})();
