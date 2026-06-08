/**
 * dialogues_stories.js - 生活對話與閱讀短文資料庫
 */

const PAIWAN_DIALOGUES = [
  {
    id: "d1",
    title: "日常問候與近況 (Greetings)",
    sentences: [
      {
        speaker: "艾萊 (Alais)",
        paiwan: "ljiavaqi! kemuda sun?",
        chinese: "你好！你好嗎？",
        options: ["你好！你好嗎？", "再見！你要去哪？", "謝謝！你幾歲了？", "對不起！我不認識你。"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "bulay a ku lisin. kemuda sun uta?",
        chinese: "我很好。你呢？",
        options: ["我很好。你呢？", "我很累。他呢？", "我不知道。誰呢？", "我回來了。去哪？"]
      },
      {
        speaker: "艾萊 (Alais)",
        paiwan: "saqetju ku ulu. djemulung ku mareka lisin.",
        chinese: "我頭痛。工作很累。",
        options: ["我頭痛。工作很累。", "我肚子痛。不想去學校。", "我腳受傷。不能去打球。", "我感冒了。想回家睡覺。"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "kivaqusun! pacunu ta ising.",
        chinese: "多休息！去看醫生。",
        options: ["多休息！去看醫生。", "快點去！去上課了。", "去吃飯！多吃水果。", "別哭了！去睡覺吧。"]
      }
    ]
  },
  {
    id: "d2",
    title: "在部落商店購物 (Shopping)",
    sentences: [
      {
        speaker: "艾萊 (Alais)",
        paiwan: "kemuda mareka vata tucu?",
        chinese: "這個地瓜怎麼賣？",
        options: ["這個地瓜怎麼賣？", "這個香蕉好吃嗎？", "你要買什麼蔬菜？", "這裡有賣小米嗎？"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "ta pulq a tayal a ita vata.",
        chinese: "一個地瓜十塊錢。",
        options: ["一個地瓜十塊錢。", "一串香蕉五十塊錢。", "一把青菜二十塊錢。", "一包小米一百塊錢。"]
      },
      {
        speaker: "艾萊 (Alais)",
        paiwan: "ku ta kivaqu sepatj.",
        chinese: "我要買四個。",
        options: ["我要買四個。", "我要買三個。", "我不要買地瓜。", "我要退貨這兩個。"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "sepatj a pulq a tayal. avar sun.",
        chinese: "總共是四十塊錢。謝謝你。",
        options: ["總共是四十塊錢。謝謝你。", "總共是一百塊錢。找你錢。", "總共是三十塊錢。不用找。", "總共是十塊錢。不客氣。"]
      }
    ]
  },
  {
    id: "d3",
    title: "詢問時間與相約散步 (Daily Appointment)",
    sentences: [
      {
        speaker: "艾萊 (Alais)",
        paiwan: "kemuda na milimilingan tucu?",
        chinese: "現在幾點了？",
        options: ["現在幾點了？", "今天是星期幾？", "現在天氣怎麼樣？", "你要去哪裡散步？"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "tjelu a milimilingan tucu.",
        chinese: "現在是三點鐘。",
        options: ["現在是三點鐘。", "現在是五點鐘。", "現在是十二點鐘。", "現在是兩點半。"]
      },
      {
        speaker: "艾萊 (Alais)",
        paiwan: "vaiki a ljemizav ta qinaljan.",
        chinese: "我們一起去部落散步吧。",
        options: ["我們一起去部落散步吧。", "我們一起去河邊游泳吧。", "我們一起去山上打獵吧。", "我們一起去教室看書吧。"]
      },
      {
        speaker: "庫勒勒 (Kulele)",
        paiwan: "vaiki! bulay a qadaw tucu.",
        chinese: "走吧！今天天氣很好。",
        options: ["走吧！今天天氣很好。", "不行！等一下會下雨。", "再見！我要回家了。", "謝謝！我不想去。"]
      }
    ]
  }
];

const PAIWAN_STORIES = [
  {
    id: "s1",
    title: "神聖陶壺的傳說 (Legend of the Ceramic Pot)",
    paragraphs: [
      {
        paiwan: "kadjunangan nua paiwan, na qaljupen a katsas ta vulung.",
        chinese: "在排灣族的土地上，百步蛇守護著陶壺。"
      },
      {
        paiwan: "sepaqadilj a qadaw ta qabu nua djarang.",
        chinese: "太陽在陶壺裡面生下了珍貴的蛋。"
      },
      {
        paiwan: "kadjalanan ta mamazangiljan nua mareka katsas.",
        chinese: "蛋孵化之後，誕生了排灣族的首領（貴族）。"
      }
    ]
  },
  {
    id: "s2",
    title: "排灣族收穫祭 (Harvest Festival - Masalut)",
    paragraphs: [
      {
        paiwan: "tua vulan a alu, djemulung a masalut nua paiwan.",
        chinese: "在每年八月的時候，排灣族人會舉辦盛大的收穫祭。"
      },
      {
        paiwan: "vadisi ta mamazangiljan, sa djemulung ta djulis.",
        chinese: "大家會向頭目獻上收成，並且聚在一起跳傳統的圍舞。"
      },
      {
        paiwan: "sevalit ta na kemasi tua na vuvu a patsalivat.",
        chinese: "這是為了傳承與延續來自祖先留下來的寶貴文化。"
      }
    ]
  }
];

// 掛載至全域
window.PAIWAN_DIALOGUES = PAIWAN_DIALOGUES;
window.PAIWAN_STORIES = PAIWAN_STORIES;
