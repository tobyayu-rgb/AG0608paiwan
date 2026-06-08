/**
 * app.js - 核心邏輯與視圖控制器 - 支援對話練習與雙軌測驗後台
 */

// 全域狀態管理
const state = {
  currentView: 'flashcards',
  theme: 'dark',
  
  // 字卡狀態
  flashcards: {
    list: [],
    index: 0,
    isFlipped: false
  },
  
  // 辭典狀態
  dictionary: {
    filteredList: [],
    currentPage: 1,
    pageSize: 15
  },

  // 翻譯練習狀態
  translation: {
    currentTab: 'dialogue', // 'dialogue' | 'story'
    dialogue: {
      currentId: '',
      currentIndex: 0,
      isTyping: false
    },
    story: {
      currentId: ''
    }
  },
  
  // 測驗狀態
  quiz: {
    type: 'word', // 'word' | 'dialogue'
    studentName: '',
    questions: [],
    currentIndex: 0,
    score: 0,
    wrongIds: [], // 儲存單字ID或對話代碼
    timer: null,
    timeLeft: 15,
    isAnswered: false
  },

  // 教師看板狀態
  teacher: {
    currentTab: 'overview',
    chartInstance: null
  }
};

// 應用程式初始化入口
window.addEventListener('DOMContentLoaded', async () => {
  // 1. 初始化資料庫 (載入模擬數據)
  await PaiwanDB.init();

  // 2. 載入類別與練習下拉選單
  populateCategorySelects();
  populateTranslationSelects();

  // 3. 初始化字卡與辭典數據
  initFlashcards();
  initDictionary();

  // 4. 偵測瀏覽器主題與全域點擊關閉 Tooltip
  initTheme();
  initGlobalEvents();

  // 5. 顯示預設畫面
  app.switchView('flashcards');
});

// 下拉選單填充
function populateCategorySelects() {
  const categories = [...new Set(PAIWAN_WORDS.map(w => w.category))].sort();
  
  const fcSelect = document.getElementById('fc-category-select');
  const dictSelect = document.getElementById('dict-category-select');
  const quizSelect = document.getElementById('quiz-category-select');

  categories.forEach(cat => {
    fcSelect.add(new Option(cat, cat));
    dictSelect.add(new Option(cat, cat));
    quizSelect.add(new Option(cat, cat));
  });
}

function populateTranslationSelects() {
  const diagSelect = document.getElementById('practice-dialogue-select');
  const storySelect = document.getElementById('practice-story-select');

  diagSelect.innerHTML = '';
  storySelect.innerHTML = '';

  PAIWAN_DIALOGUES.forEach(d => {
    diagSelect.add(new Option(d.title, d.id));
  });

  PAIWAN_STORIES.forEach(s => {
    storySelect.add(new Option(s.title, s.id));
  });
}

// 全域點擊事件 (關閉 Tooltip)
function initGlobalEvents() {
  document.addEventListener('click', (e) => {
    // 若點擊的不是單字，也不是彈窗本身，則移除彈窗
    if (!e.target.classList.contains('clickable-word') && !e.target.closest('.word-tooltip-container')) {
      const tooltip = document.querySelector('.word-tooltip-container');
      if (tooltip) tooltip.remove();
    }
  });
}

// 主題初始化
function initTheme() {
  const savedTheme = localStorage.getItem('paiwan_theme') || 'dark';
  state.theme = savedTheme;
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('theme-toggle-btn').innerHTML = savedTheme === 'dark' ? '🌙' : '☀️';
}

// 字卡初始化
function initFlashcards() {
  state.flashcards.list = [...PAIWAN_WORDS];
  state.flashcards.list.sort(() => Math.random() - 0.5);
  state.flashcards.index = 0;
  state.flashcards.isFlipped = false;
  updateFlashcardUI();
}

// 辭典初始化
function initDictionary() {
  state.dictionary.filteredList = [...PAIWAN_WORDS];
  state.dictionary.currentPage = 1;
  renderDictionaryTable();
}

// 更新單張字卡 UI
function updateFlashcardUI() {
  const fc = state.flashcards;
  const cardElement = document.getElementById('flashcard-element');
  
  cardElement.classList.remove('flipped');
  fc.isFlipped = false;

  const progressText = document.getElementById('fc-progress-text');
  const progressFill = document.getElementById('fc-progress-fill');
  
  if (fc.list.length === 0) {
    document.getElementById('fc-text-paiwan').innerText = "無資料";
    document.getElementById('fc-text-chinese').innerText = "無資料";
    document.getElementById('fc-text-alt').innerText = "";
    document.getElementById('fc-meta-category').innerText = "-";
    document.getElementById('fc-meta-level').innerText = "-";
    progressText.innerText = "0 / 0";
    progressFill.style.width = "0%";
    return;
  }

  const word = fc.list[fc.index];
  
  document.getElementById('fc-text-paiwan').innerText = word.paiwan;
  document.getElementById('fc-text-chinese').innerText = word.chinese;
  document.getElementById('fc-text-alt').innerText = word.alt ? `(${word.alt})` : '';
  document.getElementById('fc-meta-category').innerText = word.category;
  document.getElementById('fc-meta-level').innerText = word.level;
  document.getElementById('fc-meta-id').innerText = `序號: ${word.id}`;

  progressText.innerText = `${fc.index + 1} / ${fc.list.length}`;
  const percent = ((fc.index + 1) / fc.list.length) * 100;
  progressFill.style.width = `${percent}%`;
}

// 渲染辭典表格
function renderDictionaryTable() {
  const dict = state.dictionary;
  const tbody = document.getElementById('dict-table-body');
  tbody.innerHTML = '';

  const startIndex = (dict.currentPage - 1) * dict.pageSize;
  const endIndex = Math.min(startIndex + dict.pageSize, dict.filteredList.length);
  const pagedList = dict.filteredList.slice(startIndex, endIndex);

  if (pagedList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">沒有符合搜尋條件的單字</td></tr>`;
    document.getElementById('dict-page-info').innerText = `第 0 頁 / 共 0 頁`;
    return;
  }

  pagedList.forEach(word => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${word.id}</td>
      <td style="font-weight: 700; font-size: 1.1rem; color: var(--primary);">${word.paiwan}</td>
      <td style="font-weight: 500;">${word.chinese}</td>
      <td style="color: var(--text-muted); font-style: italic;">${word.alt || '-'}</td>
      <td><span class="badge badge-secondary">${word.category}</span></td>
      <td><span class="badge badge-primary">${word.level}</span></td>
    `;
    tbody.appendChild(tr);
  });

  const totalPages = Math.ceil(dict.filteredList.length / dict.pageSize);
  document.getElementById('dict-page-info').innerText = `第 ${dict.currentPage} 頁 / 共 ${totalPages} 頁`;
  
  document.getElementById('dict-prev-page').disabled = dict.currentPage === 1;
  document.getElementById('dict-next-page').disabled = dict.currentPage === totalPages || totalPages === 0;
}

// APP 主要控制器
const app = {
  // 1. 視圖導航
  switchView(viewName) {
    state.currentView = viewName;

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });
    const activeLink = document.getElementById(`nav-${viewName}`);
    if (activeLink) activeLink.classList.add('active');

    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active');
    });
    document.getElementById(`${viewName}-view`).classList.add('active');

    // 特定頁面初始化
    if (viewName === 'teacher') {
      this.loadTeacherDashboard();
    } else if (viewName === 'translation') {
      this.switchPracticeTab(state.translation.currentTab);
    }
  },

  // 2. 主題切換
  toggleTheme() {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    state.theme = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('paiwan_theme', newTheme);
    document.getElementById('theme-toggle-btn').innerHTML = newTheme === 'dark' ? '🌙' : '☀️';
    
    if (state.currentView === 'teacher') {
      this.loadTeacherDashboard();
    }
  },

  // 3. 字卡翻轉
  flipFlashcard() {
    const card = document.getElementById('flashcard-element');
    card.classList.toggle('flipped');
    state.flashcards.isFlipped = !state.flashcards.isFlipped;
  },

  nextFlashcard() {
    const fc = state.flashcards;
    if (fc.list.length === 0) return;
    fc.index = (fc.index + 1) % fc.list.length;
    updateFlashcardUI();
  },

  prevFlashcard() {
    const fc = state.flashcards;
    if (fc.list.length === 0) return;
    fc.index = (fc.index - 1 + fc.list.length) % fc.list.length;
    updateFlashcardUI();
  },

  onFlashcardFilterChange() {
    const cat = document.getElementById('fc-category-select').value;
    const lvl = document.getElementById('fc-level-select').value;

    let filtered = [...PAIWAN_WORDS];
    if (cat !== 'all') filtered = filtered.filter(w => w.category === cat);
    if (lvl !== 'all') filtered = filtered.filter(w => w.level === lvl);

    filtered.sort(() => Math.random() - 0.5);

    state.flashcards.list = filtered;
    state.flashcards.index = 0;
    updateFlashcardUI();
  },

  // 4. 智慧辭典
  onDictSearch() {
    state.dictionary.currentPage = 1;
    this.filterDictionary();
  },

  onDictFilterChange() {
    state.dictionary.currentPage = 1;
    this.filterDictionary();
  },

  filterDictionary() {
    const searchVal = document.getElementById('dict-search-input').value.toLowerCase().trim();
    const cat = document.getElementById('dict-category-select').value;
    const lvl = document.getElementById('dict-level-select').value;

    let result = [...PAIWAN_WORDS];
    if (cat !== 'all') result = result.filter(w => w.category === cat);
    if (lvl !== 'all') result = result.filter(w => w.level === lvl);
    
    if (searchVal) {
      result = result.filter(w => 
        w.paiwan.toLowerCase().includes(searchVal) ||
        w.chinese.toLowerCase().includes(searchVal) ||
        w.code.toLowerCase().includes(searchVal) ||
        (w.alt && w.alt.toLowerCase().includes(searchVal))
      );
    }

    state.dictionary.filteredList = result;
    renderDictionaryTable();
  },

  dictNextPage() {
    const totalPages = Math.ceil(state.dictionary.filteredList.length / state.dictionary.pageSize);
    if (state.dictionary.currentPage < totalPages) {
      state.dictionary.currentPage++;
      renderDictionaryTable();
    }
  },

  dictPrevPage() {
    if (state.dictionary.currentPage > 1) {
      state.dictionary.currentPage--;
      renderDictionaryTable();
    }
  },

  // 5. 翻譯練習控制器 (對話 & 短文)
  switchPracticeTab(tab) {
    state.translation.currentTab = tab;
    document.querySelectorAll('#translation-view .teacher-tab').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`tab-practice-dialogue`).style.display = 'block'; // Ensure display

    if (tab === 'dialogue') {
      document.getElementById('tab-practice-dialogue').classList.add('active');
      document.getElementById('practice-dialogue-subview').style.display = 'block';
      document.getElementById('practice-story-subview').style.display = 'none';
      if (!state.translation.dialogue.currentId) {
        this.startDialoguePractice();
      }
    } else {
      document.getElementById('tab-practice-story').classList.add('active');
      document.getElementById('practice-dialogue-subview').style.display = 'none';
      document.getElementById('practice-story-subview').style.display = 'block';
      this.renderStoryPractice();
    }
  },

  // 生活對話氣泡室
  startDialoguePractice() {
    const id = document.getElementById('practice-dialogue-select').value;
    state.translation.dialogue.currentId = id;
    state.translation.dialogue.currentIndex = 0;
    
    const chatBox = document.getElementById('chat-messages-box');
    chatBox.innerHTML = '';

    document.getElementById('chat-complete-panel').style.display = 'none';
    document.getElementById('chat-interactive-panel').style.display = 'none';

    this.showNextDialogueBubble();
  },

  showNextDialogueBubble() {
    const diag = PAIWAN_DIALOGUES.find(d => d.id === state.translation.dialogue.currentId);
    const idx = state.translation.dialogue.currentIndex;
    const chatBox = document.getElementById('chat-messages-box');

    if (idx >= diag.sentences.length) {
      // 對話完成
      document.getElementById('chat-interactive-panel').style.display = 'none';
      document.getElementById('chat-complete-panel').style.display = 'block';
      return;
    }

    const currentLine = diag.sentences[idx];

    // 1. 建立「打字中」動畫氣泡
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble chat-bubble-left';
    typingBubble.id = 'chat-typing-temp';
    typingBubble.innerHTML = `
      <div class="bubble-speaker">${currentLine.speaker}</div>
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    chatBox.appendChild(typingBubble);
    chatBox.scrollTop = chatBox.scrollHeight;

    // 2. 延遲 1.2 秒後替換為真實排灣語文字泡泡，並帶出翻譯選項
    setTimeout(() => {
      typingBubble.remove();

      const realBubble = document.createElement('div');
      realBubble.className = 'chat-bubble chat-bubble-left';
      realBubble.id = `bubble-line-${idx}`;
      realBubble.innerHTML = `
        <div class="bubble-speaker">${currentLine.speaker}</div>
        <div style="font-weight: 800;">${currentLine.paiwan}</div>
        <div class="bubble-translation" id="trans-line-${idx}" style="display:none;"></div>
      `;
      chatBox.appendChild(realBubble);
      chatBox.scrollTop = chatBox.scrollHeight;

      // 載入中文翻譯答題面板
      const panel = document.getElementById('chat-interactive-panel');
      panel.style.display = 'block';
      document.getElementById('chat-question-text').innerText = `請選擇這一句「 ${currentLine.speaker} 」所說排灣語的中文意思：`;

      const optionsBox = document.getElementById('chat-options-container');
      optionsBox.innerHTML = '';

      currentLine.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => this.chooseDialogueTranslation(btn, opt);
        optionsBox.appendChild(btn);
      });

    }, 1200);
  },

  chooseDialogueTranslation(selectedBtn, selectedText) {
    const diag = PAIWAN_DIALOGUES.find(d => d.id === state.translation.dialogue.currentId);
    const idx = state.translation.dialogue.currentIndex;
    const currentLine = diag.sentences[idx];
    const correctText = currentLine.chinese;

    const allButtons = document.querySelectorAll('#chat-options-container .option-btn');

    if (selectedText === correctText) {
      // 答對了！
      allButtons.forEach(btn => btn.disabled = true);
      selectedBtn.style.background = 'var(--success)';
      selectedBtn.style.color = '#fff';
      selectedBtn.style.borderColor = 'var(--success)';

      // 顯示對話氣泡內部的中文翻譯
      const transDiv = document.getElementById(`trans-line-${idx}`);
      transDiv.innerText = `💡 中文：${correctText}`;
      transDiv.style.display = 'block';

      // 1.5 秒後進入下一句
      setTimeout(() => {
        state.translation.dialogue.currentIndex++;
        document.getElementById('chat-interactive-panel').style.display = 'none';
        this.showNextDialogueBubble();
      }, 1500);

    } else {
      // 答錯，紅字警告，可重試
      selectedBtn.disabled = true;
      selectedBtn.style.background = 'var(--danger)';
      selectedBtn.style.color = '#fff';
      selectedBtn.style.borderColor = 'var(--danger)';
    }
  },

  // 文化短文閱讀卡與 Tooltip 連動
  renderStoryPractice() {
    const id = document.getElementById('practice-story-select').value;
    state.translation.story.currentId = id;

    const story = PAIWAN_STORIES.find(s => s.id === id);
    const container = document.getElementById('story-paragraphs-container');
    container.innerHTML = '';

    story.paragraphs.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'story-card';
      
      // 將排灣語整句話切碎為單字，以便於點擊查字
      const wordsHtml = p.paiwan.split(' ').map(rawWord => {
        // 清理單字前尾標點
        const cleanWord = rawWord.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").toLowerCase().trim();
        const wordMatch = PAIWAN_WORDS.find(w => w.paiwan.toLowerCase().trim() === cleanWord);
        
        if (wordMatch) {
          // 在辭典中有 match，賦予 clickable 樣式
          return `<span class="clickable-word" onclick="app.showWordTooltip(event, '${wordMatch.paiwan}')">${rawWord}</span>`;
        } else {
          return rawWord;
        }
      }).join(' ');

      card.innerHTML = `
        <div class="story-line-paiwan">
          ${wordsHtml}
        </div>
        <div class="story-line-chinese" id="story-chinese-${idx}" style="display:none;">
          ${p.chinese}
        </div>
        <div style="text-align: right;">
          <button class="btn btn-secondary" id="btn-toggle-story-${idx}" onclick="app.toggleStoryParagraph(${idx})" style="padding:0.4rem 0.8rem; font-size:0.8rem;">
            👁️ 顯示中文對照
          </button>
        </div>
      `;
      container.appendChild(card);
    });
  },

  toggleStoryParagraph(idx) {
    const div = document.getElementById(`story-chinese-${idx}`);
    const btn = document.getElementById(`btn-toggle-story-${idx}`);
    if (div.style.display === 'none') {
      div.style.display = 'block';
      btn.innerText = '🙈 隱藏中文對照';
    } else {
      div.style.display = 'none';
      btn.innerText = '👁️ 顯示中文對照';
    }
  },

  showWordTooltip(e, paiwanSpelling) {
    e.stopPropagation(); // 阻止氣泡點擊冒泡，避免觸發 body 關閉 Tooltip

    // 關閉目前任何已經存在的 tooltip
    const oldTooltip = document.querySelector('.word-tooltip-container');
    if (oldTooltip) oldTooltip.remove();

    const word = PAIWAN_WORDS.find(w => w.paiwan.toLowerCase() === paiwanSpelling.toLowerCase());
    if (!word) return;

    // 建立 Tooltip element
    const tooltip = document.createElement('div');
    tooltip.className = 'word-tooltip-container';
    tooltip.innerHTML = `
      <div class="tooltip-header">
        <span class="tooltip-title">${word.paiwan}</span>
        <span class="badge badge-primary">${word.level}</span>
      </div>
      <p style="font-weight:600; margin-bottom:0.25rem;">中文：${word.chinese}</p>
      <p style="font-size:0.75rem; color:var(--text-muted);">類別：${word.category}</p>
      ${word.alt ? `<p style="font-size:0.75rem; color:var(--text-muted); font-style:italic;">備註：${word.alt}</p>` : ''}
    `;

    // 設定絕對定位 (出現在點擊位置的上方)
    document.body.appendChild(tooltip);
    const rect = e.target.getBoundingClientRect();
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    tooltip.style.left = `${rect.left + scrollLeft - (tooltip.offsetWidth / 2) + (rect.width / 2)}px`;
    tooltip.style.top = `${rect.top + scrollTop - tooltip.offsetHeight - 10}px`;
  },

  // 6. 模擬測驗控制器 (單字測驗 vs 生活對話測驗)
  onQuizTypeChange() {
    const selectedType = document.querySelector('input[name="quiz-type"]:checked').value;
    state.quiz.type = selectedType;

    const wordFilters = document.getElementById('quiz-word-filters');
    const dialogueFilters = document.getElementById('quiz-dialogue-filters');

    if (selectedType === 'word') {
      wordFilters.style.display = 'flex';
      dialogueFilters.style.display = 'none';
    } else {
      wordFilters.style.display = 'none';
      dialogueFilters.style.display = 'flex';
    }
  },

  startQuiz() {
    const nameField = document.getElementById('quiz-student-name');
    const name = nameField.value.trim();
    if (!name) {
      alert("請先輸入您的姓名或學號，以儲存測驗！");
      nameField.focus();
      return;
    }

    state.quiz.studentName = name;
    state.quiz.score = 0;
    state.quiz.wrongIds = [];
    state.quiz.currentIndex = 0;

    if (state.quiz.type === 'word') {
      this.generateWordQuiz();
    } else {
      this.generateDialogueQuiz();
    }
  },

  generateWordQuiz() {
    const lvl = document.getElementById('quiz-level-select').value;
    const cat = document.getElementById('quiz-category-select').value;

    let pool = [...PAIWAN_WORDS];
    if (lvl !== 'all') pool = pool.filter(w => w.level === lvl);
    if (cat !== 'all') pool = pool.filter(w => w.category === cat);

    if (pool.length < 4) {
      alert("此分類或級別下的單字數量不足，無法測驗！");
      return;
    }

    pool.sort(() => Math.random() - 0.5);
    const selected = pool.slice(0, 10);

    state.quiz.questions = selected.map(word => {
      const wrongPool = PAIWAN_WORDS.filter(w => w.id !== word.id);
      wrongPool.sort(() => Math.random() - 0.5);
      const wrongOptions = wrongPool.slice(0, 3).map(w => w.paiwan);
      const options = [word.paiwan, ...wrongOptions].sort(() => Math.random() - 0.5);

      return {
        word: word,
        questionText: `單字「 ${word.chinese} 」的排灣語拼寫是什麼？`,
        correctOption: word.paiwan,
        options: options
      };
    });

    this.startQuizSession("單字檢定模擬測驗");
  },

  generateDialogueQuiz() {
    // 展開所有情境對話的句子作為題目池
    const pool = [];
    PAIWAN_DIALOGUES.forEach(diag => {
      diag.sentences.forEach((line, sIdx) => {
        pool.push({
          diagId: diag.id,
          diagTitle: diag.title,
          sentenceIndex: sIdx,
          line: line
        });
      });
    });

    if (pool.length < 10) {
      alert("對話句子數量不足 10 句！");
      return;
    }

    // 隨機選出 10 句
    pool.sort(() => Math.random() - 0.5);
    const selected = pool.slice(0, 10);

    state.quiz.questions = selected.map(item => {
      // 選項直接使用已經內建在 dialogues_stories 中的 options
      const options = [...item.line.options].sort(() => Math.random() - 0.5);
      const questionId = `${item.diagId}-${item.sentenceIndex}`; // 對話代碼 (如 "d1-2")

      return {
        id: questionId,
        diagTitle: item.diagTitle,
        line: item.line,
        questionText: `在日常對話「${item.diagTitle}」中，以下這句話的正確中文翻譯是什麼？<br><br><span style="color:var(--secondary); font-size:1.4rem; font-weight:800;">「 ${item.line.speaker}：${item.line.paiwan} 」</span>`,
        correctOption: item.line.chinese,
        options: options
      };
    });

    this.startQuizSession("生活對話模擬測驗");
  },

  startQuizSession(title) {
    document.getElementById('quiz-setup-state').style.display = 'none';
    document.getElementById('quiz-result-state').style.display = 'none';
    document.getElementById('quiz-active-state').style.display = 'block';

    this.loadQuizQuestion(0);
  },

  loadQuizQuestion(index) {
    const q = state.quiz;
    q.currentIndex = index;
    q.isAnswered = false;

    const typeLabel = q.type === 'word' ? '單字測驗' : '對話測驗';
    document.getElementById('quiz-title-text').innerText = `${typeLabel} - 學生：${q.studentName}`;
    document.getElementById('quiz-question-counter').innerText = `第 ${index + 1} 題 / 共 10 題`;
    document.getElementById('quiz-progress-fill').style.width = `${((index + 1) / 10) * 100}%`;

    const currentQ = q.questions[index];
    document.getElementById('quiz-question-text').innerHTML = currentQ.questionText;

    const container = document.getElementById('quiz-options-container');
    container.innerHTML = '';

    currentQ.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerText = opt;
      btn.onclick = () => this.submitAnswer(btn, opt);
      container.appendChild(btn);
    });

    document.getElementById('quiz-next-btn').style.display = 'none';
    this.startQuizTimer();
  },

  startQuizTimer() {
    clearInterval(state.quiz.timer);
    state.quiz.timeLeft = 15;
    document.getElementById('quiz-time-left').innerText = state.quiz.timeLeft;

    state.quiz.timer = setInterval(() => {
      state.quiz.timeLeft--;
      document.getElementById('quiz-time-left').innerText = state.quiz.timeLeft;
      
      if (state.quiz.timeLeft <= 0) {
        clearInterval(state.quiz.timer);
        this.handleQuizTimeout();
      }
    }, 1000);
  },

  submitAnswer(selectedBtn, selectedVal) {
    const q = state.quiz;
    if (q.isAnswered) return;
    q.isAnswered = true;
    clearInterval(q.timer);

    const currentQ = q.questions[q.currentIndex];
    const optionButtons = document.querySelectorAll('.option-btn');

    optionButtons.forEach(btn => {
      btn.disabled = true;
      if (btn.innerText === currentQ.correctOption) {
        btn.style.borderColor = 'var(--success)';
        btn.style.background = 'rgba(16, 185, 129, 0.15)';
      }
    });

    if (selectedVal === currentQ.correctOption) {
      q.score += 10;
      selectedBtn.style.color = '#fff';
      selectedBtn.style.background = 'var(--success)';
    } else {
      // 答錯，儲存錯題 ID
      const wrongId = q.type === 'word' ? currentQ.word.id : currentQ.id;
      q.wrongIds.push(wrongId);
      selectedBtn.style.color = '#fff';
      selectedBtn.style.background = 'var(--danger)';
      selectedBtn.style.borderColor = 'var(--danger)';
    }

    setTimeout(() => {
      this.advanceQuiz();
    }, 1200);
  },

  handleQuizTimeout() {
    const q = state.quiz;
    q.isAnswered = true;
    const currentQ = q.questions[q.currentIndex];
    const wrongId = q.type === 'word' ? currentQ.word.id : currentQ.id;
    q.wrongIds.push(wrongId);

    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
      btn.disabled = true;
      if (btn.innerText === currentQ.correctOption) {
        btn.style.borderColor = 'var(--success)';
        btn.style.background = 'rgba(16, 185, 129, 0.15)';
      }
    });

    setTimeout(() => {
      this.advanceQuiz();
    }, 1200);
  },

  advanceQuiz() {
    const q = state.quiz;
    if (q.currentIndex < 9) {
      this.loadQuizQuestion(q.currentIndex + 1);
    } else {
      this.showQuizResult();
    }
  },

  async showQuizResult() {
    clearInterval(state.quiz.timer);
    const q = state.quiz;

    // 1. 上傳雲端後台
    await PaiwanDB.saveQuizResult(q.studentName, q.score, 10, q.wrongIds, q.type);

    // 2. 切換 UI
    document.getElementById('quiz-active-state').style.display = 'none';
    document.getElementById('quiz-result-state').style.display = 'block';

    document.getElementById('result-score-value').innerText = q.score;
    document.getElementById('result-student-title').innerText = `學生：${q.studentName} (${q.type === 'word' ? '單字測驗' : '對話測驗'})`;
    document.getElementById('result-wrong-count').innerText = q.wrongIds.length;

    let label = "再接再厲！";
    if (q.score === 100) label = "完美滿分！🎓";
    else if (q.score >= 90) label = "卓越非凡！🌟";
    else if (q.score >= 80) label = "表現優良！👍";
    else if (q.score >= 60) label = "恭喜及格！👏";
    document.getElementById('result-grade-label').innerText = label;

    // 3. 渲染診斷錯題表格
    const tableHeader = document.querySelector('#result-wrong-table q');
    const tableHead = document.querySelector('#result-wrong-table thead');
    const wrongBody = document.getElementById('result-wrong-table-body');
    wrongBody.innerHTML = '';

    if (q.type === 'word') {
      tableHead.innerHTML = `
        <tr>
          <th>中文</th>
          <th>正確族語拼音</th>
          <th>主題分類</th>
          <th>級別</th>
        </tr>
      `;
      if (q.wrongIds.length === 0) {
        wrongBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--success); font-weight: bold;">太棒了！無答錯的單字！</td></tr>`;
      } else {
        q.wrongIds.forEach(id => {
          const word = PAIWAN_WORDS.find(w => w.id === id);
          if (word) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td style="font-weight: 500;">${word.chinese}</td>
              <td style="font-weight: 700; color: var(--danger);">${word.paiwan}</td>
              <td><span class="badge badge-secondary">${word.category}</span></td>
              <td><span class="badge badge-primary">${word.level}</span></td>
            `;
            wrongBody.appendChild(tr);
          }
        });
      }
    } else {
      // 對話測驗錯題
      tableHead.innerHTML = `
        <tr>
          <th>情境主題</th>
          <th>族語句子</th>
          <th>正確中文翻譯</th>
        </tr>
      `;
      if (q.wrongIds.length === 0) {
        wrongBody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--success); font-weight: bold;">太棒了！無答錯的對話！</td></tr>`;
      } else {
        q.wrongIds.forEach(code => {
          const parts = code.split('-');
          if (parts.length === 2) {
            const diag = PAIWAN_DIALOGUES.find(d => d.id === parts[0]);
            if (diag) {
              const idx = parseInt(parts[1], 10);
              const sentence = diag.sentences[idx];
              const tr = document.createElement('tr');
              tr.innerHTML = `
                <td>${diag.title}</td>
                <td style="font-weight: 700; color: var(--danger);">${sentence.paiwan}</td>
                <td>${sentence.chinese}</td>
              `;
              wrongBody.appendChild(tr);
            }
          }
        });
      }
    }
  },

  resetQuizView() {
    document.getElementById('quiz-result-state').style.display = 'none';
    document.getElementById('quiz-active-state').style.display = 'none';
    document.getElementById('quiz-setup-state').style.display = 'block';
  },

  // 7. 教師看板邏輯
  async loadTeacherDashboard() {
    const data = await PaiwanDB.getTeacherDashboardData();

    // 更新指標卡片
    document.getElementById('stats-total-students').innerText = `${data.totalStudents} 人`;
    document.getElementById('stats-class-word-average').innerText = `${data.classWordAverage} 分`;
    document.getElementById('stats-class-dialogue-average').innerText = `${data.classDialogueAverage} 分`;

    // 渲染分數直條圖
    this.renderScoreChart(data.scoreRanges);

    // 渲染最常錯單字 (Top 5)
    const wrongWordBody = document.getElementById('stats-wrong-words-tbody');
    wrongWordBody.innerHTML = '';
    if (data.topWrongWords.length === 0) {
      wrongWordBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--success);">全班無單字錯題紀錄！</td></tr>`;
    } else {
      data.topWrongWords.slice(0, 5).forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 700; color: var(--danger);">${item.paiwan}</td>
          <td>${item.chinese}</td>
          <td><span class="badge badge-secondary">${item.category}</span></td>
          <td style="text-align: center; font-weight: 900; color: var(--danger); font-size: 1.1rem;">${item.count} 次</td>
        `;
        wrongWordBody.appendChild(tr);
      });
    }

    // 渲染最常錯對話句子 (Top 5)
    const wrongDiagBody = document.getElementById('stats-wrong-dialogues-tbody');
    wrongDiagBody.innerHTML = '';
    if (data.topWrongDialogues.length === 0) {
      wrongDiagBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--success);">全班無對話錯題紀錄！</td></tr>`;
    } else {
      data.topWrongDialogues.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${item.scenario}</td>
          <td style="font-weight: 700; color: var(--danger);">${item.paiwan}</td>
          <td>${item.chinese}</td>
          <td style="text-align: center; font-weight: 900; color: var(--danger); font-size: 1.1rem;">${item.count} 次</td>
        `;
        wrongDiagBody.appendChild(tr);
      });
    }

    // 渲染學生清單 (Tab 2)
    const studentsTbody = document.getElementById('teacher-students-tbody');
    studentsTbody.innerHTML = '';

    data.students.forEach(student => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight: 700;">${student.name}</td>
        <td>${student.class}</td>
        <td style="font-weight: 800; font-size: 1.05rem; color: var(--primary);">${student.averageWordScore || 0} 分</td>
        <td style="font-weight: 800; font-size: 1.05rem; color: var(--secondary);">${student.averageDialogueScore || 0} 分</td>
        <td>${student.totalWordQuizzes || 0} 次</td>
        <td>${student.totalDialogueQuizzes || 0} 次</td>
        <td style="text-align: center;">
          <button class="btn" onclick="app.showStudentDetails('${student.id}')" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; display: inline-flex;">
            🔍 詳細歷程
          </button>
        </td>
      `;
      studentsTbody.appendChild(tr);
    });
  },

  renderScoreChart(scoreRanges) {
    const isDark = state.theme === 'dark';
    const textColor = isDark ? '#f8fafc' : '#0f172a';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)';

    const ctx = document.getElementById('scoreDistributionChart').getContext('2d');
    
    if (state.teacher.chartInstance) {
      state.teacher.chartInstance.destroy();
    }

    const labels = Object.keys(scoreRanges.word);
    const wordVals = Object.values(scoreRanges.word);
    const dialogueVals = Object.values(scoreRanges.dialogue);

    state.teacher.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: '單字測驗',
            data: wordVals,
            backgroundColor: 'rgba(139, 92, 246, 0.65)',
            borderColor: 'hsl(263, 90%, 65%)',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: '對話測驗',
            data: dialogueVals,
            backgroundColor: 'rgba(20, 184, 166, 0.65)',
            borderColor: 'hsl(172, 90%, 45%)',
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            display: true, 
            labels: { color: textColor }
          },
          tooltip: {
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)',
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: 'rgba(148, 163, 184, 0.3)',
            borderWidth: 1
          }
        },
        scales: {
          y: {
            ticks: { color: textColor, stepSize: 1 },
            grid: { color: gridColor }
          },
          x: {
            ticks: { color: textColor },
            grid: { display: false }
          }
        }
      }
    });
  },

  switchTeacherTab(tabName) {
    state.teacher.currentTab = tabName;
    document.querySelectorAll('.teacher-tab').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.teacher-tab-content').forEach(cont => cont.style.display = 'none');

    if (tabName === 'overview') {
      document.getElementById('tab-class-overview').classList.add('active');
      document.getElementById('teacher-tab-overview').style.display = 'block';
    } else {
      document.getElementById('tab-student-list').classList.add('active');
      document.getElementById('teacher-tab-students').style.display = 'block';
    }
  },

  async showStudentDetails(studentId) {
    const students = await PaiwanDB.getStudents();
    const logs = await PaiwanDB.getQuizLogs();
    
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    document.getElementById('modal-student-name').innerText = `${student.name} 的學習歷程與檢診報告`;

    // 該學生的測驗記錄
    const sLogs = logs.filter(log => log.studentId === studentId).sort((a, b) => b.date.localeCompare(a.date));

    const historyTbody = document.getElementById('modal-history-tbody');
    historyTbody.innerHTML = '';
    
    sLogs.forEach(log => {
      const typeLabel = log.type === 'word' ? '📖 單字' : '💬 對話';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:700;">${typeLabel}</td>
        <td>${log.date}</td>
        <td style="font-weight:700; color:var(--primary);">${log.score} 分</td>
        <td>${log.total} 題</td>
        <td style="${log.wrongIds.length > 0 ? 'color:var(--danger); font-weight:700;' : 'color:var(--success);'}">${log.wrongIds.length} 題</td>
      `;
      historyTbody.appendChild(tr);
    });

    // 統計錯題與錯對話
    const wrongWords = [];
    const wrongDiagCodes = [];
    
    sLogs.forEach(log => {
      if (log.type === 'word') {
        log.wrongIds.forEach(id => {
          if (!wrongWords.includes(id)) wrongWords.push(id);
        });
      } else {
        log.wrongIds.forEach(code => {
          if (!wrongDiagCodes.includes(code)) wrongDiagCodes.push(code);
        });
      }
    });

    const wrongTbody = document.getElementById('modal-wrong-words-tbody');
    wrongTbody.innerHTML = '';

    if (wrongWords.length === 0 && wrongDiagCodes.length === 0) {
      wrongTbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--success); font-weight:bold;">表現非常完美，尚無答錯記錄！</td></tr>`;
      document.getElementById('student-detail-modal').classList.add('active');
      return;
    }

    // 1. 渲染單字錯題
    wrongWords.forEach(id => {
      const word = PAIWAN_WORDS.find(w => w.id === id);
      if (word) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>📖 單字</td>
          <td>${word.chinese}</td>
          <td style="font-weight:700; color:var(--danger);">${word.paiwan}</td>
        `;
        wrongTbody.appendChild(tr);
      }
    });

    // 2. 渲染對話錯題
    wrongDiagCodes.forEach(code => {
      const parts = code.split('-');
      if (parts.length === 2) {
        const diag = PAIWAN_DIALOGUES.find(d => d.id === parts[0]);
        if (diag) {
          const idx = parseInt(parts[1], 10);
          const sentence = diag.sentences[idx];
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>💬 對話 (${diag.title.split(' ')[0]})</td>
            <td>${sentence.chinese}</td>
            <td style="font-weight:700; color:var(--danger);">${sentence.paiwan}</td>
          `;
          wrongTbody.appendChild(tr);
        }
      }
    });

    document.getElementById('student-detail-modal').classList.add('active');
  },

  closeStudentModal() {
    document.getElementById('student-detail-modal').classList.remove('active');
  },

  async resetTeacherData() {
    if (confirm("確定重置嗎？這將清除所有新建學生資料，並將 5 位預載學生的資料重置回初始雙軌成績。")) {
      await PaiwanDB.resetData();
      await this.loadTeacherDashboard();
      alert("數據已重置！");
    }
  }
};

window.app = app;
