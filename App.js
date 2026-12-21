import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Alert,
  ScrollView,
  Animated,
  Vibration,
  Linking,
  Dimensions,
} from 'react-native';
import { Audio } from 'expo-av';

const N = 7;
const PETS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊'];
const AVATARS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐨', '🐯'];
const BOMB = '💣';
const CELL = Math.floor((Dimensions.get('window').width - 48) / N);
const rand = () => PETS[Math.floor(Math.random() * PETS.length)];

const isObs = (v) => v === 'OBS_1' || v === 'OBS_2' || v === 'OBS_3';
const obsIcon = (v) => (v === 'OBS_3' ? '🛡️' : v === 'OBS_2' ? '🪨' : '🪵');
const damageObs = (v) => (v === 'OBS_3' ? 'OBS_2' : v === 'OBS_2' ? 'OBS_1' : null);

const I18N = {
  zh: {
    appName: '碰碰消',
    sub: '萌寵冒險 · 擊碎木石鐵板',
    soundOn: '🎵 音樂開',
    soundOff: '🔇 靜音',
    mapTitle: '🗺️ 萌寵奇幻冒險地圖',
    mapSub: '點擊發光關卡開始挑戰，擊碎所有木板、石板與鐵板！',
    backMap: '← 地圖',
    levelLbl: '關卡',
    levelVal: (l) => `第 ${l} 關`,
    obsLbl: '剩餘障礙',
    movesLbl: '剩餘步數',
    hammer: '小鎚',
    bomb: '炸彈',
    rainbow: '彩虹球',
    toolTip: (t) => `✨ 已啟用【${t}】，請點擊棋盤目標！`,
    tabGame: '關卡',
    tabCheckin: '簽到',
    tabShop: '商店',
    tabProfile: '個人',
    tabSupport: '客服',
    checkinTitle: '📅 30 天天天簽到獎勵',
    checkinSub: (d) => `已累積簽到 ${d} / 30 天 · 每逢第 7/14/21/30 天享豪華禮包！`,
    dayPrefix: (d) => `第${d}天`,
    claimBtn: (d) => `🎁 立即簽到領取第 ${d} 天獎勵`,
    claimedBtn: '✅ 今日已完成簽到',
    shopTitle: '🛒 碰碰消 · 道具補給站',
    shopSub: (h, b, r) => `目前庫存：🔨小鎚×${h} · 💣炸彈×${b} · 🌈彩虹球×${r}`,
    profileTitle: '我的個人檔案',
    avatarTitle: '點擊選擇專屬頭像：',
    maxLvl: '解鎖關卡',
    totScore: '累積總分',
    signDays: '簽到天數',
    daysUnit: (d) => `${d} 天`,
    friendsTitle: (c) => `👥 好友列表 (${c})`,
    friendPlaceholder: '輸入好友 ID (如 PET-8899)',
    addBtn: '+ 添加',
    friendProg: (l, s) => `進度：第 ${l} 關 · ${s} 分`,
    giftBtn: '🎁 送禮',
    giftedBtn: '已互贈',
    settingsTitle: '⚙️ 聲音與語言設定',
    langTitle: '語言設定 (Language)',
    langSub: '切換繁體中文或 English 介面',
    bgmTitle: '背景音樂 (BGM)',
    bgmSub: '萌寵派對輕快背景旋律',
    sfxTitle: '消除與爆破音效 (SFX)',
    sfxSub: '消除泡泡聲、敲擊障礙與震動',
    on: '開啟 ON',
    off: '關閉 OFF',
    guideTitle: '📖 障礙物與玩法說明',
    g1: '• 🪵 木板 (1下)、🪨 石板 (2下)、🛡️ 鐵板 (3下)：在旁邊消除動物或引爆炸彈即可削弱並擊碎！',
    g2: '• 一次連消 4 隻以上，會在棋盤免費生成【💣 超級炸彈】。',
    g3: '• 底部三大道具【🔨小鎚】、【💣炸彈】、【🌈彩虹球】點擊使用皆不消耗步數！',
    supportTitle: '📧 官方客服支援',
    supportDesc: '如在購買道具禮包、簽到獎勵或好友功能中遇到任何問題，歡迎隨時聯絡客服團隊：',
    contactBtn: '✉️ 聯絡客服：winglok435@gmail.com',
    preTitle: (l) => `🎁 第 ${l} 關 · 開局前領獎`,
    preDesc: '觀看廣告免費領取開局強化，輕鬆擊碎障礙物！',
    adBombs: '🎬 看廣告領【開局 2 顆 💣 炸彈】',
    adRainbow: '🎬 看廣告領【🌈 彩虹魔法球 ×1】',
    adMoves: '🎬 看廣告領【開局步數 +3 步】',
    skipPre: '不領取，直接進入關卡 →',
    reviveTitle: '😢 步數用完啦！',
    reviveDesc: (o) => `場上還剩下 ${o} 塊障礙物，觀看廣告復活繼續擊碎它們！`,
    adRevive: '🎬 觀看廣告立即復活 (+5 步)',
    giveUp: '返回關卡地圖',
    winTitle: (l) => `🎉 第 ${l} 關障礙全數清除！`,
    winDesc: (s) => `本關獲得積分：${s} 分`,
    nextLvlBtn: (l) => `前往第 ${l} 關 →`,
    adPlaying: '📺 贊助商廣告播放中...',
    adSec: (sec) => `請稍候 ${sec} 秒即可領取獎勵`,
  },
  en: {
    appName: 'PetPop',
    sub: 'Match-3 · Smash Wood, Stone & Iron',
    soundOn: '🎵 BGM On',
    soundOff: '🔇 Muted',
    mapTitle: '🗺️ Pet Island Adventure Map',
    mapSub: 'Tap the glowing stage to play & smash all obstacles!',
    backMap: '← Map',
    levelLbl: 'Stage',
    levelVal: (l) => `Lv. ${l}`,
    obsLbl: 'Blockers',
    movesLbl: 'Moves',
    hammer: 'Hammer',
    bomb: 'Bomb',
    rainbow: 'Rainbow',
    toolTip: (t) => `✨ [${t}] active! Tap a tile on the board!`,
    tabGame: 'Stages',
    tabCheckin: 'Check-in',
    tabShop: 'Shop',
    tabProfile: 'Profile',
    tabSupport: 'Support',
    checkinTitle: '📅 30-Day Daily Check-in',
    checkinSub: (d) => `Checked in ${d} / 30 days · Big bonus on Day 7/14/21/30!`,
    dayPrefix: (d) => `Day ${d}`,
    claimBtn: (d) => `🎁 Claim Day ${d} Reward Now`,
    claimedBtn: '✅ Checked in Today',
    shopTitle: '🛒 PetPop · Item Shop',
    shopSub: (h, b, r) => `Bag: 🔨×${h} · 💣×${b} · 🌈×${r}`,
    profileTitle: 'My Player Profile',
    avatarTitle: 'Tap to choose your avatar:',
    maxLvl: 'Unlocked',
    totScore: 'Total Score',
    signDays: 'Check-ins',
    daysUnit: (d) => `${d} d`,
    friendsTitle: (c) => `👥 Friends List (${c})`,
    friendPlaceholder: 'Enter Friend ID (e.g. PET-8899)',
    addBtn: '+ Add',
    friendProg: (l, s) => `Progress: Lv.${l} · ${s} pts`,
    giftBtn: '🎁 Gift',
    giftedBtn: 'Sent',
    settingsTitle: '⚙️ Audio & Language Settings',
    langTitle: 'Language / 語言設定',
    langSub: 'Switch between English & 繁體中文',
    bgmTitle: 'Background Music (BGM)',
    bgmSub: 'Cheerful PetPop party melody',
    sfxTitle: 'Sound Effects (SFX)',
    sfxSub: 'Pop sounds, blocker hits & vibration',
    on: 'ON',
    off: 'OFF',
    guideTitle: '📖 Blockers & Rules',
    g1: '• 🪵 Wood (1 hit), 🪨 Stone (2 hits), 🛡️ Iron (3 hits): Match pets or blast bombs next to them!',
    g2: '• Match 4+ pets at once to spawn a free [💣 Bomb].',
    g3: '• Bottom boosters [🔨Hammer], [💣Bomb], [🌈Rainbow] cost 0 moves!',
    supportTitle: '📧 Customer Support',
    supportDesc: 'Need help with item packs, daily rewards, or friends? Contact our support team anytime:',
    contactBtn: '✉️ Email Support: winglok435@gmail.com',
    preTitle: (l) => `🎁 Stage ${l} · Pre-Game Bonus`,
    preDesc: 'Watch a short ad to claim a free starter booster!',
    adBombs: '🎬 Watch Ad: [Start with 2 💣 Bombs]',
    adRainbow: '🎬 Watch Ad: [Free 🌈 Rainbow ×1]',
    adMoves: '🎬 Watch Ad: [Start with +3 Moves]',
    skipPre: 'Skip & Start Stage →',
    reviveTitle: '😢 Out of Moves!',
    reviveDesc: (o) => `${o} blockers left! Watch an ad to revive and finish the stage!`,
    adRevive: '🎬 Watch Ad to Revive (+5 Moves)',
    giveUp: 'Back to Stage Map',
    winTitle: (l) => `🎉 Stage ${l} Cleared!`,
    winDesc: (s) => `Stage Score: ${s} pts`,
    nextLvlBtn: (l) => `Next: Stage ${l} →`,
    adPlaying: '📺 Sponsor Ad Playing...',
    adSec: (sec) => `Reward ready in ${sec}s`,
  },
};

const SHOP_PACKS = [
  { id: 'p18', titleZh: '🌱 新手體驗包', titleEn: '🌱 Starter Pack', price: 18, hammer: 2, bomb: 1, rainbow: 1, desc: '🔨×2 + 💣×1 + 🌈×1' },
  { id: 'p38', titleZh: '⭐ 超值冒險包', titleEn: '⭐ Adventure Pack', price: 38, hammer: 5, bomb: 3, rainbow: 2, desc: '🔨×5 + 💣×3 + 🌈×2' },
  { id: 'p68', titleZh: '🔥 豪華大師包', titleEn: '🔥 Master Pack', price: 68, hammer: 10, bomb: 6, rainbow: 5, desc: '🔨×10 + 💣×6 + 🌈×5' },
  { id: 'p108', titleZh: '👑 至尊傳說包 (最超值)', titleEn: '👑 Legend Pack (Best)', price: 108, hammer: 20, bomb: 12, rainbow: 10, desc: '🔨×20 + 💣×12 + 🌈×10' },
];

const DAILY_REWARDS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  if (day === 30) return { day, icon: '👑', labelZh: '終極大禮', labelEn: 'Mega Box', hammer: 5, bomb: 3, rainbow: 3, big: true };
  if (day % 7 === 0) return { day, icon: '🎁', labelZh: '週大禮包', labelEn: 'Week Box', hammer: 2, bomb: 2, rainbow: 1, big: true };
  if (day % 3 === 0) return { day, icon: '🌈', labelZh: '彩虹球×1', labelEn: 'Rainbow×1', hammer: 0, bomb: 0, rainbow: 1, big: false };
  if (day % 2 === 0) return { day, icon: '💣', labelZh: '炸彈×1', labelEn: 'Bomb×1', hammer: 0, bomb: 1, rainbow: 0, big: false };
  return { day, icon: '🔨', labelZh: '小鎚×1', labelEn: 'Hammer×1', hammer: 1, bomb: 0, rainbow: 0, big: false };
});

const INIT_FRIENDS = [
  { id: 'PET-1024', name: '小美 🐱', level: 12, score: 14500, gifted: false },
  { id: 'PET-3388', name: '阿軒 🐶', level: 8, score: 9200, gifted: false },
  { id: 'PET-5670', name: 'Cherry 🐰', level: 5, score: 5800, gifted: false },
];

const MAP_STAGES = Array.from({ length: 15 }, (_, i) => {
  const stg = i + 1;
  const zone = stg <= 5 ? '🌳' : stg <= 10 ? '🏖️' : '🏔️';
  const offset = stg % 4 === 1 ? -55 : stg % 4 === 2 ? 0 : stg % 4 === 3 ? 55 : 0;
  return { stage: stg, zone, offset };
});

const countObstacles = (b) => {
  let cnt = 0;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) if (isObs(b[r][c])) cnt++;
  }
  return cnt;
};

const makeBoard = (lvl = 1, bombCount = 0) => {
  const b = [];
  for (let r = 0; r < N; r++) {
    const row = [];
    for (let c = 0; c < N; c++) {
      let p = rand();
      while ((c >= 2 && row[c - 1] === p && row[c - 2] === p) || (r >= 2 && b[r - 1][c] === p && b[r - 2][c] === p)) p = rand();
      row.push(p);
    }
    b.push(row);
  }

  // 根據關卡放置木板(OBS_1)、石板(OBS_2)、鐵板(OBS_3)
  const woodNum = Math.min(6, 3 + lvl);
  const stoneNum = lvl >= 2 ? Math.min(5, lvl) : 0;
  const ironNum = lvl >= 3 ? Math.min(4, lvl - 2) : 0;
  const obsList = [
    ...Array(ironNum).fill('OBS_3'),
    ...Array(stoneNum).fill('OBS_2'),
    ...Array(woodNum).fill('OBS_1'),
  ];

  obsList.forEach((obType) => {
    let tries = 0;
    while (tries < 30) {
      const rr = 1 + Math.floor(Math.random() * (N - 2));
      const cc = 1 + Math.floor(Math.random() * (N - 2));
      if (!isObs(b[rr][cc])) {
        b[rr][cc] = obType;
        break;
      }
      tries++;
    }
  });

  let placed = 0;
  while (placed < bombCount) {
    const rr = Math.floor(Math.random() * N);
    const cc = Math.floor(Math.random() * N);
    if (!isObs(b[rr][cc]) && b[rr][cc] !== BOMB) { b[rr][cc] = BOMB; placed++; }
  }
  return b;
};

const getMatches = (b) => {
  const m = new Set();
  let spawnBombAt = null;
  for (let r = 0; r < N; r++) {
    let c = 0;
    while (c < N) {
      const val = b[r][c];
      if (!val || val === BOMB || isObs(val)) { c++; continue; }
      let len = 1;
      while (c + len < N && b[r][c + len] === val) len++;
      if (len >= 3) {
        for (let k = 0; k < len; k++) m.add(`${r},${c + k}`);
        if (len >= 4) spawnBombAt = [r, c + 1];
      }
      c += len;
    }
  }
  for (let c = 0; c < N; c++) {
    let r = 0;
    while (r < N) {
      const val = b[r][c];
      if (!val || val === BOMB || isObs(val)) { r++; continue; }
      let len = 1;
      while (r + len < N && b[r + len][c] === val) len++;
      if (len >= 3) {
        for (let k = 0; k < len; k++) m.add(`${r + k},${c}`);
        if (len >= 4) spawnBombAt = [r + 1, c];
      }
      r += len;
    }
  }
  return { coords: Array.from(m).map((x) => x.split(',').map(Number)), spawnBombAt };
};

const dropPets = (b, coords, spawnBombAt = null, hitAdjacentObs = true) => {
  const next = b.map((row) => [...row]);
  const damagedObs = new Set();

  coords.forEach(([r, c]) => {
    if (isObs(next[r][c])) {
      next[r][c] = damageObs(next[r][c]);
    } else {
      next[r][c] = null;
      if (hitAdjacentObs) {
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
          if (nr >= 0 && nr < N && nc >= 0 && nc < N && isObs(next[nr][nc])) {
            damagedObs.add(`${nr},${nc}`);
          }
        });
      }
    }
  });

  damagedObs.forEach((key) => {
    const [or, oc] = key.split(',').map(Number);
    if (isObs(next[or][oc])) next[or][oc] = damageObs(next[or][oc]);
  });

  if (spawnBombAt && next[spawnBombAt[0]][spawnBombAt[1]] === null) {
    next[spawnBombAt[0]][spawnBombAt[1]] = BOMB;
  }

  for (let c = 0; c < N; c++) {
    const animals = [];
    for (let r = N - 1; r >= 0; r--) {
      if (!isObs(next[r][c]) && next[r][c] !== null) animals.push(next[r][c]);
    }
    let idx = 0;
    for (let r = N - 1; r >= 0; r--) {
      if (!isObs(next[r][c])) {
        next[r][c] = idx < animals.length ? animals[idx++] : rand();
      }
    }
  }
  return next;
};

export default function App() {
  const [lang, setLang] = useState('zh');
  const t = I18N[lang];

  const [activeTab, setActiveTab] = useState('game');
  const [inStage, setInStage] = useState(false);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [playingLevel, setPlayingLevel] = useState(1);

  const [myId] = useState(() => 'PET-' + Math.floor(1000 + Math.random() * 9000));
  const [avatar, setAvatar] = useState('🐶');

  const [board, setBoard] = useState(() => makeBoard(1, 0));
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [moves, setMoves] = useState(22);
  const [combo, setCombo] = useState(0);
  const [busy, setBusy] = useState(false);

  const [fxText, setFxText] = useState('');
  const [flashKeys, setFlashKeys] = useState(new Set());
  const boardScale = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [bgmOn, setBgmOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const bgmRef = useRef(null);

  const [items, setItems] = useState({ hammer: 2, bomb: 1, rainbow: 1 });
  const [activeTool, setActiveTool] = useState(null);
  const [claimedDays, setClaimedDays] = useState([]);
  const [lastClaimDate, setLastClaimDate] = useState('');

  const [friends, setFriends] = useState(INIT_FRIENDS);
  const [friendInput, setFriendInput] = useState('');

  const [preGameModal, setPreGameModal] = useState(false);
  const [reviveModal, setReviveModal] = useState(false);
  const [winModal, setWinModal] = useState(false);
  const [adState, setAdState] = useState({ visible: false, sec: 3, rewardType: null });

  const todayStr = new Date().toDateString();
  const canClaimToday = lastClaimDate !== todayStr;
  const nextSignDay = (claimedDays.length % 30) + 1;
  const remObs = countObstacles(board);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.14, duration: 650, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  useEffect(() => {
    let mounted = true;
    const manageBgm = async () => {
      try {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
        if (bgmOn) {
          if (!bgmRef.current) {
            const { sound } = await Audio.Sound.createAsync(require('./assets/bgm.wav'), { isLooping: true, volume: 0.4 });
            if (mounted) { bgmRef.current = sound; await sound.playAsync(); }
          } else {
            await bgmRef.current.playAsync();
          }
        } else if (bgmRef.current) {
          await bgmRef.current.pauseAsync();
        }
      } catch (e) {}
    };
    manageBgm();
    return () => { mounted = false; };
  }, [bgmOn]);

  const triggerFeedback = async (type = 'pop', label = '') => {
    if (label) {
      setFxText(label);
      setTimeout(() => setFxText(''), 900);
    }
    Animated.sequence([
      Animated.timing(boardScale, { toValue: type === 'boom' ? 1.03 : 1.015, duration: 90, useNativeDriver: true }),
      Animated.timing(boardScale, { toValue: 1, duration: 110, useNativeDriver: true }),
    ]).start();

    if (!sfxOn) return;
    try {
      Vibration.vibrate(type === 'boom' ? 60 : 20);
      const asset = type === 'boom' ? require('./assets/boom.wav') : require('./assets/pop.wav');
      const { sound } = await Audio.Sound.createAsync(asset);
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };

  useEffect(() => {
    if (!inStage) return;
    const { coords, spawnBombAt } = getMatches(board);
    if (coords.length > 0) {
      setBusy(true);
      setFlashKeys(new Set(coords.map(([r, c]) => `${r},${c}`)));
      const tmr = setTimeout(() => {
        const nextCombo = combo + 1;
        const pts = coords.length * 40 * nextCombo;
        setCombo(nextCombo);
        setScore((s) => s + pts);
        setTotalScore((tot) => tot + pts);
        setFlashKeys(new Set());
        setBoard((prev) => dropPets(prev, coords, spawnBombAt, true));
        triggerFeedback('pop', nextCombo > 1 ? `🔥 ${nextCombo} COMBO +${pts}!` : `✨ +${pts}`);
      }, 220);
      return () => clearTimeout(tmr);
    } else {
      setBusy(false);
      setCombo(0);
    }
  }, [board, inStage]);

  useEffect(() => {
    if (!inStage || busy || preGameModal || adState.visible || activeTab !== 'game') return;
    if (remObs === 0) {
      setWinModal(true);
      if (playingLevel >= unlockedLevel) setUnlockedLevel(playingLevel + 1);
    } else if (moves <= 0) {
      setReviveModal(true);
    }
  }, [remObs, moves, busy, preGameModal, adState.visible, activeTab, inStage]);

  useEffect(() => {
    if (!adState.visible) return;
    if (adState.sec <= 0) {
      const rType = adState.rewardType;
      setAdState({ visible: false, sec: 3, rewardType: null });
      if (rType === 'pre_moves') { setMoves(25); setBoard(makeBoard(playingLevel, 0)); setPreGameModal(false); }
      else if (rType === 'pre_bombs') { setMoves(22); setBoard(makeBoard(playingLevel, 2)); setPreGameModal(false); }
      else if (rType === 'pre_rainbow') { setItems((p) => ({ ...p, rainbow: p.rainbow + 1 })); setMoves(22); setBoard(makeBoard(playingLevel, 0)); setPreGameModal(false); }
      else if (rType === 'revive') { setReviveModal(false); setMoves(5); }
      return;
    }
    const timer = setTimeout(() => setAdState((p) => ({ ...p, sec: p.sec - 1 })), 1000);
    return () => clearTimeout(timer);
  }, [adState]);

  const openStage = (stgNum) => {
    if (stgNum > unlockedLevel) return;
    setPlayingLevel(stgNum);
    setScore(0);
    setSel(null);
    setActiveTool(null);
    setInStage(true);
    setPreGameModal(true);
  };

  const watchAd = (rewardType) => setAdState({ visible: true, sec: 3, rewardType });

  const claimDailyReward = () => {
    if (!canClaimToday) return;
    const reward = DAILY_REWARDS[nextSignDay - 1];
    setItems((prev) => ({ hammer: prev.hammer + reward.hammer, bomb: prev.bomb + reward.bomb, rainbow: prev.rainbow + reward.rainbow }));
    const updated = claimedDays.length >= 30 ? [1] : [...claimedDays, nextSignDay];
    setClaimedDays(updated);
    setLastClaimDate(todayStr);
    triggerFeedback('pop', '🎁 +1');
    Alert.alert('🎉', `🔨×${reward.hammer}  💣×${reward.bomb}  🌈×${reward.rainbow}`);
  };

  const buyPack = (pack) => {
    const pTitle = lang === 'zh' ? pack.titleZh : pack.titleEn;
    Alert.alert(pTitle, `HK$${pack.price} · ${pack.desc}`, [
      { text: lang === 'zh' ? '取消' : 'Cancel', style: 'cancel' },
      {
        text: lang === 'zh' ? '確認購買' : 'Confirm',
        onPress: () => {
          setItems((p) => ({ hammer: p.hammer + pack.hammer, bomb: p.bomb + pack.bomb, rainbow: p.rainbow + pack.rainbow }));
          triggerFeedback('boom', '🎉');
          setActiveTab('game');
        },
      },
    ]);
  };

  const addFriend = () => {
    const code = friendInput.trim().toUpperCase();
    if (!code) return;
    if (friends.some((f) => f.id === code)) return;
    const randPet = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const newF = { id: code, name: `Player (${code}) ${randPet}`, level: Math.floor(2 + Math.random() * 10), score: Math.floor(2000 + Math.random() * 8000), gifted: false };
    setFriends([newF, ...friends]);
    setFriendInput('');
  };

  const sendFriendGift = (fid) => {
    setFriends((prev) => prev.map((f) => (f.id === fid ? { ...f, gifted: true } : f)));
    setItems((p) => ({ ...p, hammer: p.hammer + 1 }));
    triggerFeedback('pop', '🎁 +1 🔨');
  };

  const triggerBombAt = (br, bc, consumeStep = true) => {
    const blast = [];
    for (let r = Math.max(0, br - 1); r <= Math.min(N - 1, br + 1); r++) {
      for (let c = Math.max(0, bc - 1); c <= Math.min(N - 1, bc + 1); c++) blast.push([r, c]);
    }
    const pts = blast.length * 50;
    setScore((s) => s + pts);
    setTotalScore((tot) => tot + pts);
    if (consumeStep) setMoves((m) => Math.max(0, m - 1));
    setBoard((prev) => dropPets(prev, blast, null, false));
    setSel(null);
    triggerFeedback('boom', `💥 +${pts}`);
  };

  const selectTool = (toolKey) => {
    if (activeTool === toolKey) return setActiveTool(null);
    if (items[toolKey] <= 0) {
      setActiveTab('shop');
      return;
    }
    setActiveTool(toolKey);
    setSel(null);
  };

  const tap = (r, c) => {
    if (busy || moves <= 0) return;
    const cellVal = board[r][c];

    if (activeTool) {
      if (activeTool === 'hammer') {
        setItems((p) => ({ ...p, hammer: p.hammer - 1 }));
        setScore((s) => s + 80);
        setTotalScore((tot) => tot + 80);
        setBoard((prev) => dropPets(prev, [[r, c]], null, false));
        triggerFeedback('pop', '🔨 +80');
      } else if (activeTool === 'bomb') {
        setItems((p) => ({ ...p, bomb: p.bomb - 1 }));
        triggerBombAt(r, c, false);
      } else if (activeTool === 'rainbow') {
        if (isObs(cellVal) || cellVal === BOMB) return;
        const sameCoords = [];
        for (let rr = 0; rr < N; rr++) {
          for (let cc = 0; cc < N; cc++) {
            if (board[rr][cc] === cellVal) sameCoords.push([rr, cc]);
          }
        }
        const pts = sameCoords.length * 75;
        setItems((p) => ({ ...p, rainbow: p.rainbow - 1 }));
        setScore((s) => s + pts);
        setTotalScore((tot) => tot + pts);
        setBoard((prev) => dropPets(prev, sameCoords, null, true));
        triggerFeedback('boom', `🌈 +${pts}`);
      }
      setActiveTool(null);
      return;
    }

    if (isObs(cellVal)) return;
    if (cellVal === BOMB) return triggerBombAt(r, c, true);

    if (!sel) return setSel([r, c]);
    const [sr, sc] = sel;
    if (sr === r && sc === c) return setSel(null);
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) return setSel([r, c]);

    const copy = board.map((row) => [...row]);
    [copy[sr][sc], copy[r][c]] = [copy[r][c], copy[sr][sc]];
    if (getMatches(copy).coords.length > 0) {
      setBoard(copy);
      setMoves((m) => m - 1);
    }
    setSel(null);
  };

  const contactSupport = () => {
    const email = 'winglok435@gmail.com';
    const subject = encodeURIComponent('PetPop - Customer Support');
    Linking.openURL(`mailto:${email}?subject=${subject}`).catch(() => {
      Alert.alert('Support Email', email);
    });
  };
  return (
    <SafeAreaView style={s.mainContainer}>
      <View style={s.topHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity style={s.miniAvatarBadge} onPress={() => setActiveTab('profile')}>
            <Text style={{ fontSize: 22 }}>{avatar}</Text>
          </TouchableOpacity>
          <View>
            <Text style={s.title}>{t.appName}</Text>
            <Text style={s.sub}>{t.sub}</Text>
          </View>
        </View>
        <TouchableOpacity style={s.soundQuickBtn} onPress={() => { setBgmOn(!bgmOn); setSfxOn(!bgmOn); }}>
          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#FF7A59' }}>{bgmOn ? t.soundOn : t.soundOff}</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'game' && !inStage && (
        <ScrollView style={s.tabPage} contentContainerStyle={{ alignItems: 'center', paddingBottom: 24 }}>
          <View style={[s.card, { width: '100%', alignItems: 'center', backgroundColor: '#FFFDF9' }]}>
            <Text style={s.pageTitle}>{t.mapTitle}</Text>
            <Text style={s.pageSub}>{t.mapSub}</Text>
            <View style={s.legendBar}>
              <Text style={s.legendTxt}>🪵 1下</Text>
              <Text style={s.legendTxt}>🪨 2下</Text>
              <Text style={s.legendTxt}>🛡️ 3下</Text>
            </View>
            {MAP_STAGES.map((item) => {
              const isUnlocked = item.stage <= unlockedLevel;
              const isCurrent = item.stage === unlockedLevel;
              const isCleared = item.stage < unlockedLevel;
              return (
                <View key={item.stage} style={{ alignItems: 'center', marginVertical: 8, transform: [{ translateX: item.offset }] }}>
                  {isCurrent && (
                    <Animated.View style={[s.mapAvatarTag, { transform: [{ scale: pulseAnim }] }]}>
                      <Text style={{ fontSize: 22 }}>{avatar}</Text>
                    </Animated.View>
                  )}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    disabled={!isUnlocked}
                    style={[
                      s.mapNode,
                      isCleared && s.mapNodeCleared,
                      isCurrent && s.mapNodeCurrent,
                      !isUnlocked && s.mapNodeLocked,
                    ]}
                    onPress={() => openStage(item.stage)}
                  >
                    <Text style={{ fontSize: 12 }}>{item.zone}</Text>
                    <Text style={{ color: isUnlocked ? '#FFF' : '#999', fontWeight: 'bold', fontSize: 16 }}>
                      {isUnlocked ? item.stage : '🔒'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {activeTab === 'game' && inStage && (
        <View style={s.gameArea}>
          <View style={s.bar}>
            <TouchableOpacity style={s.backMapBtn} onPress={() => setInStage(false)}>
              <Text style={{ color: '#FF7A59', fontWeight: 'bold', fontSize: 12 }}>{t.backMap}</Text>
            </TouchableOpacity>
            <View style={s.stat}>
              <Text style={s.lbl}>{t.levelLbl}</Text>
              <Text style={s.val}>{t.levelVal(playingLevel)}</Text>
            </View>
            <View style={s.stat}>
              <Text style={s.lbl}>{t.obsLbl}</Text>
              <Text style={[s.val, { color: '#D9480F' }]}>🧱 {remObs}</Text>
            </View>
            <View style={s.stat}>
              <Text style={s.lbl}>{t.movesLbl}</Text>
              <Text style={[s.val, { color: moves <= 5 ? '#E53E3E' : '#FF7A59' }]}>{moves}</Text>
            </View>
          </View>

          <View style={{ height: 24, justifyContent: 'center' }}>
            {activeTool ? (
              <Text style={s.toolTip}>{t.toolTip(t[activeTool])}</Text>
            ) : fxText ? (
              <Text style={s.combo}>{fxText}</Text>
            ) : null}
          </View>
<Animated.View style={[s.board, { transform: [{ scale: boardScale }] }]}>
            {board.map((row, r) => (
              <View key={r} style={{ flexDirection: 'row' }}>
                {row.map((cell, c) => {
                  const active = sel && sel[0] === r && sel[1] === c;
                  const isBomb = cell === BOMB;
                  const obs = isObs(cell);
                  const isFlash = flashKeys.has(`${r},${c}`);
                  return (
                    <TouchableOpacity
                      key={`${r}-${c}`}
                      activeOpacity={0.75}
                      style={[
                        s.cell,
                        active && s.activeCell,
                        isBomb && s.bombCell,
                        cell === 'OBS_1' && s.woodCell,
                        cell === 'OBS_2' && s.stoneCell,
                        cell === 'OBS_3' && s.ironCell,
                        isFlash && s.flashCell,
                      ]}
                      onPress={() => tap(r, c)}
                    >
                      <Text style={{ fontSize: CELL * 0.6 }}>{obs ? obsIcon(cell) : cell}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </Animated.View>

          <View style={s.toolBar}>
            <TouchableOpacity style={[s.toolBtn, activeTool === 'hammer' && s.toolBtnActive]} onPress={() => selectTool('hammer')}>
              <Text style={s.toolIcon}>🔨</Text>
              <Text style={s.toolName}>{t.hammer} ({items.hammer})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.toolBtn, activeTool === 'bomb' && s.toolBtnActive]} onPress={() => selectTool('bomb')}>
              <Text style={s.toolIcon}>💣</Text>
              <Text style={s.toolName}>{t.bomb} ({items.bomb})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.toolBtn, activeTool === 'rainbow' && s.toolBtnActive]} onPress={() => selectTool('rainbow')}>
              <Text style={s.toolIcon}>🌈</Text>
              <Text style={s.toolName}>{t.rainbow} ({items.rainbow})</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {activeTab === 'checkin' && (
        <ScrollView style={s.tabPage}>
          <View style={s.card}>
            <Text style={s.pageTitle}>{t.checkinTitle}</Text>
            <Text style={s.pageSub}>{t.checkinSub(claimedDays.length)}</Text>
            <View style={s.gridWrap}>
              {DAILY_REWARDS.map((item) => {
                const isDone = claimedDays.includes(item.day);
                const isCurrent = item.day === nextSignDay && canClaimToday;
                return (
                  <View key={item.day} style={[s.dayCell, item.big && s.dayCellBig, isCurrent && s.dayCellCurrent, isDone && s.dayCellDone]}>
                    <Text style={{ fontSize: 10, color: '#888', fontWeight: 'bold' }}>{t.dayPrefix(item.day)}</Text>
                    <Text style={{ fontSize: 18, marginVertical: 2 }}>{isDone ? '✅' : item.icon}</Text>
                    <Text style={{ fontSize: 9, color: '#555', fontWeight: 'bold' }}>{lang === 'zh' ? item.labelZh : item.labelEn}</Text>
                  </View>
                );
              })}
            </View>
            <TouchableOpacity
              style={[s.primaryBtn, { backgroundColor: canClaimToday ? '#FF7A59' : '#CCC', marginTop: 10 }]}
              onPress={claimDailyReward}
            >
              <Text style={s.primaryBtnTxt}>{canClaimToday ? t.claimBtn(nextSignDay) : t.claimedBtn}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {activeTab === 'shop' && (
        <ScrollView style={s.tabPage}>
          <View style={s.card}>
            <Text style={s.pageTitle}>{t.shopTitle}</Text>
            <Text style={s.pageSub}>{t.shopSub(items.hammer, items.bomb, items.rainbow)}</Text>
            {SHOP_PACKS.map((pack) => (
              <TouchableOpacity key={pack.id} style={s.packRow} onPress={() => buyPack(pack)}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#333' }}>{lang === 'zh' ? pack.titleZh : pack.titleEn}</Text>
                  <Text style={{ fontSize: 12, color: '#666', marginTop: 3 }}>{pack.desc}</Text>
                </View>
                <View style={s.priceTag}>
                  <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 15 }}>HK${pack.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}

      {activeTab === 'profile' && (
        <ScrollView style={s.tabPage}>
          <View style={s.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={s.bigAvatarCircle}>
                <Text style={{ fontSize: 34 }}>{avatar}</Text>
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={s.pageTitle}>{t.profileTitle}</Text>
                <Text style={{ fontSize: 12, color: '#888', fontWeight: 'bold' }}>ID: {myId}</Text>
              </View>
            </View>

            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#666', marginBottom: 8 }}>{t.avatarTitle}</Text>
            <View style={s.avatarGrid}>
              {AVATARS.map((av) => {
                const selectedAv = avatar === av;
                return (
                  <TouchableOpacity
                    key={av}
                    style={[s.avatarChoice, selectedAv && s.avatarChoiceActive]}
                    onPress={() => { setAvatar(av); triggerFeedback('pop'); }}
                  >
                    <Text style={{ fontSize: 22 }}>{av}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={s.profileStatsRow}>
              <View style={s.pStatBox}>
                <Text style={s.pStatNum}>{t.levelVal(unlockedLevel)}</Text>
                <Text style={s.pStatLbl}>{t.maxLvl}</Text>
              </View>
              <View style={s.pStatBox}>
                <Text style={s.pStatNum}>{totalScore}</Text>
                <Text style={s.pStatLbl}>{t.totScore}</Text>
              </View>
              <View style={s.pStatBox}>
                <Text style={s.pStatNum}>{t.daysUnit(claimedDays.length)}</Text>
                <Text style={s.pStatLbl}>{t.signDays}</Text>
              </View>
            </View>
          </View>
<View style={s.card}>
            <Text style={s.pageTitle}>{t.friendsTitle(friends.length)}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              <TextInput
                style={s.friendInput}
                placeholder={t.friendPlaceholder}
                value={friendInput}
                onChangeText={setFriendInput}
              />
              <TouchableOpacity style={s.addFriendBtn} onPress={addFriend}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 13 }}>{t.addBtn}</Text>
              </TouchableOpacity>
            </View>
            {friends.map((f) => (
              <View key={f.id} style={s.friendRow}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', color: '#333', fontSize: 14 }}>{f.name}</Text>
                  <Text style={{ fontSize: 11, color: '#888' }}>{t.friendProg(f.level, f.score)}</Text>
                </View>
                <TouchableOpacity
                  style={[s.giftBtn, f.gifted && { backgroundColor: '#CBD5E0' }]}
                  disabled={f.gifted}
                  onPress={() => sendFriendGift(f.id)}
                >
                  <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>{f.gifted ? t.giftedBtn : t.giftBtn}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={s.card}>
            <Text style={s.pageTitle}>{t.settingsTitle}</Text>
            <View style={s.settingRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold', color: '#333' }}>{t.langTitle}</Text>
                <Text style={{ fontSize: 11, color: '#888' }}>{t.langSub}</Text>
              </View>
              <TouchableOpacity style={[s.togglePill, { backgroundColor: '#3182CE' }]} onPress={() => setLang(lang === 'zh' ? 'en' : 'zh')}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>{lang === 'zh' ? 'English' : '繁體中文'}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.settingRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold', color: '#333' }}>{t.bgmTitle}</Text>
                <Text style={{ fontSize: 11, color: '#888' }}>{t.bgmSub}</Text>
              </View>
              <TouchableOpacity style={[s.togglePill, bgmOn ? s.toggleOn : s.toggleOff]} onPress={() => setBgmOn(!bgmOn)}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>{bgmOn ? t.on : t.off}</Text>
              </TouchableOpacity>
            </View>
            <View style={[s.settingRow, { borderBottomWidth: 0 }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: 'bold', color: '#333' }}>{t.sfxTitle}</Text>
                <Text style={{ fontSize: 11, color: '#888' }}>{t.sfxSub}</Text>
              </View>
              <TouchableOpacity style={[s.togglePill, sfxOn ? s.toggleOn : s.toggleOff]} onPress={() => setSfxOn(!sfxOn)}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>{sfxOn ? t.on : t.off}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}

      {activeTab === 'support' && (
        <ScrollView style={s.tabPage}>
          <View style={s.card}>
            <Text style={s.pageTitle}>{t.guideTitle}</Text>
            <Text style={s.guideText}>{t.g1}</Text>
            <Text style={s.guideText}>{t.g2}</Text>
            <Text style={s.guideText}>{t.g3}</Text>
          </View>
          <View style={s.card}>
            <Text style={s.pageTitle}>{t.supportTitle}</Text>
            <Text style={{ fontSize: 13, color: '#666', marginBottom: 14, lineHeight: 20 }}>{t.supportDesc}</Text>
            <TouchableOpacity style={s.primaryBtn} onPress={contactSupport}>
              <Text style={s.primaryBtnTxt}>{t.contactBtn}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      <View style={s.bottomNav}>
        {[
          { key: 'game', icon: '🎮', label: t.tabGame },
          { key: 'checkin', icon: '📅', label: t.tabCheckin, dot: canClaimToday },
          { key: 'shop', icon: '🛒', label: t.tabShop },
          { key: 'profile', icon: '👤', label: t.tabProfile },
          { key: 'support', icon: '📧', label: t.tabSupport },
        ].map((tab) => {
          const focused = activeTab === tab.key;
          return (
            <TouchableOpacity key={tab.key} style={s.navItem} onPress={() => setActiveTab(tab.key)}>
              <View style={{ position: 'relative' }}>
                <Text style={{ fontSize: 21 }}>{tab.icon}</Text>
                {tab.dot && <View style={s.redDot} />}
              </View>
              <Text style={{ fontSize: 11, marginTop: 2, fontWeight: focused ? 'bold' : 'normal', color: focused ? '#FF7A59' : '#888' }}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
<Modal visible={preGameModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>{t.preTitle(playingLevel)}</Text>
            <Text style={s.modalDesc}>{t.preDesc}</Text>
            <TouchableOpacity style={s.primaryBtn} onPress={() => watchAd('pre_bombs')}>
              <Text style={s.primaryBtnTxt}>{t.adBombs}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.primaryBtn} onPress={() => watchAd('pre_rainbow')}>
              <Text style={s.primaryBtnTxt}>{t.adRainbow}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.primaryBtn} onPress={() => watchAd('pre_moves')}>
              <Text style={s.primaryBtnTxt}>{t.adMoves}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.skipBtn} onPress={() => { setMoves(22); setBoard(makeBoard(playingLevel, 0)); setPreGameModal(false); }}>
              <Text style={{ color: '#888', fontWeight: 'bold' }}>{t.skipPre}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={reviveModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>{t.reviveTitle}</Text>
            <Text style={s.modalDesc}>{t.reviveDesc(remObs)}</Text>
            <TouchableOpacity style={[s.primaryBtn, { backgroundColor: '#38A169' }]} onPress={() => watchAd('revive')}>
              <Text style={s.primaryBtnTxt}>{t.adRevive}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.skipBtn} onPress={() => { setReviveModal(false); setInStage(false); }}>
              <Text style={{ color: '#888' }}>{t.giveUp}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={winModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>{t.winTitle(playingLevel)}</Text>
            <Text style={s.modalDesc}>{t.winDesc(score)}</Text>
            <TouchableOpacity style={s.primaryBtn} onPress={() => { setWinModal(false); openStage(playingLevel + 1); }}>
              <Text style={s.primaryBtnTxt}>{t.nextLvlBtn(playingLevel + 1)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={adState.visible} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modalCard, { backgroundColor: '#222' }]}>
            <Text style={{ color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>{t.adPlaying}</Text>
            <Text style={{ color: '#FFD700', fontSize: 15 }}>{t.adSec(adState.sec)}</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFF9F2', paddingTop: 42 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#FFE8D6' },
  miniAvatarBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFE8D6', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FF7A59' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#FF7A59' },
  sub: { fontSize: 11, color: '#9C7A65' },
  soundQuickBtn: { backgroundColor: '#FFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#FFD8C7' },
  legendBar: { flexDirection: 'row', gap: 14, backgroundColor: '#FFF0E5', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16, marginBottom: 12 },
  legendTxt: { fontSize: 12, fontWeight: 'bold', color: '#9C5518' },
  mapAvatarTag: { backgroundColor: '#FFF', padding: 4, borderRadius: 18, borderWidth: 2, borderColor: '#FF7A59', marginBottom: 4 },
  mapNode: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFF' },
  mapNodeCleared: { backgroundColor: '#48BB78' },
  mapNodeCurrent: { backgroundColor: '#FF7A59', transform: [{ scale: 1.08 }] },
  mapNodeLocked: { backgroundColor: '#E2E8F0' },
  gameArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  bar: { flexDirection: 'row', width: '100%', alignItems: 'center', backgroundColor: '#FFF', padding: 10, borderRadius: 16, marginBottom: 6, borderWidth: 1, borderColor: '#FFE4D6' },
  backMapBtn: { backgroundColor: '#FFF0E5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  stat: { alignItems: 'center', flex: 1 },
  lbl: { fontSize: 11, color: '#888', marginBottom: 2 },
  val: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  toolTip: { fontSize: 12, fontWeight: 'bold', color: '#D9480F' },
  combo: { fontSize: 16, fontWeight: 'bold', color: '#FF8C00' },
  board: { backgroundColor: '#FFE8D6', padding: 6, borderRadius: 18, borderWidth: 2, borderColor: '#FFCCA8' },
  cell: { width: CELL, height: CELL, margin: 2, backgroundColor: '#FFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activeCell: { backgroundColor: '#FFF0E5', borderWidth: 2.5, borderColor: '#FF7A59', transform: [{ scale: 1.08 }] },
  bombCell: { backgroundColor: '#FFF3CD', borderWidth: 2, borderColor: '#FF9800' },
  woodCell: { backgroundColor: '#DEB887', borderWidth: 2, borderColor: '#8B5A2B' },
  stoneCell: { backgroundColor: '#CBD5E0', borderWidth: 2, borderColor: '#718096' },
  ironCell: { backgroundColor: '#718096', borderWidth: 2, borderColor: '#2D3748' },
  flashCell: { backgroundColor: '#FFD6A5', transform: [{ scale: 1.12 }] },
  toolBar: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', marginTop: 12, gap: 8 },
  toolBtn: { flex: 1, backgroundColor: '#FFF', paddingVertical: 9, borderRadius: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#FFE4D6' },
  toolBtnActive: { backgroundColor: '#FFE8D6', borderColor: '#FF7A59', transform: [{ scale: 1.04 }] },
  toolIcon: { fontSize: 21, marginBottom: 2 },
  toolName: { fontSize: 12, fontWeight: 'bold', color: '#444' },
  tabPage: { flex: 1, paddingHorizontal: 14, paddingTop: 12 },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: '#FFE8D6' },
  pageTitle: { fontSize: 17, fontWeight: 'bold', color: '#FF7A59', marginBottom: 4 },
  pageSub: { fontSize: 12, color: '#777', marginBottom: 12 },
  gridWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  dayCell: { width: '18.5%', backgroundColor: '#FFF9F2', borderRadius: 10, paddingVertical: 6, alignItems: 'center', marginBottom: 6, borderWidth: 1, borderColor: '#FFE4D6' },
  dayCellBig: { backgroundColor: '#FFFBEB', borderColor: '#F59E0B' },
  dayCellCurrent: { borderWidth: 2, borderColor: '#FF7A59', backgroundColor: '#FFF0E5' },
  dayCellDone: { backgroundColor: '#F2F2F2', borderColor: '#E2E8F0' },
  packRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF9F2', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#FFD8C7', marginBottom: 10 },
  priceTag: { backgroundColor: '#FF7A59', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  bigAvatarCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFE8D6', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FF7A59' },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  avatarChoice: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FFF9F2', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFE4D6' },
  avatarChoiceActive: { backgroundColor: '#FFE8D6', borderColor: '#FF7A59', transform: [{ scale: 1.08 }] },
  profileStatsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#FFF9F2', padding: 12, borderRadius: 14, marginTop: 4 },
  pStatBox: { alignItems: 'center' },
  pStatNum: { fontSize: 16, fontWeight: 'bold', color: '#FF7A59' },
  pStatLbl: { fontSize: 11, color: '#888', marginTop: 2 },
  friendInput: { flex: 1, backgroundColor: '#FFF9F2', borderWidth: 1, borderColor: '#FFD8C7', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13 },
  addFriendBtn: { backgroundColor: '#FF7A59', paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center' },
  friendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  giftBtn: { backgroundColor: '#38A169', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F3F3' },
  togglePill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  toggleOn: { backgroundColor: '#38A169' },
  toggleOff: { backgroundColor: '#CBD5E0' },
  guideText: { fontSize: 13, color: '#555', lineHeight: 22, marginBottom: 6 },
  primaryBtn: { width: '100%', backgroundColor: '#FF7A59', paddingVertical: 13, borderRadius: 12, alignItems: 'center', marginBottom: 10 },
  primaryBtnTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  skipBtn: { marginTop: 4, padding: 8 },
  bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#FFE8D6', paddingTop: 8, paddingBottom: 52 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  redDot: { position: 'absolute', top: -2, right: -4, width: 9, height: 9, borderRadius: 5, backgroundColor: '#E53E3E' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalCard: { backgroundColor: '#FFF', width: '86%', padding: 20, borderRadius: 20, alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FF7A59', marginBottom: 6 },
  modalDesc: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 14 },
});
