import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView,
  Animated, PanResponder, Vibration, Modal, Alert, SafeAreaView, Dimensions, Easing
} from 'react-native';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_W } = Dimensions.get('window');
const BOARD_SIZE = 7;
const CELL_SIZE = Math.floor((Math.min(SCREEN_W, 420) - 48) / BOARD_SIZE);

const PETS = [
  {
    id: 'dog', name: '旺財', emoji: '🐶', tier: '基礎', price: 300, starter: true,
    skillName: '忠犬尋寶', skillDesc: '隨機敲碎場上 2 塊木/石/鐵障礙物',
    skins: [
      { id: 'dog_s1', name: '神探福爾摩斯', badge: '🔍', border: '#8D6E63', bg: '#EFEBE9', price: 380, desc: '英倫格紋偵探裝＋放大鏡' },
      { id: 'dog_s2', name: '星際宇航員', badge: '🪐', border: '#1E88E5', bg: '#E3F2FD', price: 380, desc: '太空頭盔＋星光粒子光框' },
    ]
  },
  {
    id: 'cat', name: '咪咪', emoji: '🐱', tier: '基礎', price: 300, starter: true,
    skillName: '貓爪橫掃', skillDesc: '隨機消除一整橫排（7格）方塊與障礙',
    skins: [
      { id: 'cat_s1', name: '和風武士貓', badge: '🌸', border: '#EC407A', bg: '#FCE4EC', price: 380, desc: '櫻花武士道＋落櫻劍氣' },
      { id: 'cat_s2', name: '魔法小女巫', badge: '🧹', border: '#8E24AA', bg: '#F3E5F5', price: 380, desc: '紫晶巫師帽＋飛天掃帚' },
    ]
  },
  {
    id: 'rabbit', name: '雪球', emoji: '🐰', tier: '基礎', price: 300, starter: true,
    skillName: '兔兔狂跳', skillDesc: '隨機在棋盤上生成 2 顆超級炸彈',
    skins: [
      { id: 'rabbit_s1', name: '愛麗絲紳士兔', badge: '⏱️', border: '#00ACC1', bg: '#E0F7FA', price: 380, desc: '奇幻懷錶＋童話撲克牌' },
      { id: 'rabbit_s2', name: '賽博電音兔', badge: '⚡', border: '#00E676', bg: '#E8F5E9', price: 380, desc: '霓虹耳機＋未來閃電框' },
    ]
  },
  {
    id: 'panda', name: '胖達', emoji: '🐻', tier: '進階', price: 880,
    skillName: '泰山壓頂', skillDesc: '直接轟炸棋盤正中央 3×3（共9格）',
    skins: [
      { id: 'panda_s1', name: '功夫宗師', badge: '☯️', border: '#2E7D32', bg: '#E8F5E9', price: 680, desc: '太極陰陽袍＋翠竹光環' },
      { id: 'panda_s2', name: '重金屬鼓手', badge: '🎸', border: '#D32F2F', bg: '#FFEBEE', price: 680, desc: '搖滾電吉他＋烈焰紅黑框' },
    ]
  },
  {
    id: 'fox', name: '阿狸', emoji: '🦊', tier: '進階', price: 880,
    skillName: '靈狐變身', skillDesc: '將場上部分動物同化為旺財觸發大連消',
    skins: [
      { id: 'fox_s1', name: '神社九尾巫女', badge: '⛩️', border: '#FF6F00', bg: '#FFF8E1', price: 680, desc: '鳥居巫女服＋金色狐火' },
      { id: 'fox_s2', name: '怪盜基德紳士', badge: '🎩', border: '#3949AB', bg: '#E8EAF6', price: 680, desc: '白色高禮帽＋鑽石單片鏡' },
    ]
  },
  {
    id: 'frog', name: '呱呱', emoji: '🐸', tier: '進階', price: 880,
    skillName: '長舌捲擊', skillDesc: '隨機消除一整直列（7格）方塊與障礙',
    skins: [
      { id: 'frog_s1', name: '忍者蛙影', badge: '🥷', border: '#37474F', bg: '#ECEFF1', price: 680, desc: '暗夜手裏劍＋疾風忍裝' },
      { id: 'frog_s2', name: '皇室青蛙王子', badge: '👑', border: '#FBC02D', bg: '#FFFDE7', price: 680, desc: '純金皇冠＋皇家金絲邊' },
    ]
  },
  {
    id: 'pig', name: '嘟嘟', emoji: '🐷', tier: '進階', price: 880,
    skillName: '金豬聚財', skillDesc: '本關過關獲得的遊戲金幣直接翻倍（×2）',
    skins: [
      { id: 'pig_s1', name: '加勒比海盜王', badge: '🏴‍☠️', border: '#4E342E', bg: '#EFEBE9', price: 680, desc: '海盜船長帽＋黃金寶藏箱' },
      { id: 'pig_s2', name: '米其林三星大廚', badge: '🍳', border: '#FB8C00', bg: '#FFF3E0', price: 680, desc: '主廚高帽＋黃金平底鍋' },
    ]
  },
  {
    id: 'lion', name: '雷歐', emoji: '🦁', tier: '稀有', price: 1688,
    skillName: '百獸之王', skillDesc: '咆哮震波對全場所有障礙物造成 1 點傷害',
    skins: [
      { id: 'lion_s1', name: '埃及法老王', badge: '🏺', border: '#FFA000', bg: '#FFF8E1', price: 1280, desc: '金字塔聖殿＋太陽神權杖' },
      { id: 'lion_s2', name: '斯巴達角鬥士', badge: '🛡️', border: '#C62828', bg: '#FFEBEE', price: 1280, desc: '羅馬戰盔＋赤紅戰盾' },
    ]
  },
  {
    id: 'penguin', name: '企鵝', emoji: '🐧', tier: '稀有', price: 1688,
    skillName: '冰川凍結', skillDesc: '立即為本關增加 +5 步剩餘步數',
    skins: [
      { id: 'penguin_s1', name: '北歐維京戰士', badge: '🪓', border: '#0288D1', bg: '#E1F5FE', price: 1280, desc: '寒冰雙戰斧＋極光冰晶框' },
      { id: 'penguin_s2', name: '夏威夷衝浪客', badge: '🏄', border: '#00897B', bg: '#E0F2F1', price: 1280, desc: '扶桑花圈＋碧海衝浪板' },
    ]
  },
  {
    id: 'koala', name: '考拉', emoji: '🐨', tier: '稀有', price: 1688,
    skillName: '悠閒小憩', skillDesc: '重新洗牌棋盤並生成 1 顆彩虹球',
    skins: [
      { id: 'koala_s1', name: '睡衣派對夢想家', badge: '🌙', border: '#5E35B1', bg: '#EDE7F6', price: 1280, desc: '星月睡帽＋夢幻星雲枕' },
      { id: 'koala_s2', name: '叢林探險家', badge: '🧭', border: '#558B2F', bg: '#F1F8E9', price: 1280, desc: '古蹟指南針＋翡翠探險帽' },
    ]
  },
  {
    id: 'tiger', name: '虎爺', emoji: '🐯', tier: '稀有', price: 1688,
    skillName: '猛虎下山', skillDesc: '同時轟碎棋盤兩條對角線（大「✕」字型）',
    skins: [
      { id: 'tiger_s1', name: '未來重裝機甲', badge: '🤖', border: '#455A64', bg: '#ECEFF1', price: 1280, desc: '鈦合金裝甲＋雷射核心' },
      { id: 'tiger_s2', name: '新春舞獅財神', badge: '🏮', border: '#D50000', bg: '#FFEBEE', price: 1280, desc: '喜慶紅燈籠＋招財金元寶' },
    ]
  },
  {
    id: 'unicorn', name: '獨角獸', emoji: '🦄', tier: '神寵', price: 5880, god: true,
    skillName: '終極彩虹風暴', skillDesc: '召喚彩虹球並清空全場兩色動物',
    skins: [
      { id: 'unicorn_s1', name: '星穹天馬・創世神諭', badge: '🌌', border: '#AA00FF', bg: '#F3E5F5', price: 2880, desc: '七彩極光聖杯＋星系流光框' },
    ]
  },
  {
    id: 'dragon', name: '小青龍', emoji: '🐉', tier: '神寵', price: 5880, god: true,
    skillName: '真龍滅世', skillDesc: '龍息同時轟碎雙橫排＋雙直列（「井」字全清）',
    skins: [
      { id: 'dragon_s1', name: '紫金帝王・九天應龍', badge: '⚡', border: '#6200EA', bg: '#EDE7F6', price: 2880, desc: '帝王紫金龍紋＋九天雷電珠' },
    ]
  },
  {
    id: 'owl', name: '貓頭鷹博士', emoji: '🦉', tier: '神寵', price: 5880, god: true,
    skillName: '時空賢者', skillDesc: '三重神技：粉碎 4 塊障礙＋額外 +6 步＋生成 1 顆炸彈',
    skins: [
      { id: 'owl_s1', name: '蒸氣龐克・時間領主', badge: '⏳', border: '#6D4C41', bg: '#EFEBE9', price: 2880, desc: '古銅機械齒輪＋時空沙漏' },
    ]
  },
];

const BASIC_ANIMALS = [
  { id: 'dog', emoji: '🐶' },
  { id: 'cat', emoji: '🐱' },
  { id: 'rabbit', emoji: '🐰' },
  { id: 'panda', emoji: '🐻' },
  { id: 'fox', emoji: '🦊' },
  { id: 'frog', emoji: '🐸' },
];

const COIN_PACKS = [
  { id: 'coins_28', hkd: 28, base: 300, bonus: 0, total: 300, tag: '入門體驗' },
  { id: 'coins_48', hkd: 48, base: 520, bonus: 80, total: 600, tag: '加贈 15%' },
  { id: 'coins_108', hkd: 108, base: 1200, bonus: 300, total: 1500, tag: '🔥 最受歡迎', hot: true },
  { id: 'coins_216', hkd: 216, base: 2500, bonus: 700, total: 3200, tag: '超值禮包' },
  { id: 'coins_532', hkd: 532, base: 6200, bonus: 1800, total: 8000, tag: '👑 至尊神寵包', best: true },
];

const MINI_BOSSES = [
  { name: '暗夜蝙蝠王', emoji: '🦇' },
  { name: '星雲章魚怪', emoji: '🐙' },
  { name: '幻影幽靈王', emoji: '👻' },
  { name: '隕石巨蠍怪', emoji: '🦂' },
];

const LEVELS = [
  {
    level: 1, title: '綠野初遇', theme: 'forest', moves: 22, animalCount: 3,
    shape: 'full', obstacles: [{ r: 3, c: 2, hp: 1 }, { r: 3, c: 3, hp: 1 }, { r: 3, c: 4, hp: 1 }],
    collect: null, chameleons: 0, boss: null, reward: 120
  },
  {
    level: 2, title: '十字聖殿', theme: 'forest', moves: 24, animalCount: 3,
    shape: 'cross', obstacles: [{ r: 2, c: 3, hp: 1 }, { r: 4, c: 3, hp: 1 }, { r: 3, c: 2, hp: 1 }, { r: 3, c: 4, hp: 1 }],
    collect: { id: 'cat', emoji: '🐱', name: '咪咪', count: 18 }, chameleons: 0, boss: null, reward: 150
  },
  {
    level: 3, title: '變色龍峽谷', theme: 'forest', moves: 26, animalCount: 4,
    shape: 'hourglass', obstacles: [{ r: 4, c: 2, hp: 1 }, { r: 4, c: 3, hp: 2 }, { r: 4, c: 4, hp: 1 }],
    collect: null, chameleons: 4, boss: null, reward: 180
  },
  {
    level: 4, title: '回字迷宮', theme: 'beach', moves: 26, animalCount: 4,
    shape: 'hollow', obstacles: [{ r: 1, c: 3, hp: 2 }, { r: 5, c: 3, hp: 2 }, { r: 3, c: 1, hp: 2 }, { r: 3, c: 5, hp: 2 }],
    collect: { id: 'dog', emoji: '🐶', name: '旺財', count: 22 }, chameleons: 0, boss: null, reward: 220
  },
  {
    level: 5, title: '愛心海灣', theme: 'beach', moves: 28, animalCount: 5,
    shape: 'diamond', obstacles: [{ r: 3, c: 3, hp: 3 }, { r: 2, c: 3, hp: 2 }, { r: 4, c: 3, hp: 2 }],
    collect: { id: 'rabbit', emoji: '🐰', name: '雪球', count: 20 }, chameleons: 2, boss: null, reward: 260
  },
];

const getLevelConfig = (lvl) => {
  if (lvl % 50 === 0) {
    return {
      level: lvl,
      title: `👑 星界大魔王`,
      theme: 'starlight_mega',
      moves: 35,
      animalCount: 5,
      shape: 'diamond',
      obstacles: [{ r: 2, c: 3, hp: 3 }, { r: 4, c: 3, hp: 3 }, { r: 3, c: 2, hp: 3 }, { r: 3, c: 4, hp: 3 }],
      collect: null,
      chameleons: 0,
      boss: { name: '混沌星界魔王', emoji: '👹', maxHp: 35, isMega: true },
      reward: 2000 + lvl * 20,
    };
  }
  if (lvl % 10 === 0) {
    const mb = MINI_BOSSES[(lvl / 10 - 1) % MINI_BOSSES.length];
    return {
      level: lvl,
      title: `🌌 星光小Boss`,
      theme: 'starlight',
      moves: 28,
      animalCount: 4,
      shape: 'cross',
      obstacles: [{ r: 3, c: 2, hp: 2 }, { r: 3, c: 4, hp: 2 }],
      collect: null,
      chameleons: 0,
      boss: { name: mb.name, emoji: mb.emoji, maxHp: 15, isMega: false },
      reward: 500 + lvl * 15,
    };
  }
  if (lvl <= LEVELS.length) return LEVELS[lvl - 1];
  const shapes = ['full', 'cross', 'hourglass', 'hollow', 'diamond'];
  const themes = ['forest', 'beach', 'snow'];
  const shape = shapes[(lvl - 1) % shapes.length];
  const theme = themes[Math.floor((lvl - 1) / 3) % themes.length];
  const animalCount = lvl <= 4 ? 4 : lvl <= 7 ? 5 : 6;
  const targetPet = BASIC_ANIMALS[lvl % animalCount];
  return {
    level: lvl,
    title: `奇幻第 ${lvl} 關`,
    theme,
    moves: 25 + (lvl % 5),
    animalCount,
    shape,
    obstacles: [
      { r: 2, c: 2, hp: 1 }, { r: 2, c: 4, hp: 1 },
      { r: 3, c: 3, hp: 3 }, { r: 4, c: 2, hp: 2 }, { r: 4, c: 4, hp: 2 }
    ],
    collect: { id: targetPet.id, emoji: targetPet.emoji, name: '萌寵', count: 18 + (lvl % 8) },
    chameleons: lvl % 2 === 1 ? 3 : 0,
    boss: null,
    reward: 150 + lvl * 15,
  };
};

const isCellActive = (shape, r, c) => {
  if (shape === 'cross') {
    if ((r < 2 || r > 4) && (c < 2 || c > 4)) return false;
  } else if (shape === 'hourglass') {
    export default function App() {
  const [tab, setTab] = useState('map');
  const [coins, setCoins] = useState(500);
  const [unlockedPets, setUnlockedPets] = useState([]);
  const [equippedPet, setEquippedPet] = useState('dog');
  const [unlockedSkins, setUnlockedSkins] = useState([]);
  const [equippedSkins, setEquippedSkins] = useState({});
  const [maxLevel, setMaxLevel] = useState(1);
  const [isVip, setIsVip] = useState(false);
  const [checkedDays, setCheckedDays] = useState([]);
  const [items, setItems] = useState({ hammer: 3, bomb: 2, rainbow: 1 });
  const [starterModal, setStarterModal] = useState(false);

  const [curLevel, setCurLevel] = useState(1);
  const [board, setBoard] = useState([]);
  const [movesLeft, setMovesLeft] = useState(20);
  const [collectedCount, setCollectedCount] = useState(0);
  const [chameleonsRescued, setChameleonsRescued] = useState(0);
  const [bossHp, setBossHp] = useState(0);
  const [skillUsed, setSkillUsed] = useState(false);
  const [doubleCoinBuff, setDoubleCoinBuff] = useState(false);
  const [activeTool, setActiveTool] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [winModal, setWinModal] = useState(false);
  const [loseModal, setLoseModal] = useState(false);
  const [adPlaying, setAdPlaying] = useState(false);
  const [lastReward, setLastReward] = useState(0);
  const [blastPos, setBlastPos] = useState(null);
  const [shuffleToast, setShuffleToast] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [expandedPetId, setExpandedPetId] = useState(null);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const blastScale = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const dropAnims = useRef(
    Array.from({ length: BOARD_SIZE }, () =>
      Array.from({ length: BOARD_SIZE }, () => new Animated.Value(0))
    )
  ).current;

  const bgmRef = useRef(null);
  const soundsRef = useRef({});
  const stateRef = useRef({});

  // 背景飄動循環動畫（雲朵、星光、花瓣）
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 3500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // 讀取本地存檔
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('PETPOP_SAVE_V3');
        if (raw) {
          const d = JSON.parse(raw);
          if (d.coins !== undefined) setCoins(d.coins);
          if (d.unlockedPets) setUnlockedPets(d.unlockedPets);
          if (d.equippedPet) setEquippedPet(d.equippedPet);
          if (d.unlockedSkins) setUnlockedSkins(d.unlockedSkins);
          if (d.equippedSkins) setEquippedSkins(d.equippedSkins);
          if (d.maxLevel) setMaxLevel(d.maxLevel);
          if (d.isVip) setIsVip(d.isVip);
          if (d.checkedDays) setCheckedDays(d.checkedDays);
          if (d.items) setItems(d.items);
          if (!d.unlockedPets || d.unlockedPets.length === 0) setStarterModal(true);
        } else {
          setStarterModal(true);
        }
      } catch (e) {
        setStarterModal(true);
      }
    })();
  }, []);

  useEffect(() => {
    const saveObj = { coins, unlockedPets, equippedPet, unlockedSkins, equippedSkins, maxLevel, isVip, checkedDays, items };
    AsyncStorage.setItem('PETPOP_SAVE_V3', JSON.stringify(saveObj)).catch(() => {});
  }, [coins, unlockedPets, equippedPet, unlockedSkins, equippedSkins, maxLevel, isVip, checkedDays, items]);

  // 修復版 Android 外放喇叭聲音與背景音樂系統
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: false,
          playThroughEarpieceAndroid: false,
        });
        const { sound: bgm } = await Audio.Sound.createAsync(
          require('./assets/bgm.wav'),
          { isLooping: true, volume: 0.75, shouldPlay: true }
        );
        if (mounted) {
          bgmRef.current = bgm;
          await bgm.playAsync().catch(() => {});
        }
        const sFiles = {
          pop: require('./assets/pop.wav'),
          boom: require('./assets/boom.wav'),
          wood: require('./assets/wood.wav'),
          stone: require('./assets/stone.wav'),
          iron: require('./assets/iron.wav'),
          win: require('./assets/win.wav'),
        };
        for (const k of Object.keys(sFiles)) {
          const { sound } = await Audio.Sound.createAsync(sFiles[k], { volume: 1.0 });
          soundsRef.current[k] = sound;
        }
      } catch (e) {}
    })();
    return () => {
      mounted = false;
      if (bgmRef.current) bgmRef.current.unloadAsync().catch(() => {});
      Object.values(soundsRef.current).forEach(s => s && s.unloadAsync().catch(() => {}));
    };
  }, []);

  // 點擊畫面時確保背景音樂已喚醒播放
  const ensureBgmPlaying = async () => {
    try {
      if (musicOn && bgmRef.current) {
        const status = await bgmRef.current.getStatusAsync();
        if (status.isLoaded && !status.isPlaying) {
          await bgmRef.current.playAsync();
        }
      }
    } catch (e) {}
  };

  const toggleMusic = async () => {
    const next = !musicOn;
    setMusicOn(next);
    try {
      if (bgmRef.current) {
        if (next) await bgmRef.current.playAsync();
        else await bgmRef.current.pauseAsync();
      }
    } catch (e) {}
  };

  const playSfx = async (key) => {
    try {
      await ensureBgmPlaying();
      const s = soundsRef.current[key];
      if (s) await s.replayAsync();
    } catch (e) {}
  };

  const triggerBombVisual = (r, c) => {
    playSfx('boom');
    Vibration.vibrate([0, 80, 40, 140]);
    setBlastPos({ r, c });
    blastScale.setValue(0.2);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 12, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -12, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 9, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -9, duration: 45, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.spring(blastScale, { toValue: 1.6, friction: 4, useNativeDriver: true }),
        Animated.timing(blastScale, { toValue: 0, duration: 220, useNativeDriver: true }),
      ])
    ]).start(() => setBlastPos(null));
  };

  const triggerDropAnim = (dropMap) => {
    const anims = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const dist = dropMap[r][c];
        if (dist > 0) {
          dropAnims[r][c].setValue(-dist * CELL_SIZE);
          anims.push(
            Animated.spring(dropAnims[r][c], {
              toValue: 0,
              friction: 6,
              tension: 65,
              useNativeDriver: true,
            })
          );
        }
      }
    }
    if (anims.length > 0) Animated.parallel(anims).start();
  };

  const randomAnimal = (count = 6) => {
    const pool = BASIC_ANIMALS.slice(0, Math.max(3, Math.min(6, count)));
    const a = pool[Math.floor(Math.random() * pool.length)];
    return { type: a.id, emoji: a.emoji, special: null, hp: 0, isChameleon: false };
  };

  // 若無任何可消除的三連組合，自動重新洗牌
  const ensurePlayableBoard = (g, cfg, notify = false) => {
    let cur = g.map(row => row.map(c => (c ? { ...c } : null)));
    let tries = 0;
    while (!hasAnyValidMove(cur) && tries < 25) {
      tries++;
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (cur[r][c] && cur[r][c].type !== 'obstacle' && !cur[r][c].isChameleon && !cur[r][c].special) {
            cur[r][c] = randomAnimal(cfg.animalCount);
          }
        }
      }
    }
    if (tries > 0 && notify) {
      setShuffleToast(true);
      playSfx('win');
      setTimeout(() => setShuffleToast(false), 1600);
    }
    return cur;
  };
      const startLevel = (lvl) => {
    ensureBgmPlaying();
    const cfg = getLevelConfig(lvl);
    let grid = Array.from({ length: BOARD_SIZE }, (_, r) =>
      Array.from({ length: BOARD_SIZE }, (_, c) => {
        if (!isCellActive(cfg.shape, r, c)) return null;
        return randomAnimal(cfg.animalCount);
      })
    );

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (!grid[r][c]) continue;
        while (
          (c >= 2 && grid[r][c - 1] && grid[r][c - 2] && grid[r][c - 1].type === grid[r][c].type && grid[r][c - 2].type === grid[r][c].type) ||
          (r >= 2 && grid[r - 1][c] && grid[r - 2][c] && grid[r - 1][c].type === grid[r][c].type && grid[r - 2][c].type === grid[r][c].type)
        ) {
          grid[r][c] = randomAnimal(cfg.animalCount);
        }
      }
    }

    cfg.obstacles.forEach(ob => {
      if (grid[ob.r] && grid[ob.r][ob.c]) {
        grid[ob.r][ob.c] = { type: 'obstacle', emoji: '', special: null, hp: ob.hp, isChameleon: false };
      }
    });

    let spawned = 0;
    if (cfg.chameleons > 0) {
      for (let c = 1; c < BOARD_SIZE - 1 && spawned < Math.min(2, cfg.chameleons); c += 2) {
        for (let r = 0; r < BOARD_SIZE; r++) {
          if (grid[r][c] && grid[r][c].type !== 'obstacle') {
            grid[r][c] = { type: 'chameleon', emoji: '🦎', special: null, hp: 0, isChameleon: true };
            spawned++;
            break;
          }
        }
      }
    }

    grid = ensurePlayableBoard(grid, cfg, false);

    setCurLevel(lvl);
    setBoard(grid);
    setMovesLeft(cfg.moves);
    setCollectedCount(0);
    setChameleonsRescued(0);
    setBossHp(cfg.boss ? cfg.boss.maxHp : 0);
    setSkillUsed(false);
    setDoubleCoinBuff(false);
    setActiveTool(null);
    setSelectedCell(null);
    setWinModal(false);
    setLoseModal(false);
    setTab('game');
  };

  const findMatches = (g) => {
    const matched = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false));
    let found = false;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE - 2; c++) {
        const a = g[r][c], b = g[r][c + 1], d = g[r][c + 2];
        if (a && b && d && a.type !== 'obstacle' && !a.isChameleon && a.type === b.type && a.type === d.type) {
          matched[r][c] = matched[r][c + 1] = matched[r][c + 2] = true;
          found = true;
        }
      }
    }
    for (let c = 0; c < BOARD_SIZE; c++) {
      for (let r = 0; r < BOARD_SIZE - 2; r++) {
        const a = g[r][c], b = g[r + 1][c], d = g[r + 2][c];
        if (a && b && d && a.type !== 'obstacle' && !a.isChameleon && a.type === b.type && a.type === d.type) {
          matched[r][c] = matched[r + 1][c] = matched[r + 2][c] = true;
          found = true;
        }
      }
    }
    return { matched, found };
  };

  const applyGravityAndRefill = (g, cfg, rescuedSoFar) => {
    const next = g.map(row => row.map(cell => (cell ? { ...cell } : null)));
    const dropMap = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
    let newlyRescued = 0;

    for (let c = 0; c < BOARD_SIZE; c++) {
      let bottomR = -1;
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        if (isCellActive(cfg.shape, r, c)) {
          bottomR = r;
          break;
        }
      }
      if (bottomR !== -1 && next[bottomR][c] && next[bottomR][c].isChameleon) {
        next[bottomR][c] = null;
        newlyRescued++;
        playSfx('win');
      }
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      let writeR = BOARD_SIZE - 1;
      while (writeR >= 0 && !isCellActive(cfg.shape, writeR, c)) writeR--;

      for (let r = writeR; r >= 0; r--) {
        if (!isCellActive(cfg.shape, r, c)) continue;
        if (next[r][c] !== null) {
          if (r !== writeR) {
            next[writeR][c] = next[r][c];
            next[r][c] = null;
            dropMap[writeR][c] = writeR - r;
          }
          writeR--;
          while (writeR >= 0 && !isCellActive(cfg.shape, writeR, c)) writeR--;
        }
      }

      let emptyCount = 0;
      for (let r = writeR; r >= 0; r--) {
        if (isCellActive(cfg.shape, r, c)) emptyCount++;
      }
      let currentChameleons = 0;
      next.forEach(row => row.forEach(cell => { if (cell && cell.isChameleon) currentChameleons++; }));

      for (let r = writeR; r >= 0; r--) {
        if (!isCellActive(cfg.shape, r, c)) continue;
        if (cfg.chameleons > 0 && (rescuedSoFar + newlyRescued + currentChameleons) < cfg.chameleons && currentChameleons < 2 && c % 2 === 1) {
          next[r][c] = { type: 'chameleon', emoji: '🦎', special: null, hp: 0, isChameleon: true };
          currentChameleons++;
        } else {
          next[r][c] = randomAnimal(cfg.animalCount);
        }
        dropMap[r][c] = emptyCount;
      }
    }

    triggerDropAnim(dropMap);
    return { next, newlyRescued };
  };

  const resolveBoard = (startGrid, lvl, curMoves, curCol, curCham, curBossHp, hasDouble) => {
    const cfg = getLevelConfig(lvl);
    let g = startGrid.map(row => row.map(cell => (cell ? { ...cell } : null)));
    let totalCollected = curCol;
    let totalRescued = curCham;
    let remBossHp = curBossHp;

    const stepCascade = () => {
      const { matched, found } = findMatches(g);
      if (!found) {
        const grav = applyGravityAndRefill(g, cfg, totalRescued);
        g = ensurePlayableBoard(grav.next, cfg, true);
        totalRescued += grav.newlyRescued;
        setBoard(g);
        setCollectedCount(totalCollected);
        setChameleonsRescued(totalRescued);
        setBossHp(remBossHp);
        checkEndCondition(g, cfg, curMoves, totalCollected, totalRescued, remBossHp, hasDouble);
        return;
      }

      playSfx('pop');
      if (remBossHp > 0) remBossHp = Math.max(0, remBossHp - 1);
      const hitObs = new Set();
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (matched[r][c] && g[r][c]) {
            if (cfg.collect && g[r][c].type === cfg.collect.id) totalCollected++;
            if (g[r][c].special === 'bomb') {
              triggerBombVisual(r, c);
              if (remBossHp > 0) remBossHp = Math.max(0, remBossHp - 3);
              for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                  const nr = r + dr, nc = c + dc;
                  if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && g[nr][nc]) {
                    if (g[nr][nc].type === 'obstacle') hitObs.add(`${nr},${nc}`);
                    else if (!g[nr][nc].isChameleon) {
                      if (cfg.collect && g[nr][nc].type === cfg.collect.id) totalCollected++;
                      g[nr][nc] = null;
                    }
                  }
                }
              }
            }
            g[r][c] = null;
            dirs.forEach(([dr, dc]) => {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && g[nr][nc] && g[nr][nc].type === 'obstacle') {
                hitObs.add(`${nr},${nc}`);
              }
            });
          }
        }
      }

      hitObs.forEach(key => {
        const [or, oc] = key.split(',').map(Number);
        const ob = g[or][oc];
        if (ob && ob.type === 'obstacle') {
          if (ob.hp === 3) playSfx('iron');
          else if (ob.hp === 2) playSfx('stone');
          else playSfx('wood');
          ob.hp -= 1;
          if (ob.hp <= 0) g[or][oc] = null;
        }
      });

      const grav = applyGravityAndRefill(g, cfg, totalRescued);
      g = grav.next;
      totalRescued += grav.newlyRescued;
      setBoard([...g]);
      setCollectedCount(totalCollected);
      setChameleonsRescued(totalRescued);
      setBossHp(remBossHp);
      setTimeout(stepCascade, 260);
    };

    setTimeout(stepCascade, 120);
  };

  const checkEndCondition = (g, cfg, moves, col, cham, remBoss, hasDouble) => {
    let obsLeft = 0;
    g.forEach(row => row.forEach(cell => { if (cell && cell.type === 'obstacle') obsLeft++; }));
    const colDone = !cfg.collect || col >= cfg.collect.count;
    const chamDone = cfg.chameleons === 0 || cham >= cfg.chameleons;
    const bossDone = !cfg.boss || remBoss <= 0;

    if (obsLeft === 0 && colDone && chamDone && bossDone) {
      playSfx('win');
      const mult = (hasDouble ? 2 : 1) * (isVip ? 1.5 : 1);
      const earned = Math.round((cfg.reward + moves * 10) * mult);
      setLastReward(earned);
      setCoins(prev => prev + earned);
      if (cfg.level >= maxLevel) setMaxLevel(cfg.level + 1);
      setWinModal(true);
    } else if (moves <= 0) {
      setLoseModal(true);
    }
  };

  const attemptSwap = (r1, c1, r2, c2) => {
    ensureBgmPlaying();
    if (r2 < 0 || r2 >= BOARD_SIZE || c2 < 0 || c2 >= BOARD_SIZE) return;
    const a = board[r1][c1], b = board[r2][c2];
    if (!a || !b || a.type === 'obstacle' || b.type === 'obstacle') return;

    const next = board.map(row => row.map(cell => (cell ? { ...cell } : null)));
    next[r1][c1] = b;
    next[r2][c2] = a;

    if (a.special === 'rainbow' || b.special === 'rainbow') {
      const targetType = a.special === 'rainbow' ? b.type : a.type;
      triggerBombVisual(r2, c2);
      const nextBoss = Math.max(0, bossHp - 4);
      next.forEach((row, rr) => row.forEach((cell, cc) => {
        if (cell && (cell.type === targetType || cell.special === 'rainbow')) next[rr][cc] = null;
      }));
      const nm = movesLeft - 1;
      setMovesLeft(nm);
      setBossHp(nextBoss);
      setBoard(next);
      resolveBoard(next, curLevel, nm, collectedCount, chameleonsRescued, nextBoss, doubleCoinBuff);
      return;
    }

    if (checkBoardHasMatch(next)) {
      const nm = movesLeft - 1;
      setMovesLeft(nm);
      setBoard(next);
      setSelectedCell(null);
      const triggerPetSkill = () => {
    if (skillUsed) return;
    const cfg = getLevelConfig(curLevel);
    const next = board.map(row => row.map(x => (x ? { ...x } : null)));
    setSkillUsed(true);
    triggerBombVisual(3, 3);
    const nextBoss = Math.max(0, bossHp - 4);
    setBossHp(nextBoss);

    if (equippedPet === 'dog') {
      let smashed = 0;
      for (let r = 0; r < BOARD_SIZE && smashed < 2; r++) {
        for (let c = 0; c < BOARD_SIZE && smashed < 2; c++) {
          if (next[r][c] && next[r][c].type === 'obstacle') { next[r][c] = null; smashed++; }
        }
      }
    } else if (equippedPet === 'cat') {
      const row = 3;
      for (let c = 0; c < BOARD_SIZE; c++) if (next[row][c] && !next[row][c].isChameleon) next[row][c] = null;
    } else if (equippedPet === 'rabbit') {
      if (next[2][2] && !next[2][2].isChameleon) next[2][2].special = 'bomb';
      if (next[4][4] && !next[4][4].isChameleon) next[4][4].special = 'bomb';
    } else if (equippedPet === 'panda') {
      for (let r = 2; r <= 4; r++) for (let c = 2; c <= 4; c++) if (next[r][c] && !next[r][c].isChameleon) next[r][c] = null;
    } else if (equippedPet === 'fox') {
      next.forEach((row, r) => row.forEach((x, c) => {
        if (x && x.type !== 'obstacle' && !x.isChameleon && (r + c) % 2 === 0) {
          next[r][c] = { type: 'dog', emoji: '🐶', special: null, hp: 0, isChameleon: false };
        }
      }));
    } else if (equippedPet === 'frog') {
      for (let r = 0; r < BOARD_SIZE; r++) if (next[r][3] && !next[r][3].isChameleon) next[r][3] = null;
    } else if (equippedPet === 'pig') {
      setDoubleCoinBuff(true);
      Alert.alert('🐷 金豬聚財發動！', '本關過關金幣獎勵已翻倍（×2）！');
    } else if (equippedPet === 'lion') {
      next.forEach((row, r) => row.forEach((x, c) => {
        if (x && x.type === 'obstacle') { x.hp -= 1; if (x.hp <= 0) next[r][c] = null; }
      }));
    } else if (equippedPet === 'penguin') {
      setMovesLeft(m => m + 5);
    } else if (equippedPet === 'koala') {
      next.forEach((row, r) => row.forEach((x, c) => {
        if (x && x.type !== 'obstacle' && !x.isChameleon) next[r][c] = randomAnimal(cfg.animalCount);
      }));
      if (next[3][3]) next[3][3].special = 'rainbow';
    } else if (equippedPet === 'tiger') {
      for (let i = 0; i < BOARD_SIZE; i++) {
        if (next[i][i] && !next[i][i].isChameleon) next[i][i] = null;
        if (next[i][BOARD_SIZE - 1 - i] && !next[i][BOARD_SIZE - 1 - i].isChameleon) next[i][BOARD_SIZE - 1 - i] = null;
      }
    } else if (equippedPet === 'unicorn') {
      next.forEach((row, r) => row.forEach((x, c) => {
        if (x && (x.type === 'cat' || x.type === 'frog')) next[r][c] = null;
      }));
      if (next[3][3] && !next[3][3].isChameleon) next[3][3].special = 'rainbow';
    } else if (equippedPet === 'dragon') {
      [2, 4].forEach(idx => {
        for (let i = 0; i < BOARD_SIZE; i++) {
          if (next[idx][i] && !next[idx][i].isChameleon) next[idx][i] = null;
          if (next[i][idx] && !next[i][idx].isChameleon) next[i][idx] = null;
        }
      });
    } else if (equippedPet === 'owl') {
      let smashed = 0;
      next.forEach((row, r) => row.forEach((x, c) => {
        if (x && x.type === 'obstacle' && smashed < 4) { next[r][c] = null; smashed++; }
      }));
      setMovesLeft(m => m + 6);
      if (next[3][3] && !next[3][3].isChameleon) next[3][3].special = 'bomb';
    }

    const grav = applyGravityAndRefill(next, cfg, chameleonsRescued);
    const playable = ensurePlayableBoard(grav.next, cfg, false);
    setBoard(playable);
    resolveBoard(playable, curLevel, movesLeft, collectedCount, chameleonsRescued + grav.newlyRescued, nextBoss, doubleCoinBuff);
  };

  const handleWatchAdNext = () => {
    setAdPlaying(true);
    setTimeout(() => {
      setAdPlaying(false);
      const pool = ['hammer', 'bomb', 'rainbow'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const names = { hammer: '小鎚子 +1', bomb: '超級炸彈 +1', rainbow: '彩虹球 +1' };
      setItems(p => ({ ...p, [pick]: p[pick] + 1 }));
      Alert.alert('🎁 廣告獎勵已發放！', `恭喜獲得：${names[pick]}，即將進入下一關！`);
      startLevel(curLevel + 1);
    }, 2200);
  };

  const curPetObj = PETS.find(p => p.id === equippedPet) || PETS[0];
  const curSkinObj = curPetObj.skins.find(s => s.id === equippedSkins[equippedPet]);
  const floatShift = Animated.multiply(floatAnim, 28);
  const floatShiftRev = Animated.multiply(floatAnim, -28);
  const renderPetAvatar = (petObj, skinObj, size = 44) => (
    <View style={[
      styles.avatarCircle,
      {
        width: size, height: size, borderRadius: size / 2,
        borderColor: skinObj ? skinObj.border : '#FF8A65',
        backgroundColor: skinObj ? skinObj.bg : '#FFF3E0',
      }
    ]}>
      <Text style={{ fontSize: size * 0.56 }}>{petObj.emoji}</Text>
      {skinObj && (
        <View style={styles.skinBadge}>
          <Text style={{ fontSize: size * 0.28 }}>{skinObj.badge}</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerLeft} onPress={() => setTab('shop')}>
          {renderPetAvatar(curPetObj, curSkinObj, 44)}
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.appTitle}>碰碰消 {isVip ? '👑' : ''}</Text>
            <Text style={styles.subTitle}>{curSkinObj ? curSkinObj.name : curPetObj.name}</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.coinPill} onPress={() => setTab('shop')}>
            <Text style={styles.coinText}>🪙 {coins}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.musicBtn} onPress={toggleMusic}>
            <Text style={styles.musicText}>{musicOn ? '🎵開' : '🔇關'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'map' && (
        <ScrollView style={styles.mapBg} contentContainerStyle={{ paddingBottom: 40 }}>
          <View style={styles.skyBanner}>
            <Animated.Text style={[styles.cloudDeco, { transform: [{ translateX: floatShift }] }]}>☁️      🌤️      ☁️</Animated.Text>
            <Text style={styles.mapHeaderTitle}>🗺️ 萌寵奇幻冒險地圖</Text>
            <Text style={styles.mapHeaderSub}>每10關星光小Boss • 每50關宇宙大魔王</Text>
          </View>
          {Array.from({ length: Math.max(20, maxLevel + 4) }, (_, idx) => {
            const lvl = idx + 1;
            const cfg = getLevelConfig(lvl);
            const unlocked = lvl <= maxLevel;
            const isCurrent = lvl === maxLevel;
            const isStar = cfg.theme === 'starlight' || cfg.theme === 'starlight_mega';
            const offset = Math.sin(idx * 1.1) * 75;
            const zoneBg = cfg.theme === 'starlight_mega' ? '#28104E' : cfg.theme === 'starlight' ? '#1A237E' : cfg.theme === 'forest' ? '#E8F5E9' : cfg.theme === 'beach' ? '#FFF8E1' : '#E1F5FE';
            const zoneDeco = cfg.theme === 'starlight_mega' ? '🌌   👑   🌠   ✨' : cfg.theme === 'starlight' ? '✨   🌙   ⭐   🦇' : cfg.theme === 'forest' ? '🌲   🌸   🍄   🏡' : cfg.theme === 'beach' ? '🌴   🐚   🌊   ⛵' : '⛄   ❄️   🏔️   🦌';

            return (
              <View key={lvl} style={[styles.mapRow, { backgroundColor: zoneBg }]}>
                <Animated.Text style={[styles.zoneDecoText, { transform: [{ translateX: idx % 2 === 0 ? floatShift : floatShiftRev }] }]}>
                  {zoneDeco}
                </Animated.Text>
                {idx > 0 && <Text style={[styles.pathFootprints, isStar && { color: '#FFF59D' }]}>{isStar ? '✨  ✨' : '🐾  🐾'}</Text>}
                <TouchableOpacity
                  disabled={!unlocked}
                  onPress={() => startLevel(lvl)}
                  style={[
                    styles.levelNode,
                    { transform: [{ translateX: offset }] },
                    cfg.boss ? styles.nodeBoss : isCurrent ? styles.nodeCurrent : unlocked ? styles.nodeCleared : styles.nodeLocked
                  ]}
                >
                  <Text style={styles.nodeNum}>{unlocked ? (cfg.boss ? cfg.boss.emoji : lvl) : '🔒'}</Text>
                  <Text style={styles.nodeTag}>{cfg.title}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      )}
{tab === 'game' && (() => {
        const cfg = getLevelConfig(curLevel);
        let obsCount = 0;
        board.forEach(r => r.forEach(c => { if (c && c.type === 'obstacle') obsCount++; }));
        const isStar = cfg.theme === 'starlight' || cfg.theme === 'starlight_mega';
        const gameBg = cfg.theme === 'starlight_mega' ? '#1E0B3B' : cfg.theme === 'starlight' ? '#121858' : cfg.theme === 'beach' ? '#FFF8E1' : cfg.theme === 'snow' ? '#E1F5FE' : '#E8F5E9';
        const floatDecoTop = isStar ? '✨   🌟   🌙   🌠   ✨' : cfg.theme === 'beach' ? '☁️   🕊️   ☀️   ☁️' : '☁️   🦋   🌸   ☁️';
        const floatDecoBot = isStar ? '🌌  ⭐  🪐  ⭐  🌌' : cfg.theme === 'beach' ? '🌴  🐚  🦀  🌴' : '🌲  🍄  🌼  🌲';

        return (
          <View style={[styles.gameContainer, { backgroundColor: gameBg }]}>
            <Animated.Text style={[styles.gameDecoLine, { transform: [{ translateX: floatShift }] }]}>{floatDecoTop}</Animated.Text>

            {cfg.boss && (
              <View style={[styles.bossBar, cfg.boss.isMega && styles.megaBossBar]}>
                <Text style={styles.bossEmoji}>{cfg.boss.emoji}</Text>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.bossName}>{cfg.boss.name}（HP: {bossHp}/{cfg.boss.maxHp}）</Text>
                  <View style={styles.hpTrack}>
                    <View style={[styles.hpFill, { width: `${Math.max(0, (bossHp / cfg.boss.maxHp) * 100)}%` }]} />
                  </View>
                </View>
              </View>
            )}

            <View style={styles.missionBar}>
              <View style={styles.missionItem}>
                <Text style={styles.missionLabel}>步數</Text>
                <Text style={styles.missionVal}>{movesLeft}</Text>
              </View>
              <View style={styles.missionItem}>
                <Text style={styles.missionLabel}>障礙</Text>
                <Text style={styles.missionVal}>🧱 {obsCount}</Text>
              </View>
              {cfg.collect && (
                <View style={styles.missionItem}>
                  <Text style={styles.missionLabel}>收集</Text>
                  <Text style={styles.missionVal}>{cfg.collect.emoji} {collectedCount}/{cfg.collect.count}</Text>
                </View>
              )}
              {cfg.chameleons > 0 && (
                <View style={styles.missionItem}>
                  <Text style={styles.missionLabel}>護送</Text>
                  <Text style={styles.missionVal}>🦎 {chameleonsRescued}/{cfg.chameleons}</Text>
                </View>
              )}
              <TouchableOpacity
                disabled={skillUsed}
                onPress={triggerPetSkill}
                style={[styles.skillBtn, skillUsed && styles.skillBtnUsed]}
              >
                <Text style={styles.skillBtnText}>{skillUsed ? '已發動' : `⚡${curPetObj.skillName}`}</Text>
              </TouchableOpacity>
            </View>

            {shuffleToast && (
              <View style={styles.shuffleBanner}>
                <Text style={styles.shuffleText}>🔄 無可消除組合，已自動重新洗牌！</Text>
              </View>
            )}

            <Animated.View style={[styles.boardWrap, isStar && styles.boardWrapStar, { transform: [{ translateX: shakeAnim }] }]}>
              {board.map((row, r) => (
                <View key={r} style={styles.boardRow}>
                  {row.map((cell, c) => {
                    if (!cell) {
                      return <View key={c} style={{ width: CELL_SIZE, height: CELL_SIZE, margin: 2 }} />;
                    }
                    const pan = createCellPan(r, c);
                    const isSel = selectedCell && selectedCell.r === r && selectedCell.c === c;
                    const isBottom = r === BOARD_SIZE - 1 || !isCellActive(cfg.shape, r + 1, c);

                    return (
                      <Animated.View
                        key={c}
                        {...pan.panHandlers}
                        style={{ transform: [{ translateY: dropAnims[r][c] }] }}
                      >
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => handleCellPress(r, c)}
                          style={[
                            styles.cell,
                            { width: CELL_SIZE, height: CELL_SIZE },
                            isSel && styles.cellSelected,
                            cell.type === 'obstacle' && (cell.hp === 3 ? styles.obsIron : cell.hp === 2 ? styles.obsStone : styles.obsWood),
                            cell.isChameleon && styles.cellChameleon
                          ]}
                        >
                          {cell.type === 'obstacle' ? (
                            <Text style={styles.obsText}>{cell.hp === 3 ? '🛡️3' : cell.hp === 2 ? '🪨2' : '🪵1'}</Text>
                          ) : (
                            <Text style={{ fontSize: CELL_SIZE * 0.58 }}>
                              {cell.special === 'bomb' ? '💣' : cell.special === 'rainbow' ? '🌈' : cell.emoji}
                            </Text>
                          )}
                          {cfg.chameleons > 0 && isBottom && <Text style={styles.exitArrow}>⬇️</Text>}
                        </TouchableOpacity>
                      </Animated.View>
                    );
                  })}
                </View>
              ))}

              {blastPos && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.blastOverlay,
                    {
                      top: blastPos.r * (CELL_SIZE + 4) - 20,
                      left: blastPos.c * (CELL_SIZE + 4) - 20,
                      transform: [{ scale: blastScale }],
                    }
                  ]}
                >
                  <Text style={{ fontSize: 68 }}>💥</Text>
                </Animated.View>
              )}
            </Animated.View>

            <Animated.Text style={[styles.gameDecoLine, { transform: [{ translateX: floatShiftRev }] }]}>{floatDecoBot}</Animated.Text>

            <View style={styles.toolBar}>
              <TouchableOpacity
                style={[styles.toolBtn, activeTool === 'hammer' && styles.toolActive]}
                onPress={() => setActiveTool(activeTool === 'hammer' ? null : 'hammer')}
              >
                <Text style={styles.toolEmoji}>🔨</Text>
                <Text style={styles.toolCount}>小鎚 ({items.hammer})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toolBtn, activeTool === 'bomb' && styles.toolActive]}
                onPress={() => setActiveTool(activeTool === 'bomb' ? null : 'bomb')}
              >
                <Text style={styles.toolEmoji}>💣</Text>
                <Text style={styles.toolCount}>炸彈 ({items.bomb})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toolBtn, activeTool === 'rainbow' && styles.toolActive]}
                onPress={() => setActiveTool(activeTool === 'rainbow' ? null : 'rainbow')}
              >
                <Text style={styles.toolEmoji}>🌈</Text>
                <Text style={styles.toolCount}>彩虹球 ({items.rainbow})</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.exitBtn} onPress={() => setTab('map')}>
                <Text style={styles.exitBtnText}>返回地圖</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })()}

      {tab === 'checkin' && (
        <ScrollView style={styles.pageScroll}>
          <Text style={styles.sectionTitle}>📅 每日七天登入獎勵</Text>
          {[1, 2, 3, 4, 5, 6, 7].map(day => {
            const done = checkedDays.includes(day);
            const reward = day * 100;
            return (
              <View key={day} style={styles.cardRow}>
                <Text style={styles.cardTitle}>第 {day} 天簽到 — 🪙 {reward} 金幣</Text>
                <TouchableOpacity
                  disabled={done}
                  style={[styles.greenBtn, done && { backgroundColor: '#BDBDBD' }]}
                  onPress={() => {
                    setCheckedDays
                      ([...checkedDays, day]);
                    setCoins(c => c + reward);
                    playSfx('win');
                  }}
                >
                  <Text style={styles.btnWhiteText}>{done ? '已領取' : '領取'}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      )}
{tab === 'shop' && (
        <ScrollView style={styles.pageScroll} contentContainerStyle={{ paddingBottom: 40 }}>
          <Text style={styles.sectionTitle}>🪙 金幣充值中心（港幣 HK$）</Text>
          <View style={styles.packGrid}>
            {COIN_PACKS.map(pk => (
              <View key={pk.id} style={[styles.packCard, pk.best && styles.packBest]}>
                <Text style={styles.packTag}>{pk.tag}</Text>
                <Text style={styles.packCoins}>🪙 {pk.total}</Text>
                {pk.bonus > 0 && <Text style={styles.packBonus}>含加贈 +{pk.bonus}</Text>}
                <TouchableOpacity
                  style={styles.hkdBtn}
                  onPress={() => {
                    Alert.alert(
                      '確認儲值',
                      `是否花費 HK$ ${pk.hkd}.00 購買 ${pk.total} 金幣？`,
                      [
                        { text: '取消', style: 'cancel' },
                        {
                          text: '確認購買',
                          onPress: () => {
                            setCoins(c => c + pk.total);
                            playSfx('win');
                          }
                        }
                      ]
                    );
                  }}
                >
                  <Text style={styles.btnWhiteText}>HK$ {pk.hkd}.00</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>👑 VIP 尊享特權</Text>
          <View style={styles.cardRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>永久至尊 VIP 會員</Text>
              <Text style={styles.cardSub}>過關金幣永遠 ×1.5 倍 ＋ 贈送 1,500 金幣</Text>
            </View>
            <TouchableOpacity
              disabled={isVip}
              style={[styles.greenBtn, isVip && { backgroundColor: '#BDBDBD' }]}
              onPress={() => {
                setIsVip(true);
                setCoins(c => c + 1500);
                playSfx('win');
              }}
            >
              <Text style={styles.btnWhiteText}>{isVip ? '已開通' : 'HK$ 68 開通'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>🐾 14 種萌寵招募與主題皮膚（點擊展開皮膚）</Text>
          {PETS.map(pet => {
            const owned = unlockedPets.includes(pet.id);
            const isEq = equippedPet === pet.id;
            const expanded = expandedPetId === pet.id;
            const eqSkin = pet.skins.find(s => s.id === equippedSkins[pet.id]);

            return (
              <View key={pet.id} style={styles.petCard}>
                <TouchableOpacity
                  style={styles.petCardTop}
                  onPress={() => setExpandedPetId(expanded ? null : pet.id)}
                >
                  {renderPetAvatar(pet, eqSkin, 52)}
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.cardTitle}>
                      {pet.name} <Text style={styles.tierBadge}>[{pet.tier}]</Text>
                    </Text>
                    <Text style={styles.skillLabel}>⚡ {pet.skillName}：{pet.skillDesc}</Text>
                    <Text style={styles.skinHint}>👗 點擊查看 {pet.skins.length} 款專屬皮膚 ▾</Text>
                  </View>
                  {owned ? (
                    <TouchableOpacity
                      style={[styles.greenBtn, isEq && { backgroundColor: '#FF8A65' }]}
                      onPress={() => setEquippedPet(pet.id)}
                    >
                      <Text style={styles.btnWhiteText}>{isEq ? '出戰中' : '出戰'}</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.buyCoinBtn}
                      onPress={() => {
                        if (coins < pet.price) return Alert.alert('金幣不足', `需要 ${pet.price} 金幣，可透過闖關或上方儲值獲得！`);
                        setCoins(c => c - pet.price);
                        setUnlockedPets([...unlockedPets, pet.id]);
                        setEquippedPet(pet.id);
                        playSfx('win');
                      }}
                    >
                      <Text style={styles.btnWhiteText}>🪙 {pet.price}</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>

                {expanded && (
                  <View style={styles.skinBox}>
                    <TouchableOpacity
                      style={styles.skinRow}
                      onPress={() => setEquippedSkins({ ...equippedSkins, [pet.id]: null })}
                    >
                      <Text style={styles.skinTitle}>✨ 經典原版造型</Text>
                      <Text style={styles.skinStatus}>{!equippedSkins[pet.id] ? '✅ 穿戴中' : '點擊切換'}</Text>
                    </TouchableOpacity>
                    {pet.skins.map(sk => {
                      const skinOwned = unlockedSkins.includes(sk.id);
                      const skinEq = equippedSkins[pet.id] === sk.id;
                      return (
                        <View key={sk.id} style={styles.skinRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.skinTitle}>{sk.badge} {sk.name}</Text>
                            <Text style={styles.cardSub}>{sk.desc}</Text>
                          </View>
                          {skinOwned ? (
                            <TouchableOpacity
                              style={[styles.greenBtn, skinEq && { backgroundColor: '#8E24AA' }]}
                              onPress={() => setEquippedSkins({ ...equippedSkins, [pet.id]: sk.id })}
                            >
                              <Text style={styles.btnWhiteText}>{skinEq ? '穿戴中' : '換裝'}</Text>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity
                              style={styles.buyCoinBtn}
                              onPress={() => {
                                if (!owned) return Alert.alert('請先解鎖角色', `必須先招募「${pet.name}」才能購買其皮膚！`);
                                if (coins < sk.price) return Alert.alert('金幣不足', `購買此皮膚需要 ${sk.price} 金幣！`);
                                setCoins(c => c - sk.price);
                                setUnlockedSkins([...unlockedSkins, sk.id]);
                                setEquippedSkins({ ...equippedSkins, [pet.id]: sk.id });
                                playSfx('win');
                              }}
                            >
                              <Text style={styles.btnWhiteText}>🪙 {sk.price}</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      {tab === 'profile' && (
        <View style={styles.pageScroll}>
          <Text style={styles.sectionTitle}>👤 玩家檔案總覽</Text>
          <View style={styles.cardRow}><Text style={styles.cardTitle}>目前最高闖關進度：第 {maxLevel} 關</Text></View>
          <View style={styles.cardRow}><Text style={styles.cardTitle}>已解鎖萌寵數量：{unlockedPets.length} / 14 隻</Text></View>
          <View style={styles.cardRow}><Text style={styles.cardTitle}>已收集主題皮膚：{unlockedSkins.length} / 25 款</Text></View>
          <View style={styles.cardRow}><Text style={styles.cardTitle}>會員狀態：{isVip ? '👑 至尊 VIP 會員' : '普通冒險家'}</Text></View>
        </View>
      )}

      {tab === 'support' && (
        <View style={styles.pageScroll}>
          <Text style={styles.sectionTitle}>✉️ 遊戲玩法與客服說明</Text>
          <View style={styles.cardRow}>
            <Text style={styles.cardSub}>
              • 手指按住動物上下左右滑動即可交換位置。{'\n'}
              • 每 10 關進入星光奇境迎戰小 Boss，每 50 關迎戰宇宙大魔王！{'\n'}
              • 變色龍 🦎 需消除下方阻礙使其一路跌落至綠色箭頭底部即可解鎖。{'\n'}
              • 如有任何問題或建議，歡迎聯絡客服電郵：support@winglokgame.com
            </Text>
          </View>
        </View>
      )}
{tab !== 'game' && (
        <View style={styles.bottomNav}>
          {[
            { k: 'map', icon: '🎮', label: '關卡' },
            { k: 'checkin', icon: '📅', label: '簽到' },
            { k: 'shop', icon: '🛒', label: '商店' },
            { k: 'profile', icon: '👤', label: '個人' },
            { k: 'support', icon: '✉️', label: '客服' },
          ].map(n => (
            <TouchableOpacity key={n.k} style={styles.navItem} onPress={() => setTab(n.k)}>
              <Text style={{ fontSize: 22 }}>{n.icon}</Text>
              <Text style={[styles.navText, tab === n.k && styles.navTextActive]}>{n.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Modal visible={starterModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>🎁 歡迎來到碰碰消！</Text>
            <Text style={styles.modalSub}>請免費挑選 1 隻初始夥伴陪你闖關（其餘之後可在商店解鎖）：</Text>
            {PETS.filter(p => p.starter).map(p => (
              <TouchableOpacity
                key={p.id}
                style={styles.starterChoice}
                onPress={() => {
                  setUnlockedPets([p.id]);
                  setEquippedPet(p.id);
                  setStarterModal(false);
                  playSfx('win');
                }}
              >
                <Text style={{ fontSize: 34 }}>{p.emoji}</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.cardTitle}>{p.name}（免費領取）</Text>
                  <Text style={styles.cardSub}>{p.skillName}：{p.skillDesc}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={winModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>🎉 第 {curLevel} 關闖關成功！</Text>
            <Text style={styles.rewardHighlight}>獲得獎勵：🪙 +{lastReward} 金幣</Text>
            {adPlaying ? (
              <Text style={styles.adLoading}>🎬 正在播放獎勵廣告，請稍候...</Text>
            ) : (
              <>
                <TouchableOpacity style={styles.adGoldBtn} onPress={handleWatchAdNext}>
                  <Text style={styles.btnWhiteText}>🎬 看廣告領隨機道具 ＋ 進入下一關</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.nextGreenBtn} onPress={() => startLevel(curLevel + 1)}>
                  <Text style={styles.btnWhiteText}>▶️ 直接進入下一關</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelGrayBtn} onPress={() => { setWinModal(false); setTab('map'); }}>
                  <Text style={styles.cancelText}>✖️ 取消（返回地圖）</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={loseModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>😢 步數用完了！</Text>
            <Text style={styles.modalSub}>差一點就過關了，要重新挑戰嗎？</Text>
            <TouchableOpacity style={styles.nextGreenBtn} onPress={() => startLevel(curLevel)}>
              <Text style={styles.btnWhiteText}>🔄 重新挑戰本關</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelGrayBtn} onPress={() => { setLoseModal(false); setTab('map'); }}>
              <Text style={styles.cancelText}>返回地圖</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F0' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderColor: '#FFE0B2' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  appTitle: { fontSize: 18, fontWeight: 'bold', color: '#E65100' },
  subTitle: { fontSize: 12, color: '#8D6E63' },
  coinPill: { backgroundColor: '#FFF3E0', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, borderWidth: 1, borderColor: '#FFB74D', marginRight: 8 },
  coinText: { fontWeight: 'bold', color: '#E65100', fontSize: 13 },
  musicBtn: { backgroundColor: '#F3E5F5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  musicText: { fontSize: 12, fontWeight: 'bold', color: '#6A1B9A' },
  avatarCircle: { justifyContent: 'center', alignItems: 'center', borderWidth: 2.5 },
  skinBadge: { position: 'absolute', bottom: -3, right: -3, backgroundColor: '#FFF', borderRadius: 10, padding: 1 },
  mapBg: { flex: 1 },
  skyBanner: { backgroundColor: '#B3E5FC', padding: 16, alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  cloudDeco: { fontSize: 18, marginBottom: 4 },
  mapHeaderTitle: { fontSize: 19, fontWeight: 'bold', color: '#01579B' },
  mapHeaderSub: { fontSize: 12, color: '#0277BD', marginTop: 2 },
  mapRow: { alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  zoneDecoText: { position: 'absolute', top: 8, fontSize: 16, opacity: 0.85 },
  pathFootprints: { fontSize: 14, marginBottom: 6, opacity: 0.7 },
  levelNode: { width: 78, height: 78, borderRadius: 39, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  nodeCleared: { backgroundColor: '#43A047', borderWidth: 3, borderColor: '#C8E6C9' },
  nodeCurrent: { backgroundColor: '#FF7043', borderWidth: 4, borderColor: '#FFE0B2' },
  nodeBoss: { backgroundColor: '#6A1B9A', borderWidth: 4, borderColor: '#FFD54F' },
  nodeLocked: { backgroundColor: '#CFD8DC' },
  nodeNum: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  nodeTag: { fontSize: 10, color: '#FFF', fontWeight: '600' },
  gameContainer: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  gameDecoLine: { fontSize: 17, opacity: 0.85 },
  bossBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#311B92', padding: 8, borderRadius: 14, width: '94%', borderWidth: 1.5, borderColor: '#FFD54F' },
  megaBossBar: { backgroundColor: '#4A148C', borderColor: '#FF4081', borderWidth: 2 },
  bossEmoji: { fontSize: 28 },
  bossName: { color: '#FFF59D', fontWeight: 'bold', fontSize: 13, marginBottom: 4 },
  hpTrack: { height: 8, backgroundColor: '#1A237E', borderRadius: 4, overflow: 'hidden' },
  hpFill: { height: '100%', backgroundColor: '#FF5252' },
  missionBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 16, width: '94%', justifyContent: 'space-around', elevation: 2 },
  missionItem: { alignItems: 'center' },
  missionLabel: { fontSize: 11, color: '#757575' },
  missionVal: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  skillBtn: { backgroundColor: '#FF6F00', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 },
  skillBtnUsed: { backgroundColor: '#BDBDBD' },
  skillBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  shuffleBanner: { backgroundColor: '#FFECB3', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12 },
  shuffleText: { color: '#E65100', fontWeight: 'bold', fontSize: 12 },
  boardWrap: { padding: 6, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 18 },
  boardWrapStar: { backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1.5, borderColor: '#FFD54F' },
  boardRow: { flexDirection: 'row' },
  cell: { margin: 2, borderRadius: 10, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#FFE0B2' },
  cellSelected: { borderWidth: 3, borderColor: '#FF3D00', backgroundColor: '#FFF3E0' },
  cellChameleon: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50', borderWidth: 2 },
  obsWood: { backgroundColor: '#D7CCC8', borderColor: '#8D6E63', borderWidth: 2 },
  obsStone: { backgroundColor: '#CFD8DC', borderColor: '#546E7A', borderWidth: 2 },
  obsIron: { backgroundColor: '#B0BEC5', borderColor: '#263238', borderWidth: 2.5 },
  obsText: { fontSize: 14, fontWeight: 'bold', color: '#212121' },
  exitArrow: { position: 'absolute', bottom: -2, fontSize: 10 },
  blastOverlay: { position: 'absolute', zIndex: 99 },
  toolBar: { flexDirection: 'row', width: '94%', justifyContent: 'space-between', alignItems: 'center' },
  toolBtn: { backgroundColor: '#FFF', padding: 8, borderRadius: 12, alignItems: 'center', flex: 1, marginHorizontal: 3, borderWidth: 1, borderColor: '#DDD' },
  toolActive: { borderColor: '#FF5722', borderWidth: 2.5, backgroundColor: '#FBE9E7' },
  toolEmoji: { fontSize: 20 },
  toolCount: { fontSize: 11, fontWeight: 'bold', marginTop: 2 },
  exitBtn: { backgroundColor: '#78909C', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 12, marginLeft: 4 },
  exitBtnText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  pageScroll: { flex: 1, padding: 14 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#E65100', marginVertical: 10 },
  packGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  packCard: { width: '48%', backgroundColor: '#FFF', borderRadius: 14, padding: 12, marginBottom: 10, alignItems: 'center', borderWidth: 1.5, borderColor: '#FFE082' },
  packBest: { borderColor: '#AA00FF', backgroundColor: '#F3E5F5' },
  packTag: { fontSize: 11, fontWeight: 'bold', color: '#D84315', marginBottom: 4 },
  packCoins: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  packBonus: { fontSize: 11, color: '#2E7D32', marginBottom: 6 },
  hkdBtn: { backgroundColor: '#43A047', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 18, marginTop: 4 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 14, borderRadius: 14, marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  cardSub: { fontSize: 12, color: '#666', marginTop: 3 },
  greenBtn: { backgroundColor: '#43A047', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  buyCoinBtn: { backgroundColor: '#FF8F00', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  btnWhiteText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  petCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#FFE0B2' },
  petCardTop: { flexDirection: 'row', alignItems: 'center' },
  tierBadge: { fontSize: 12, color: '#D84315' },
  skillLabel: { fontSize: 12, color: '#4E342E', marginTop: 2 },
  skinHint: { fontSize: 11, color: '#1E88E5', marginTop: 4 },
  skinBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderColor: '#EEE' },
  skinRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#F5F5F5' },
  skinTitle: { fontSize: 13, fontWeight: 'bold', color: '#4A148C' },
  skinStatus: { fontSize: 12, color: '#2E7D32', fontWeight: 'bold' },
  bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#FFE0B2', paddingVertical: 8 },
  navItem: { flex: 1, alignItems: 'center' },
  navText: { fontSize: 11, color: '#757575', marginTop: 2 },
  navTextActive: { color: '#E65100', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalBox: { width: '100%', maxWidth: 380, backgroundColor: '#FFF', borderRadius: 20, padding: 20, alignItems: 'center' },
  modalTitle: { fontSize: 21, fontWeight: 'bold', color: '#E65100', marginBottom: 8 },
  modalSub: { fontSize: 13, color: '#555', textAlign: 'center', marginBottom: 14 },
  starterChoice: { flexDirection: 'row', alignItems: 'center', width: '100%', backgroundColor: '#FFF8E1', padding: 12, borderRadius: 14, marginBottom: 10, borderWidth: 1.5, borderColor: '#FFB300' },
  rewardHighlight: { fontSize: 18, fontWeight: 'bold', color: '#2E7D32', marginVertical: 12 },
  adLoading: { fontSize: 15, fontWeight: 'bold', color: '#FF6F00', marginVertical: 20 },
  adGoldBtn: { width: '100%', backgroundColor: '#FF8F00', paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginBottom: 10 },
  nextGreenBtn: { width: '100%', backgroundColor: '#43A047', paddingVertical: 13, borderRadius: 14, alignItems: 'center', marginBottom: 10 },
  cancelGrayBtn: { width: '100%', backgroundColor: '#ECEFF1', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  cancelText: { color: '#546E7A', fontWeight: 'bold', fontSize: 14 },
});
