/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MonkeyType = 
  | 'chimpanzee'   // Normal, balanced
  | 'gorilla'      // Heavy, smashes through stone, slam skill
  | 'gibbon'       // Fast, speed boost skill
  | 'goldenSnub'   // Triple split skill
  | 'spider'       // Magnet force pulls bananas/coconuts
  | 'mandrill'     // Explodes on tap or impact
  | 'lemur'        // Highly bouncy, jumps up on tap
  | 'baboon';      // Emits sonic scream to push blocks

export interface Monkey {
  id: string;
  type: MonkeyType;
  name: string;
  abilityName: string;
  abilityDescription: string;
  radius: number;
  mass: number;
  color: string;
  skillUsed: boolean;
}

export type BlockMaterial = 'wood' | 'ice' | 'stone';

export interface Block {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  angle: number;
  angularVelocity: number;
  mass: number;
  material: BlockMaterial;
  health: number;
  maxHealth: number;
  frozen: boolean; // From Ice powerup
}

export interface Banana {
  id: string;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  isHidden: boolean; // Hidden bananas in stage
  value: number;
}

export interface Coconut {
  id: string;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  value: number; // Gives coconuts to spend in shop
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LevelConfig {
  id: number;
  name: string;
  background: string;
  monkeys: MonkeyType[];
  blocks: {
    x: number;
    y: number;
    width: number;
    height: number;
    material: BlockMaterial;
    angle?: number;
  }[];
  bananas: {
    x: number;
    y: number;
    isHidden?: boolean;
  }[];
  coconuts: {
    x: number;
    y: number;
  }[];
  threeStarScore: number;
  twoStarScore: number;
  oneStarScore: number;
}

export interface Achievement {
  id: string;
  titleKey: string;
  descKey: string;
  unlocked: boolean;
  progress: number;
  target: number;
  rewardCoconuts: number;
}

export interface LeaderboardEntry {
  playerName: string;
  score: number;
  level: number;
  stars: number;
  date: string;
}

export type LanguageCode = 
  | 'en' | 'hi' | 'es' | 'fr' | 'de' | 'pt' | 'it' | 'ja' 
  | 'ko' | 'zh' | 'ar' | 'ru' | 'tr' | 'vi' | 'th' | 'id';

export interface TranslationDict {
  title: string;
  play: string;
  selectLevel: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  score: string;
  highScore: string;
  bestScore: string;
  stars: string;
  achievements: string;
  leaderboard: string;
  coconuts: string;
  shop: string;
  itemEarthquake: string;
  itemEarthquakeDesc: string;
  itemIce: string;
  itemIceDesc: string;
  itemTarget: string;
  itemTargetDesc: string;
  skipLevel: string;
  continue: string;
  gameOver: string;
  stageCleared: string;
  nextLevel: string;
  mainMenu: string;
  rotateDevice: string;
  skillPrompt: string;
  tapToSkill: string;
  coconutsCollected: string;
  bananasCollected: string;
  bonusMonkeyScore: string;
  remainingMonkeys: string;
  victory: string;
  retry: string;
  exit: string;
  buy: string;
  equipped: string;
  levelNum: string;
  submitting: string;
  enterName: string;
  submitScore: string;
}

export const LANGUAGES: { code: LanguageCode; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'pt', name: 'Português' },
  { code: 'it', name: 'Italiano' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'zh', name: '简体中文' },
  { code: 'ar', name: 'العربية' },
  { code: 'ru', name: 'Русский' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'th', name: 'ไทย' },
  { code: 'id', name: 'Bahasa Indonesia' }
];

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    title: "Monkey Slingshot",
    play: "Play Game",
    selectLevel: "Select Level",
    difficulty: "Difficulty",
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
    score: "Score",
    highScore: "High Score",
    bestScore: "Best Score",
    stars: "Stars",
    achievements: "Achievements",
    leaderboard: "Leaderboards",
    coconuts: "Coconuts",
    shop: "Shop",
    itemEarthquake: "Earthquake",
    itemEarthquakeDesc: "Shake and damage all constructions!",
    itemIce: "Freeze Rain",
    itemIceDesc: "Freeze all constructions, making them super fragile!",
    itemTarget: "Banana Locator",
    itemTargetDesc: "Guides trajectory and pinpoints hidden bananas!",
    skipLevel: "Skip",
    continue: "Continue (+1 Monkey)",
    gameOver: "Game Over",
    stageCleared: "Stage Cleared!",
    nextLevel: "Next Level",
    mainMenu: "Main Menu",
    rotateDevice: "Tip: Rotate device to Landscape for best view!",
    skillPrompt: "Tap screen while monkey is in mid-air to trigger special skills!",
    tapToSkill: "Tap for Skill!",
    coconutsCollected: "Coconuts Got",
    bananasCollected: "Bananas Collected",
    bonusMonkeyScore: "Unused Monkeys Bonus",
    remainingMonkeys: "Remaining Monkeys",
    victory: "Victory!",
    retry: "Retry",
    exit: "Exit",
    buy: "Buy",
    equipped: "Equipped",
    levelNum: "Level",
    submitting: "Submitting...",
    enterName: "Enter Player Name",
    submitScore: "Submit Score"
  },
  hi: {
    title: "बंदर गोलेल",
    play: "खेलें",
    selectLevel: "स्तर चुनें",
    difficulty: "कठिनाई",
    easy: "आसान",
    medium: "मध्यम",
    hard: "कठिन",
    score: "अंक",
    highScore: "उच्चतम अंक",
    bestScore: "सर्वश्रेष्ठ अंक",
    stars: "सितारे",
    achievements: "उपलब्धियां",
    leaderboard: "लीडरबोर्ड",
    coconuts: "नारियल",
    shop: "दुकान",
    itemEarthquake: "भूकंप",
    itemEarthquakeDesc: "सभी संरचनाओं को हिलाएं और नुकसान पहुंचाएं!",
    itemIce: "बर्फबारी",
    itemIceDesc: "सभी ब्लॉकों को फ्रीज करें, उन्हें बेहद नाजुक बनाएं!",
    itemTarget: "केला खोजक",
    itemTargetDesc: "उड़ान पथ दिखाता है और छिपे हुए केलों को खोजता है!",
    skipLevel: "छोड़ें",
    continue: "जारी रखें (+1 बंदर)",
    gameOver: "खेल खत्म",
    stageCleared: "स्तर पार!",
    nextLevel: "अगला स्तर",
    mainMenu: "मुख्य मेनू",
    rotateDevice: "सुझाव: बेहतर अनुभव के लिए स्क्रीन को घुमाएं (Landscape)!",
    skillPrompt: "विशेष कौशल सक्रिय करने के लिए बंदर के हवा में रहने पर स्क्रीन पर टैप करें!",
    tapToSkill: "कौशल के लिए टैप करें!",
    coconutsCollected: "नारियल मिले",
    bananasCollected: "केले मिले",
    bonusMonkeyScore: "बचे हुए बंदरों का बोनस",
    remainingMonkeys: "बचे हुए बंदर",
    victory: "विजय!",
    retry: "फिर प्रयास करें",
    exit: "बाहर निकलें",
    buy: "खरीदें",
    equipped: "लैस",
    levelNum: "स्तर",
    submitting: "जमा किया जा रहा है...",
    enterName: "खिलाड़ी का नाम लिखें",
    submitScore: "अंक जमा करें"
  },
  es: {
    title: "Tirachinas de Monos",
    play: "Jugar",
    selectLevel: "Seleccionar Nivel",
    difficulty: "Dificultad",
    easy: "Fácil",
    medium: "Medio",
    hard: "Difícil",
    score: "Puntuación",
    highScore: "Puntuación Máxima",
    bestScore: "Mejor Puntuación",
    stars: "Estrellas",
    achievements: "Logros",
    leaderboard: "Tablas de Clasificación",
    coconuts: "Cocos",
    shop: "Tienda",
    itemEarthquake: "Terremoto",
    itemEarthquakeDesc: "¡Agita y daña todas las construcciones!",
    itemIce: "Lluvia Helada",
    itemIceDesc: "¡Congela todos los bloques, haciéndolos súper frágiles!",
    itemTarget: "Localizador de Plátanos",
    itemTargetDesc: "¡Muestra la trayectoria y ubica plátanos ocultos!",
    skipLevel: "Omitir",
    continue: "Continuar (+1 Mono)",
    gameOver: "Fin del Juego",
    stageCleared: "¡Nivel Superado!",
    nextLevel: "Siguiente Nivel",
    mainMenu: "Menú Principal",
    rotateDevice: "Consejo: ¡Rota el dispositivo a horizontal para ver mejor!",
    skillPrompt: "¡Toca la pantalla mientras el mono vuela para activar su habilidad!",
    tapToSkill: "¡Activar Habilidad!",
    coconutsCollected: "Cocos Obtenidos",
    bananasCollected: "Plátanos Obtenidos",
    bonusMonkeyScore: "Bono de Monos Restantes",
    remainingMonkeys: "Monos Restantes",
    victory: "¡Victoria!",
    retry: "Reintentar",
    exit: "Salir",
    buy: "Comprar",
    equipped: "Equipado",
    levelNum: "Nivel",
    submitting: "Enviando...",
    enterName: "Nombre del Jugador",
    submitScore: "Enviar Puntuación"
  },
  fr: {
    title: "Lance-Pierre de Singes",
    play: "Jouer",
    selectLevel: "Sélectionner Niveau",
    difficulty: "Difficulté",
    easy: "Facile",
    medium: "Moyen",
    hard: "Difficile",
    score: "Score",
    highScore: "Meilleur Score",
    bestScore: "Meilleur Score",
    stars: "Étoiles",
    achievements: "Succès",
    leaderboard: "Classement",
    coconuts: "Noix de Coco",
    shop: "Boutique",
    itemEarthquake: "Tremblement de Terre",
    itemEarthquakeDesc: "Secouez et endommagez toutes les structures !",
    itemIce: "Pluie de Glace",
    itemIceDesc: "Gelez tous les blocs pour les rendre ultra fragiles !",
    itemTarget: "Localisateur de Bananes",
    itemTargetDesc: "Affiche la trajectoire et révèle les bananes cachées !",
    skipLevel: "Passer",
    continue: "Continuer (+1 Singe)",
    gameOver: "Jeu Terminé",
    stageCleared: "Niveau Réussi !",
    nextLevel: "Niveau Suivant",
    mainMenu: "Menu Principal",
    rotateDevice: "Conseil : Tournez l'appareil en paysage pour un meilleur confort !",
    skillPrompt: "Touchez l'écran en plein vol pour activer les compétences !",
    tapToSkill: "Activer Compétence !",
    coconutsCollected: "Noix de Coco Obtenues",
    bananasCollected: "Bananes Collectées",
    bonusMonkeyScore: "Bonus de Singes Restants",
    remainingMonkeys: "Singes Restants",
    victory: "Victoire !",
    retry: "Réessayer",
    exit: "Quitter",
    buy: "Acheter",
    equipped: "Équipé",
    levelNum: "Niveau",
    submitting: "Envoi...",
    enterName: "Nom du Joueur",
    submitScore: "Envoyer le Score"
  },
  de: {
    title: "Affen-Steinschleuder",
    play: "Spielen",
    selectLevel: "Level wählen",
    difficulty: "Schwierigkeit",
    easy: "Einfach",
    medium: "Mittel",
    hard: "Schwer",
    score: "Punkte",
    highScore: "Bestleistung",
    bestScore: "Bester Score",
    stars: "Sterne",
    achievements: "Erfolge",
    leaderboard: "Bestenliste",
    coconuts: "Kokosnüsse",
    shop: "Laden",
    itemEarthquake: "Erdbeben",
    itemEarthquakeDesc: "Schüttle und beschädige alle Bauwerke!",
    itemIce: "Eisregen",
    itemIceDesc: "Gefriere alle Blöcke, sodass sie sofort zersplittern!",
    itemTarget: "Bananen-Sucher",
    itemTargetDesc: "Zeigt die Flugbahn und markiert versteckte Bananen!",
    skipLevel: "Überspringen",
    continue: "Weiter (+1 Affe)",
    gameOver: "Spiel vorbei",
    stageCleared: "Level geschafft!",
    nextLevel: "Nächstes Level",
    mainMenu: "Hauptmenü",
    rotateDevice: "Tipp: Drehe dein Gerät ins Querformat für die beste Ansicht!",
    skillPrompt: "Tippe in der Luft auf den Bildschirm, um Spezialkräfte zu aktivieren!",
    tapToSkill: "Fähigkeit zünden!",
    coconutsCollected: "Kokosnüsse erhalten",
    bananasCollected: "Bananen gesammelt",
    bonusMonkeyScore: "Bonus für ungenutzte Affen",
    remainingMonkeys: "Verbleibende Affen",
    victory: "Sieg!",
    retry: "Wiederholen",
    exit: "Beenden",
    buy: "Kaufen",
    equipped: "Ausgerüstet",
    levelNum: "Level",
    submitting: "Übermittlung...",
    enterName: "Spielername eingeben",
    submitScore: "Score senden"
  },
  pt: {
    title: "Estilingue de Macacos",
    play: "Jogar",
    selectLevel: "Selecionar Nível",
    difficulty: "Dificuldade",
    easy: "Fácil",
    medium: "Médio",
    hard: "Difícil",
    score: "Pontuação",
    highScore: "Pontuação Máxima",
    bestScore: "Melhor Pontuação",
    stars: "Estrelas",
    achievements: "Conquistas",
    leaderboard: "Placar de Líderes",
    coconuts: "Cocos",
    shop: "Loja",
    itemEarthquake: "Terremoto",
    itemEarthquakeDesc: "Sacuda e danifique todas as construções!",
    itemIce: "Chuva de Gelo",
    itemIceDesc: "Congele todos os blocos para torná-los super frágeis!",
    itemTarget: "Localizador de Bananas",
    itemTargetDesc: "Mostra a trajetória e destaca as bananas ocultas!",
    skipLevel: "Pular",
    continue: "Continuar (+1 Macaco)",
    gameOver: "Fim de Jogo",
    stageCleared: "Nível Concluído!",
    nextLevel: "Próximo Nível",
    mainMenu: "Menu Principal",
    rotateDevice: "Dica: Gire o dispositivo para Paisagem para melhor visualização!",
    skillPrompt: "Toque na tela com o macaco no ar para ativar a habilidade!",
    tapToSkill: "Ativar Habilidade!",
    coconutsCollected: "Cocos Coletados",
    bananasCollected: "Bananas Coletadas",
    bonusMonkeyScore: "Bônus de Macacos Restantes",
    remainingMonkeys: "Macacos Restantes",
    victory: "Vitória!",
    retry: "Repetir",
    exit: "Sair",
    buy: "Comprar",
    equipped: "Equipado",
    levelNum: "Nível",
    submitting: "Enviando...",
    enterName: "Nome do Jogador",
    submitScore: "Enviar Pontos"
  },
  it: {
    title: "Fionda delle Scimmie",
    play: "Gioca",
    selectLevel: "Seleziona Livello",
    difficulty: "Difficoltà",
    easy: "Facile",
    medium: "Medio",
    hard: "Difficile",
    score: "Punteggio",
    highScore: "Record",
    bestScore: "Miglior Punteggio",
    stars: "Stelle",
    achievements: "Obiettivi",
    leaderboard: "Classifiche",
    coconuts: "Noci di Cocco",
    shop: "Negozio",
    itemEarthquake: "Terremoto",
    itemEarthquakeDesc: "Scuoti e danneggia tutte le costruzioni!",
    itemIce: "Pioggia di Gelo",
    itemIceDesc: "Congela tutte le strutture rendendole fragilissime!",
    itemTarget: "Rilevatore di Banane",
    itemTargetDesc: "Mostra la traiettoria e scova le banane nascoste!",
    skipLevel: "Salta",
    continue: "Continua (+1 Scimmia)",
    gameOver: "Game Over",
    stageCleared: "Livello Superato!",
    nextLevel: "Prossimo Livello",
    mainMenu: "Menu Principale",
    rotateDevice: "Suggerimento: Ruota il dispositivo in orizzontale per giocare meglio!",
    skillPrompt: "Tocca lo schermo mentre la scimmia vola per attivare il potere!",
    tapToSkill: "Attiva Abilità!",
    coconutsCollected: "Noci di Cocco Raccolte",
    bananasCollected: "Banane Raccolte",
    bonusMonkeyScore: "Bonus Scimmie Inutilizzate",
    remainingMonkeys: "Scimmie Rimaste",
    victory: "Vittoria!",
    retry: "Riprova",
    exit: "Esci",
    buy: "Acquista",
    equipped: "Equipaggiato",
    levelNum: "Livello",
    submitting: "Invio...",
    enterName: "Nome del Giocatore",
    submitScore: "Invia Punteggio"
  },
  ja: {
    title: "モンキースリングショット",
    play: "プレイ",
    selectLevel: "ステージ選択",
    difficulty: "難易度",
    easy: "イージー",
    medium: "ノーマル",
    hard: "ハード",
    score: "スコア",
    highScore: "ハイスコア",
    bestScore: "自己ベスト",
    stars: "スター",
    achievements: "実績",
    leaderboard: "リーダーボード",
    coconuts: "ココナッツ",
    shop: "ショップ",
    itemEarthquake: "アースクエイク",
    itemEarthquakeDesc: "構造物を揺らして大ダメージを与える！",
    itemIce: "アイスフリーズ",
    itemIceDesc: "全てのブロックを凍らせて、一撃で破壊可能にする！",
    itemTarget: "バナナレーダー",
    itemTargetDesc: "軌道線を表示し、隠されたバナナの位置を特定する！",
    skipLevel: "スキップ",
    continue: "コンティニュー (+1匹)",
    gameOver: "ゲームオーバー",
    stageCleared: "ステージクリア！",
    nextLevel: "次のステージ",
    mainMenu: "メインメニュー",
    rotateDevice: "ヒント：画面を横向きに回転すると遊びやすくなります！",
    skillPrompt: "飛行中に画面をタップして、特殊スキルを発動させよう！",
    tapToSkill: "スキル発動！",
    coconutsCollected: "ココナッツ獲得",
    bananasCollected: "バナナ獲得",
    bonusMonkeyScore: "未使用モンキーボーナス",
    remainingMonkeys: "残りのモンキー",
    victory: "ビクトリー！",
    retry: "リトライ",
    exit: "終了",
    buy: "購入",
    equipped: "装備中",
    levelNum: "レベル",
    submitting: "送信中...",
    enterName: "プレイヤー名を入力",
    submitScore: "スコアを送信"
  },
  ko: {
    title: "원숭이 새총",
    play: "게임 시작",
    selectLevel: "스테이지 선택",
    difficulty: "난이도",
    easy: "쉬움",
    medium: "보통",
    hard: "어려움",
    score: "점수",
    highScore: "최고 점수",
    bestScore: "최고 기록",
    stars: "별",
    achievements: "업적",
    leaderboard: "리더보드",
    coconuts: "코코넛",
    shop: "상점",
    itemEarthquake: "지진",
    itemEarthquakeDesc: "모든 건축물을 흔들어 큰 피해를 줍니다!",
    itemIce: "아이스프리즈",
    itemIceDesc: "모든 블록을 얼려서 매우 깨지기 쉽게 만듭니다!",
    itemTarget: "바나나 탐지기",
    itemTargetDesc: "정확한 궤적을 보여주고 숨겨진 바나나를 표시합니다!",
    skipLevel: "건너뛰기",
    continue: "이어하기 (+1 원숭이)",
    gameOver: "게임 오버",
    stageCleared: "스테이지 클리어!",
    nextLevel: "다음 단계",
    mainMenu: "메인 메뉴",
    rotateDevice: "팁: 화면을 가로로 회전하면 더욱 쾌적하게 플레이할 수 있습니다!",
    skillPrompt: "원숭이가 날아가는 도중 화면을 누르면 스킬이 발동합니다!",
    tapToSkill: "스킬 발동!",
    coconutsCollected: "획득한 코코넛",
    bananasCollected: "획득한 바나나",
    bonusMonkeyScore: "남은 원숭이 보너스",
    remainingMonkeys: "남은 원숭이",
    victory: "승리!",
    retry: "재시도",
    exit: "나가기",
    buy: "구매",
    equipped: "장착됨",
    levelNum: "레벨",
    submitting: "등록 중...",
    enterName: "플레이어 이름 입력",
    submitScore: "점수 등록"
  },
  zh: {
    title: "猴子弹弓",
    play: "开始游戏",
    selectLevel: "选择关卡",
    difficulty: "难度",
    easy: "简单",
    medium: "普通",
    hard: "困难",
    score: "分数",
    highScore: "最高分",
    bestScore: "最佳纪录",
    stars: "星星",
    achievements: "成就",
    leaderboard: "排行榜",
    coconuts: "椰子",
    shop: "商店",
    itemEarthquake: "地震",
    itemEarthquakeDesc: "震动并摧毁所有建筑结构！",
    itemIce: "冰雨",
    itemIceDesc: "冰冻所有方块，使其变得极其脆弱易碎！",
    itemTarget: "香蕉定位器",
    itemTargetDesc: "指引飞行轨迹并精准定位隐藏的香蕉！",
    skipLevel: "跳过",
    continue: "继续 (+1 猴子)",
    gameOver: "游戏结束",
    stageCleared: "通关成功！",
    nextLevel: "下一关",
    mainMenu: "主菜单",
    rotateDevice: "提示：旋转屏幕至横屏以获得最佳视野！",
    skillPrompt: "在猴子飞行时轻触屏幕，释放它的专属特殊技能！",
    tapToSkill: "释放技能！",
    coconutsCollected: "收集椰子",
    bananasCollected: "收集香蕉",
    bonusMonkeyScore: "剩余猴子奖励分",
    remainingMonkeys: "剩余猴子",
    victory: "胜利！",
    retry: "重试",
    exit: "退出",
    buy: "购买",
    equipped: "已装备",
    levelNum: "关卡",
    submitting: "提交中...",
    enterName: "输入玩家姓名",
    submitScore: "提交分数"
  },
  ar: {
    title: "مقلاع القردة",
    play: "العب الآن",
    selectLevel: "اختر المرحلة",
    difficulty: "الصعوبة",
    easy: "سهل",
    medium: "متوسط",
    hard: "صعب",
    score: "النقاط",
    highScore: "أعلى نتيجة",
    bestScore: "أفضل نتيجة",
    stars: "النجوم",
    achievements: "الإنجازات",
    leaderboard: "لوحة الصدارة",
    coconuts: "جوز الهند",
    shop: "المتجر",
    itemEarthquake: "زلزال",
    itemEarthquakeDesc: "هز وإتلاف جميع الهياكل الإنشائية!",
    itemIce: "عاصفة جليدية",
    itemIceDesc: "تجميد جميع المكعبات لجعلها هشة للغاية!",
    itemTarget: "محدد الموز",
    itemTargetDesc: "يوضح مسار الطيران ويحدد مكان الموز المخفي!",
    skipLevel: "تخطي",
    continue: "استمرار (+1 قرد)",
    gameOver: "انتهت اللعبة",
    stageCleared: "تم اجتياز المرحلة!",
    nextLevel: "المرحلة التالية",
    mainMenu: "القائمة الرئيسية",
    rotateDevice: "تلميح: قم بتدوير الجهاز إلى الوضع الأفقي لرؤية أفضل!",
    skillPrompt: "انقر على الشاشة أثناء تحليق القرد في الهواء لتفعيل مهارته الفريدة!",
    tapToSkill: "تفعيل المهارة!",
    coconutsCollected: "جوز الهند المكتسب",
    bananasCollected: "الموز المجمع",
    bonusMonkeyScore: "مكافأة القردة المتبقية",
    remainingMonkeys: "القردة المتبقية",
    victory: "انتصار!",
    retry: "أعد المحاولة",
    exit: "خروج",
    buy: "شراء",
    equipped: "مجهز",
    levelNum: "مرحلة",
    submitting: "جاري الإرسال...",
    enterName: "أدخل اسم اللاعب",
    submitScore: "إرسال النتيجة"
  },
  ru: {
    title: "Обезьянья Рогатка",
    play: "Играть",
    selectLevel: "Выбор уровня",
    difficulty: "Сложность",
    easy: "Легко",
    medium: "Средне",
    hard: "Сложно",
    score: "Очки",
    highScore: "Рекорд",
    bestScore: "Лучший результат",
    stars: "Звёзды",
    achievements: "Достижения",
    leaderboard: "Таблица лидеров",
    coconuts: "Кокосы",
    shop: "Магазин",
    itemEarthquake: "Землетрясение",
    itemEarthquakeDesc: "Потрясите и повредите все конструкции!",
    itemIce: "Ледяной дождь",
    itemIceDesc: "Заморозьте все блоки, сделав их невероятно хрупкими!",
    itemTarget: "Банановый локатор",
    itemTargetDesc: "Показывает траекторию и подсвечивает скрытые бананы!",
    skipLevel: "Пропустить",
    continue: "Продолжить (+1 Обезьяна)",
    gameOver: "Игра окончена",
    stageCleared: "Уровень пройден!",
    nextLevel: "Следующий уровень",
    mainMenu: "Главное меню",
    rotateDevice: "Совет: поверните устройство горизонтально для лучшего обзора!",
    skillPrompt: "Коснитесь экрана во время полета обезьянки, чтобы активировать ее суперспособность!",
    tapToSkill: "Активировать навык!",
    coconutsCollected: "Собрано кокосов",
    bananasCollected: "Собрано бананов",
    bonusMonkeyScore: "Бонус за неиспользованных обезьян",
    remainingMonkeys: "Оставшиеся обезьяны",
    victory: "Победа!",
    retry: "Повторить",
    exit: "Выйти",
    buy: "Купить",
    equipped: "Экипировано",
    levelNum: "Уровень",
    submitting: "Отправка...",
    enterName: "Введите имя игрока",
    submitScore: "Отправить результат"
  },
  tr: {
    title: "Maymun Sapanı",
    play: "Oyuna Başla",
    selectLevel: "Bölüm Seç",
    difficulty: "Zorluk",
    easy: "Kolay",
    medium: "Orta",
    hard: "Zor",
    score: "Skor",
    highScore: "En Yüksek Skor",
    bestScore: "En İyi Skor",
    stars: "Yıldızlar",
    achievements: "Başarımlar",
    leaderboard: "Liderlik Tablosu",
    coconuts: "Hindistan Cevizleri",
    shop: "Mağaza",
    itemEarthquake: "Deprem",
    itemEarthquakeDesc: "Tüm yapıları sallar ve hasar verir!",
    itemIce: "Buz Yağmuru",
    itemIceDesc: "Tüm blokları dondurarak aşırı kırılgan hale getirir!",
    itemTarget: "Muz Bulucu",
    itemTargetDesc: "Uçuş rotasını gösterir ve gizli muzların yerini belirler!",
    skipLevel: "Geç",
    continue: "Devam Et (+1 Maymun)",
    gameOver: "Oyun Bitti",
    stageCleared: "Bölüm Geçildi!",
    nextLevel: "Sonraki Bölüm",
    mainMenu: "Ana Menü",
    rotateDevice: "İpucu: En iyi görünüm için cihazı yatay konuma getirin!",
    skillPrompt: "Özel yetenekleri tetiklemek için maymun havadayken ekrana dokunun!",
    tapToSkill: "Yeteneği Kullan!",
    coconutsCollected: "Kazanılan Hindistan Cevizi",
    bananasCollected: "Toplanan Muzlar",
    bonusMonkeyScore: "Kullanılmayan Maymun Bonusu",
    remainingMonkeys: "Kalan Maymunlar",
    victory: "Zafer!",
    retry: "Tekrar Dene",
    exit: "Çıkış",
    buy: "Satın Al",
    equipped: "Kullanımda",
    levelNum: "Bölüm",
    submitting: "Gönderiliyor...",
    enterName: "Oyuncu Adını Girin",
    submitScore: "Skoru Gönder"
  },
  vi: {
    title: "Súng Cao Su Khỉ",
    play: "Chơi Game",
    selectLevel: "Chọn Màn Chơi",
    difficulty: "Độ Khó",
    easy: "Dễ",
    medium: "Trung Bình",
    hard: "Khó",
    score: "Điểm Số",
    highScore: "Điểm Kỷ Lục",
    bestScore: "Điểm Cao Nhất",
    stars: "Sao",
    achievements: "Thành Tựu",
    leaderboard: "Bảng Xếp Hạng",
    coconuts: "Trái Dừa",
    shop: "Cửa Hàng",
    itemEarthquake: "Động Đất",
    itemEarthquakeDesc: "Rung lắc và gây sát thương cho toàn bộ công trình!",
    itemIce: "Đóng Băng",
    itemIceDesc: "Đóng băng toàn bộ khối gỗ/đá để khiến chúng dễ vỡ!",
    itemTarget: "Định Vị Chuối",
    itemTargetDesc: "Hiển thị đường bay chính xác và phát hiện chuối ẩn!",
    skipLevel: "Bỏ Qua",
    continue: "Tiếp Tục (+1 Khỉ)",
    gameOver: "Trò Chơi Kết Thúc",
    stageCleared: "Vượt Màn Thành Công!",
    nextLevel: "Màn Tiếp Theo",
    mainMenu: "Menu Chính",
    rotateDevice: "Mẹo: Xoay ngang màn hình để có trải nghiệm tốt nhất!",
    skillPrompt: "Chạm vào màn hình khi khỉ đang bay để kích hoạt kỹ năng đặc biệt!",
    tapToSkill: "Kích Hoạt Kỹ Năng!",
    coconutsCollected: "Dừa Thu Thập",
    bananasCollected: "Chuối Thu Thập",
    bonusMonkeyScore: "Điểm Thưởng Khỉ Chưa Dùng",
    remainingMonkeys: "Số Khỉ Còn Lại",
    victory: "Chiến Thắng!",
    retry: "Chơi Lại",
    exit: "Thoát",
    buy: "Mua",
    equipped: "Đang Dùng",
    levelNum: "Màn",
    submitting: "Đang gửi...",
    enterName: "Nhập tên người chơi",
    submitScore: "Gửi Điểm"
  },
  th: {
    title: "หนังสติ๊กเจ้าจ๋อ",
    play: "เริ่มเล่น",
    selectLevel: "เลือกด่าน",
    difficulty: "ความยาก",
    easy: "ง่าย",
    medium: "ปานกลาง",
    hard: "ยาก",
    score: "คะแนน",
    highScore: "คะแนนสูงสุด",
    bestScore: "สถิติที่ดีที่สุด",
    stars: "ดาว",
    achievements: "ความสำเร็จ",
    leaderboard: "กระดานผู้นำ",
    coconuts: "มะพร้าว",
    shop: "ร้านค้า",
    itemEarthquake: "แผ่นดินไหว",
    itemEarthquakeDesc: "เขย่าและทำลายสิ่งก่อสร้างทั้งหมดทันที!",
    itemIce: "ฝนน้ำแข็ง",
    itemIceDesc: "แช่แข็งวัตถุทั้งหมดเพื่อให้พังทลายได้ง่ายมาก!",
    itemTarget: "เครื่องตรวจจับกล้วย",
    itemTargetDesc: "แสดงเส้นทางการยิงและค้นหากล้วยที่ซ่อนอยู่!",
    skipLevel: "ข้าม",
    continue: "เล่นต่อ (+1 ตัว)",
    gameOver: "เกมโอเวอร์",
    stageCleared: "ผ่านด่านแล้ว!",
    nextLevel: "ด่านต่อไป",
    mainMenu: "เมนูหลัก",
    rotateDevice: "คำแนะนำ: หมุนโทรศัพท์เป็นแนวนอนเพื่อมุมมองที่ดีที่สุด!",
    skillPrompt: "แตะหน้าจอขณะที่ลิงอยู่กลางอากาศเพื่อใช้สกิลพิเศษ!",
    tapToSkill: "ใช้สกิล!",
    coconutsCollected: "มะพร้าวที่ได้รับ",
    bananasCollected: "กล้วยที่เก็บได้",
    bonusMonkeyScore: "โบนัสลิงที่ไม่ได้ใช้",
    remainingMonkeys: "ลิงที่เหลืออยู่",
    victory: "ชนะแล้ว!",
    retry: "ลองใหม่",
    exit: "ออก",
    buy: "ซื้อ",
    equipped: "ติดตั้งแล้ว",
    levelNum: "ด่าน",
    submitting: "กำลังส่ง...",
    enterName: "ใส่ชื่อผู้เล่น",
    submitScore: "ส่งคะแนน"
  },
  id: {
    title: "Katapel Monyet",
    play: "Mulai Main",
    selectLevel: "Pilih Level",
    difficulty: "Kesulitan",
    easy: "Mudah",
    medium: "Sedang",
    hard: "Sulit",
    score: "Skor",
    highScore: "Skor Tertinggi",
    bestScore: "Skor Terbaik",
    stars: "Bintang",
    achievements: "Pencapaian",
    leaderboard: "Papan Peringkat",
    coconuts: "Kelapa",
    shop: "Toko",
    itemEarthquake: "Gempa Bumi",
    itemEarthquakeDesc: "Guncang dan beri kerusakan pada semua konstruksi!",
    itemIce: "Hujan Es",
    itemIceDesc: "Bekukan semua balok agar menjadi sangat rapuh!",
    itemTarget: "Pencari Pisang",
    itemTargetDesc: "Tunjukkan lintasan terbang dan temukan pisang tersembunyi!",
    skipLevel: "Lewati",
    continue: "Lanjutkan (+1 Monyet)",
    gameOver: "Game Over",
    stageCleared: "Level Selesai!",
    nextLevel: "Level Berikutnya",
    mainMenu: "Menu Utama",
    rotateDevice: "Tips: Putar perangkat ke Lanskap untuk tampilan terbaik!",
    skillPrompt: "Ketuk layar saat monyet melayang untuk memicu kemampuan khusus!",
    tapToSkill: "Picu Kemampuan!",
    coconutsCollected: "Kelapa Didapat",
    bananasCollected: "Pisang Dikumpulkan",
    bonusMonkeyScore: "Bonus Monyet Tersisa",
    remainingMonkeys: "Sisa Monyet",
    victory: "Kemenangan!",
    retry: "Ulangi",
    exit: "Keluar",
    buy: "Beli",
    equipped: "Terpasang",
    levelNum: "Level",
    submitting: "Mengirim...",
    enterName: "Masukkan Nama Pemain",
    submitScore: "Kirim Skor"
  }
};
