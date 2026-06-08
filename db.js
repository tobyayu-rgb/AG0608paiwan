/**
 * db.js - 模擬雲端後台資料庫模組 (基於 LocalStorage) - 支援單字與對話雙測驗
 */

const DB_KEYS = {
  STUDENTS: "paiwan_learning_students_v2",
  QUIZ_LOGS: "paiwan_learning_quiz_logs_v2",
};

// 預載的模擬歷史數據
const DEFAULT_STUDENTS = [
  { id: "s1", name: "法絲 (Vasi)", class: "四年級", averageWordScore: 82, averageDialogueScore: 80, totalWordQuizzes: 4, totalDialogueQuizzes: 2 },
  { id: "s2", name: "祝庫 (Tjuku)", class: "四年級", averageWordScore: 90, averageDialogueScore: 95, totalWordQuizzes: 5, totalDialogueQuizzes: 3 },
  { id: "s3", name: "拉娃 (Lawa)", class: "四年級", averageWordScore: 75, averageDialogueScore: 70, totalWordQuizzes: 3, totalDialogueQuizzes: 2 },
  { id: "s4", name: "達外 (Daway)", class: "四年級", averageWordScore: 68, averageDialogueScore: 60, totalWordQuizzes: 4, totalDialogueQuizzes: 2 },
  { id: "s5", name: "巴朗 (Palang)", class: "四年級", averageWordScore: 85, averageDialogueScore: 80, totalWordQuizzes: 2, totalDialogueQuizzes: 1 },
];

const DEFAULT_QUIZ_LOGS = [
  // s1 (Vasi) 單字與對話記錄
  { id: "q1", studentId: "s1", studentName: "法絲 (Vasi)", type: "word", date: "2026-06-05 10:15", score: 80, total: 10, wrongIds: [5, 12] },
  { id: "q2", studentId: "s1", studentName: "法絲 (Vasi)", type: "word", date: "2026-06-06 14:20", score: 70, total: 10, wrongIds: [14, 25, 30] },
  { id: "q3", studentId: "s1", studentName: "法絲 (Vasi)", type: "word", date: "2026-06-07 09:40", score: 90, total: 10, wrongIds: [8] },
  { id: "q4", studentId: "s1", studentName: "法絲 (Vasi)", type: "word", date: "2026-06-08 08:30", score: 90, total: 10, wrongIds: [21] },
  { id: "qd1", studentId: "s1", studentName: "法絲 (Vasi)", type: "dialogue", date: "2026-06-07 10:25", score: 80, total: 10, wrongIds: ["d1-2", "d2-0"] },
  { id: "qd2", studentId: "s1", studentName: "法絲 (Vasi)", type: "dialogue", date: "2026-06-08 09:00", score: 80, total: 10, wrongIds: ["d2-1", "d3-2"] },

  // s2 (Tjuku)
  { id: "q5", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "word", date: "2026-06-04 11:00", score: 100, total: 10, wrongIds: [] },
  { id: "q6", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "word", date: "2026-06-05 11:30", score: 90, total: 10, wrongIds: [15] },
  { id: "q7", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "word", date: "2026-06-06 16:05", score: 80, total: 10, wrongIds: [18, 22] },
  { id: "q8", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "word", date: "2026-06-07 15:20", score: 90, total: 10, wrongIds: [26] },
  { id: "q9", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "word", date: "2026-06-08 10:10", score: 90, total: 10, wrongIds: [15] },
  { id: "qd3", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "dialogue", date: "2026-06-06 10:00", score: 100, total: 10, wrongIds: [] },
  { id: "qd4", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "dialogue", date: "2026-06-07 16:15", score: 90, total: 10, wrongIds: ["d1-3"] },
  { id: "qd5", studentId: "s2", studentName: "祝庫 (Tjuku)", type: "dialogue", date: "2026-06-08 11:30", score: 95, total: 10, wrongIds: ["d3-1"] },

  // s3 (Lawa)
  { id: "q10", studentId: "s3", studentName: "拉娃 (Lawa)", type: "word", date: "2026-06-05 13:45", score: 60, total: 10, wrongIds: [6, 12, 18, 24] },
  { id: "q11", studentId: "s3", studentName: "拉娃 (Lawa)", type: "word", date: "2026-06-06 10:30", score: 80, total: 10, wrongIds: [14, 20] },
  { id: "q12", studentId: "s3", studentName: "拉娃 (Lawa)", type: "word", date: "2026-06-07 11:15", score: 85, total: 10, wrongIds: [29] },
  { id: "qd6", studentId: "s3", studentName: "拉娃 (Lawa)", type: "dialogue", date: "2026-06-06 11:00", score: 60, total: 10, wrongIds: ["d1-1", "d1-2", "d2-2", "d3-0"] },
  { id: "qd7", studentId: "s3", studentName: "拉娃 (Lawa)", type: "dialogue", date: "2026-06-07 14:30", score: 80, total: 10, wrongIds: ["d2-1", "d3-2"] },

  // s4 (Daway)
  { id: "q13", studentId: "s4", studentName: "達外 (Daway)", type: "word", date: "2026-06-04 09:15", score: 50, total: 10, wrongIds: [5, 10, 15, 20, 25] },
  { id: "q14", studentId: "s4", studentName: "達外 (Daway)", type: "word", date: "2026-06-05 15:50", score: 70, total: 10, wrongIds: [8, 12, 28] },
  { id: "q15", studentId: "s4", studentName: "達外 (Daway)", type: "word", date: "2026-06-07 14:05", score: 80, total: 10, wrongIds: [14, 22] },
  { id: "q16", studentId: "s4", studentName: "達外 (Daway)", type: "word", date: "2026-06-08 09:55", score: 72, total: 10, wrongIds: [10, 15] },
  { id: "qd8", studentId: "s4", studentName: "達外 (Daway)", type: "dialogue", date: "2026-06-05 16:30", score: 50, total: 10, wrongIds: ["d1-0", "d1-2", "d2-1", "d2-2", "d3-1"] },
  { id: "qd9", studentId: "s4", studentName: "達外 (Daway)", type: "dialogue", date: "2026-06-07 15:00", score: 70, total: 10, wrongIds: ["d1-3", "d2-0", "d3-2"] },

  // s5 (Palang)
  { id: "q17", studentId: "s5", studentName: "巴朗 (Palang)", type: "word", date: "2026-06-06 11:20", score: 80, total: 10, wrongIds: [5, 23] },
  { id: "q18", studentId: "s5", studentName: "巴朗 (Palang)", type: "word", date: "2026-06-07 10:50", score: 90, total: 10, wrongIds: [14] },
  { id: "qd10", studentId: "s5", studentName: "巴朗 (Palang)", type: "dialogue", date: "2026-06-07 11:30", score: 80, total: 10, wrongIds: ["d1-2", "d2-0"] },
];

const simulateDelay = (ms = 350) => new Promise(resolve => setTimeout(resolve, ms));

const PaiwanDB = {
  /**
   * 初始化資料庫，若無資料則寫入模擬數據
   */
  async init() {
    await simulateDelay(200);
    if (!localStorage.getItem(DB_KEYS.STUDENTS)) {
      localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(DEFAULT_STUDENTS));
    }
    if (!localStorage.getItem(DB_KEYS.QUIZ_LOGS)) {
      localStorage.setItem(DB_KEYS.QUIZ_LOGS, JSON.stringify(DEFAULT_QUIZ_LOGS));
    }
    return true;
  },

  /**
   * 取得所有學生清單
   */
  async getStudents() {
    await simulateDelay(200);
    const data = localStorage.getItem(DB_KEYS.STUDENTS);
    return data ? JSON.parse(data) : [];
  },

  /**
   * 取得所有測驗紀錄
   */
  async getQuizLogs() {
    await simulateDelay(200);
    const data = localStorage.getItem(DB_KEYS.QUIZ_LOGS);
    return data ? JSON.parse(data) : [];
  },

  /**
   * 儲存新的測驗結果，並自動更新/建立學生資訊
   * @param {string} studentName 學生姓名
   * @param {number} score 得分
   * @param {number} total 總題數
   * @param {Array<string|number>} wrongIds 答錯的單字 ID 或對話代碼
   * @param {string} type 測驗類型 'word' | 'dialogue'
   */
  async saveQuizResult(studentName, score, total, wrongIds, type = 'word') {
    await simulateDelay(450); // 模擬寫入雲端延遲
    const students = JSON.parse(localStorage.getItem(DB_KEYS.STUDENTS) || "[]");
    const quizLogs = JSON.parse(localStorage.getItem(DB_KEYS.QUIZ_LOGS) || "[]");

    // 尋找或建立學生
    let student = students.find(s => s.name.toLowerCase() === studentName.toLowerCase());
    if (!student) {
      student = {
        id: "s_" + Date.now(),
        name: studentName,
        class: "四年級", // 預設班級
        averageWordScore: type === 'word' ? score : 0,
        averageDialogueScore: type === 'dialogue' ? score : 0,
        totalWordQuizzes: type === 'word' ? 1 : 0,
        totalDialogueQuizzes: type === 'dialogue' ? 1 : 0
      };
      students.push(student);
    } else {
      if (type === 'word') {
        const oldTotal = student.totalWordQuizzes || 0;
        student.averageWordScore = Math.round((((student.averageWordScore || 0) * oldTotal) + score) / (oldTotal + 1));
        student.totalWordQuizzes = oldTotal + 1;
      } else {
        const oldTotal = student.totalDialogueQuizzes || 0;
        student.averageDialogueScore = Math.round((((student.averageDialogueScore || 0) * oldTotal) + score) / (oldTotal + 1));
        student.totalDialogueQuizzes = oldTotal + 1;
      }
    }

    // 建立測驗紀錄
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const newLog = {
      id: "q_" + Date.now(),
      studentId: student.id,
      studentName: student.name,
      type: type,
      date: formattedDate,
      score: score,
      total: total,
      wrongIds: wrongIds
    };
    quizLogs.push(newLog);

    // 寫回 LocalStorage
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(students));
    localStorage.setItem(DB_KEYS.QUIZ_LOGS, JSON.stringify(quizLogs));

    return { student, log: newLog };
  },

  /**
   * 取得教師看板統計分析資料
   */
  async getTeacherDashboardData() {
    await simulateDelay(300);
    const students = JSON.parse(localStorage.getItem(DB_KEYS.STUDENTS) || "[]");
    const logs = JSON.parse(localStorage.getItem(DB_KEYS.QUIZ_LOGS) || "[]");

    const wordLogs = logs.filter(l => l.type === 'word');
    const dialogueLogs = logs.filter(l => l.type === 'dialogue' || !l.type); // 相容舊資料

    // 1. 計算平均分數
    const wordAvg = wordLogs.length > 0
      ? Math.round(wordLogs.reduce((sum, log) => sum + log.score, 0) / wordLogs.length)
      : 0;
    const dialogueAvg = dialogueLogs.length > 0
      ? Math.round(dialogueLogs.reduce((sum, log) => sum + log.score, 0) / dialogueLogs.length)
      : 0;

    // 2. 統計各分數區間人數 (單字 vs 對話)
    const scoreRanges = {
      word: { "90-100分": 0, "80-89分": 0, "70-79分": 0, "60-69分": 0, "60分以下": 0 },
      dialogue: { "90-100分": 0, "80-89分": 0, "70-79分": 0, "60-69分": 0, "60分以下": 0 }
    };

    wordLogs.forEach(log => {
      if (log.score >= 90) scoreRanges.word["90-100分"]++;
      else if (log.score >= 80) scoreRanges.word["80-89分"]++;
      else if (log.score >= 70) scoreRanges.word["70-79分"]++;
      else if (log.score >= 60) scoreRanges.word["60-69分"]++;
      else scoreRanges.word["60分以下"]++;
    });

    dialogueLogs.forEach(log => {
      if (log.score >= 90) scoreRanges.dialogue["90-100分"]++;
      else if (log.score >= 80) scoreRanges.dialogue["80-89分"]++;
      else if (log.score >= 70) scoreRanges.dialogue["70-79分"]++;
      else if (log.score >= 60) scoreRanges.dialogue["60-69分"]++;
      else scoreRanges.dialogue["60分以下"]++;
    });

    // 3. 統計最常錯單字排行
    const wrongWordCounts = {};
    wordLogs.forEach(log => {
      log.wrongIds.forEach(id => {
        wrongWordCounts[id] = (wrongWordCounts[id] || 0) + 1;
      });
    });

    const sortedWrongWords = Object.entries(wrongWordCounts)
      .map(([id, count]) => {
        const wordInfo = typeof PAIWAN_WORDS !== 'undefined' 
          ? PAIWAN_WORDS.find(w => w.id === parseInt(id, 10)) 
          : null;
        return {
          id: parseInt(id, 10),
          paiwan: wordInfo ? wordInfo.paiwan : `單字 #${id}`,
          chinese: wordInfo ? wordInfo.chinese : "",
          category: wordInfo ? wordInfo.category : "",
          count: count
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 4. 統計最常錯對話句子排行
    const wrongDiagCounts = {};
    dialogueLogs.forEach(log => {
      log.wrongIds.forEach(diagCode => {
        wrongDiagCounts[diagCode] = (wrongDiagCounts[diagCode] || 0) + 1;
      });
    });

    const sortedWrongDialogues = Object.entries(wrongDiagCounts)
      .map(([code, count]) => {
        // code 格式為 "d1-2" (對話ID - 句子索引)
        const parts = code.split('-');
        let scenario = "生活對話";
        let sentenceText = code;
        let chineseText = "";
        
        if (parts.length === 2 && typeof PAIWAN_DIALOGUES !== 'undefined') {
          const diag = PAIWAN_DIALOGUES.find(d => d.id === parts[0]);
          if (diag) {
            scenario = diag.title;
            const idx = parseInt(parts[1], 10);
            if (idx >= 0 && idx < diag.sentences.length) {
              sentenceText = diag.sentences[idx].paiwan;
              chineseText = diag.sentences[idx].chinese;
            }
          }
        }
        return {
          code: code,
          scenario: scenario,
          paiwan: sentenceText,
          chinese: chineseText,
          count: count
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalStudents: students.length,
      totalQuizzes: logs.length,
      classWordAverage: wordAvg,
      classDialogueAverage: dialogueAvg,
      scoreRanges: scoreRanges,
      topWrongWords: sortedWrongWords,
      topWrongDialogues: sortedWrongDialogues,
      students: students,
      recentLogs: [...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
    };
  },

  /**
   * 清除所有數據，恢復預設值
   */
  async resetData() {
    await simulateDelay(200);
    localStorage.removeItem(DB_KEYS.STUDENTS);
    localStorage.removeItem(DB_KEYS.QUIZ_LOGS);
    await this.init();
    return true;
  }
};

// 掛載至全域
window.PaiwanDB = PaiwanDB;
