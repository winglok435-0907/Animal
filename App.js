import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, Image, ImageBackground,
  Dimensions, ScrollView, Modal, TextInput, Animated, Easing,
  Vibration, SafeAreaView, StatusBar, Alert
} from 'react-native';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: W, height: H } = Dimensions.get('window');
const GRID_SIZE = 7;
const TILE_SIZE = Math.floor((W - 36) / GRID_SIZE);

const ASSETS = {
  loading_bg: require('./assets/loading_bg.JPG'),
  map_bg: require('./assets/map_bg.JPG'),
  bear_base: require('./assets/bear_base.jpg'),
  bear_kungfu: require('./assets/bear_kungfu.jpg'),
  bear_rock: require('./assets/bear_rock.jpg'),
  cat_base: require('./assets/cat_base.jpg'),
  cat_cyber: require('./assets/cat_cyber.jpg'),
  cat_neon: require('./assets/cat_neon.jpg'),
  dragon_base: require('./assets/dragon_base.jpg'),
  dragon_gold: require('./assets/dragon_gold.jpg'),
  dargon_void: require('./assets/dargon_void.jpg'),
  eagle_base: require('./assets/eagle_base.jpg'),
  eagle_storm: require('./assets/eagle_storm.jpg'),
  eagle_gold: require('./assets/eagle_gold.jpg'),
  elephant_base: require('./assets/elephant_base.jpg'),
  elephant_gold: require('./assets/elephant_gold.jpg'),
  elephant_fortress: require('./assets/elephant_fortress.jpg'),
  phoenix_base: require('./assets/phoenix_base.jpg'),
  phoenix_ice: require('./assets/phoenix_ice.jpg'),
  phoenix_galaxy: require('./assets/phoenix_galaxy.jpg'),
  rabbit_base: require('./assets/rabbit_base.jpg'),
  rabbit_moon: require('./assets/rabbit_moon.jpg'),
  rabbit_cyber: require('./assets/rabbit_cyber.jpg'),
  shark_base: require('./assets/shark_base.jpg'),
  shark_cyber: require('./assets/shark_cyber.jpg'),
  shark_abyss: require('./assets/shark_abyss.jpg'),
  monkey_base: require('./assets/monkey_base.jpg'),
  monkey_wukong: require('./assets/monkey_wukong.jpg'),
  monkey_neon: require('./assets/monkey_neon.jpg'),
  fox_base: require('./assets/fox_base.jpg'),
  fox_cyber: require('./assets/fox_cyber.jpg'),
  fox_spirit: require('./assets/fox_spirit.jpg'),
  lion_base: require('./assets/lion_base.jpg'),
  lion_king: require('./assets/lion_king.jpg'),
  lion_cyber: require('./assets/lion_cyber.jpg'),
  qilin_base: require('./assets/qilin_base.jpg'),
  qilin_god: require('./assets/qilin_god.jpg'),
  wolf_inferno: require('./assets/wolf_inferno.jpg'),
  wolf_mecha: require('./assets/wolf_mecha.jpg'),
};

const SOUNDS = {
  click: require('./assets/sfx_click.wav'),
  swap: require('./assets/sfx_swap.wav'),
  match: require('./assets/sfx_match.wav'),
  combo: require('./assets/sfx_combo.wav'),
  bomb: require('./assets/sfx_bomb.wav'),
  ult: require('./assets/sfx_ult.wav'),
  gacha: require('./assets/sfx_gacha.wav'),
  win: require('./assets/sfx_win.wav'),
  bgm_lobby: require('./assets/bgm_lobby.wav'),
  bgm_battle: require('./assets/bgm_battle.wav'),
};

const PETS = [
  {
    id: 'bear', name: '巨熊', rarity: 'common', price: 888, color: '#2ECC71',
    skillName: '裂地重擊', skillDesc: '震碎中央3×3方塊並連破2層障礙',
    skins: [
      { id: 'bear_base', name: '星際原皮', price: 0 },
      { id: 'bear_kungfu', name: '功夫武聖', price: 388 },
      { id: 'bear_rock', name: '熔岩重裝', price: 688 },
    ]
  },
  {
    id: 'cat', name: '幻影貓', rarity: 'common', price: 888, color: '#9B59B6',
    skillName: '暗影十字斬', skillDesc: '十字貫穿消除整排與整列方塊',
    skins: [
      { id: 'cat_base', name: '暗夜原皮', price: 0 },
      { id: 'cat_cyber', name: '賽博刺客', price: 388 },
      { id: 'cat_neon', name: '霓虹幻影', price: 688 },
    ]
  },
  {
    id: 'dragon', name: '蒼龍', rarity: 'common', price: 888, color: '#3498DB',
    skillName: '蒼穹龍息', skillDesc: '清空2整直排助護送星際鼠下墜',
    skins: [
      { id: 'dragon_base', name: '星海原皮', price: 0 },
      { id: 'dragon_gold', name: '黃金聖龍', price: 388 },
      { id: 'dargon_void', name: '虛空紫龍', price: 688 },
    ]
  },
  {
    id: 'eagle', name: '雷霆鷹', rarity: 'common', price: 888, color: '#00F5D4',
    skillName: '風暴落雷', skillDesc: '6道追蹤閃電精準劈碎障礙與目標',
    skins: [
      { id: 'eagle_base', name: '青翼原皮', price: 0 },
      { id: 'eagle_storm', name: '紫電風暴', price: 388 },
      { id: 'eagle_gold', name: '太陽神鷹', price: 688 },
    ]
  },
  {
    id: 'elephant', name: '泰坦象', rarity: 'common', price: 888, color: '#F39C12',
    skillName: '地震踐踏', skillDesc: '清空棋盤最底2整橫排破除底層障礙',
    skins: [
      { id: 'elephant_base', name: '量子原皮', price: 0 },
      { id: 'elephant_gold', name: '神殿金象', price: 388 },
      { id: 'elephant_fortress', name: '移動要塞', price: 688 },
    ]
  },
  {
    id: 'phoenix', name: '不死鳳凰', rarity: 'common', price: 888, color: '#E74C3C',
    skillName: '涅槃星火', skillDesc: '隨機生成2顆能量炸彈並連鎖引爆',
    skins: [
      { id: 'phoenix_base', name: '烈焰原皮', price: 0 },
      { id: 'phoenix_ice', name: '冰霜極光', price: 388 },
      { id: 'phoenix_galaxy', name: '星雲宇宙', price: 688 },
    ]
  },
  {
    id: 'rabbit', name: '水晶兔', rarity: 'common', price: 888, color: '#FF6B9D',
    skillName: '量子跳躍', skillDesc: '隨機將8格普通方塊轉化為任務目標',
    skins: [
      { id: 'rabbit_base', name: '粉晶原皮', price: 0 },
      { id: 'rabbit_moon', name: '月光仙子', price: 388 },
      { id: 'rabbit_cyber', name: '量子裝甲', price: 688 },
    ]
  },
  {
    id: 'shark', name: '深海鯊', rarity: 'common', price: 888, color: '#1ABC9C',
    skillName: '深淵魚雷', skillDesc: '3發追蹤十字爆破並恢復+2步數',
    skins: [
      { id: 'shark_base', name: '深藍原皮', price: 0 },
      { id: 'shark_cyber', name: '魚雷機甲', price: 388 },
      { id: 'shark_abyss', name: '深淵螢光', price: 688 },
    ]
  },
  {
    id: 'monkey', name: '星際靈猴', rarity: 'rare', price: 1688, color: '#F1C40F',
    skillName: '齊天分身棒', skillDesc: '清空3整橫排並留下2顆雷射特殊方塊',
    skins: [
      { id: 'monkey_base', name: '星戰原皮', price: 0 },
      { id: 'monkey_wukong', name: '齊天大聖', price: 888 },
      { id: 'monkey_neon', name: '電音潮猴', price: 1288 },
    ]
  },
  {
    id: 'fox', name: '九尾狐', rarity: 'rare', price: 1688, color: '#FF9FF3',
    skillName: '九尾魅惑陣', skillDesc: '吸除場上最多的2種方塊且本回合Combo×2',
    skins: [
      { id: 'fox_base', name: '靈狐原皮', price: 0 },
      { id: 'fox_cyber', name: '賽博機甲', price: 888 },
      { id: 'fox_spirit', name: '金粉極光', price: 1288 },
    ]
  },
  {
    id: 'lion', name: '烈焰獅', rarity: 'rare', price: 1688, color: '#E67E22',
    skillName: '太陽王咆哮', skillDesc: '全盤障礙破1層＋中央5×5太陽大爆炸',
    skins: [
      { id: 'lion_base', name: '星獅原皮', price: 0 },
      { id: 'lion_king', name: '黃金聖鎧', price: 888 },
      { id: 'lion_cyber', name: '紅刃機甲', price: 1288 },
    ]
  },
  {
    id: 'qilin', name: '星際麒麟', rarity: 'mythic', price: 4888, color: '#FF007F',
    skillName: '創世極光審判', skillDesc: '生成1顆黑洞彩球＋3顆特殊方塊全引爆並+3步數',
    skins: [
      { id: 'qilin_base', name: '七彩極光', price: 0 },
      { id: 'qilin_god', name: '金粉創世神', price: 2388 },
    ]
  },
  {
    id: 'wolf', name: '魔神雷狼', rarity: 'mythic', price: 4888, color: '#00D2FF',
    skillName: '末日雷獄狂襲', skillDesc: '雷電穿梭10次狂轟目標與障礙且Combo+5',
    skins: [
      { id: 'wolf_inferno', name: '末日熔岩', price: 0 },
      { id: 'wolf_mecha', name: '蒼藍魔神', price: 2388 },
    ]
  },
];

const TILE_TYPES = ['bear', 'cat', 'dragon', 'eagle', 'fox', 'lion'];

const TOPUP_PACKAGES = [
  { id: 'p1', hk: 18, coins: 300, vipPts: 18, label: '新手補給包' },
  { id: 'p2', hk: 28, coins: 520, vipPts: 28, label: '星際能量包' },
  { id: 'p3', hk: 48, coins: 980, vipPts: 48, label: '超值雙倍包' },
  { id: 'p4', hk: 108, coins: 2400, vipPts: 108, label: '神獸召喚箱' },
  { id: 'p5', hk: 368, coins: 8800, vipPts: 368, label: '至尊傳說寶庫' },
  { id: 'p6', hk: 768, coins: 20000, vipPts: 768, label: '創世神話禮包' },
];

const getVipInfo = (pts) => {
  if (pts >= 500) return { level: 3, name: 'VIP 鑽石至尊', color: '#00F5D4', bonusRate: 1.5, dailyCoins: 500, perk: '通關金幣+50%、每日領500幣、開局滿氣30%' };
  if (pts >= 150) return { level: 2, name: 'VIP 白銀領主', color: '#E0E0E0', bonusRate: 1.3, dailyCoins: 300, perk: '通關金幣+30%、每日領300幣、開局滿氣15%' };
  if (pts >= 30) return { level: 1, name: 'VIP 青銅騎士', color: '#CD7F32', bonusRate: 1.15, dailyCoins: 180, perk: '通關金幣+15%、每日領180幣' };
  return { level: 0, name: '星際見習生', color: '#8892B0', bonusRate: 1.0, dailyCoins: 100, perk: '儲值滿 HK$30 立即晉升 VIP 青銅特權' };
};

const LEVELS = Array.from({ length: 50 }, (_, idx) => {
  const lv = idx + 1;
  const isBoss = lv % 10 === 0;
  const targetAnimal = TILE_TYPES[idx % TILE_TYPES.length];
  const animalGoal = isBoss ? 35 + Math.floor(lv * 0.5) : 14 + Math.floor(lv * 0.45);
  const obsGoal = lv >= 2 ? Math.min(18, 3 + Math.floor(lv * 0.3)) : 0;
  const mouseGoal = lv % 3 === 0 || isBoss ? (isBoss ? 2 : 1) : 0;
  return {
    level: lv,
    isBoss,
    moves: isBoss ? 28 : Math.max(18, 26 - Math.floor(lv / 8)),
    targetAnimal,
    animalGoal,
    obsGoal,
    mouseGoal,
    starScore: 1200 + lv * 280,
  };
});

export default function App() {
  const [screen, setScreen] = useState('loading');
  const [loadProgress] = useState(new Animated.Value(0));
  const [meteorAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));

  const [account, setAccount] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [contactType, setContactType] = useState('phone');
  const [contactInput, setContactInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');

  const [coins, setCoins] = useState(1200);
  const [vipPoints, setVipPoints] = useState(0);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [ownedPets, setOwnedPets] = useState([]);
  const [ownedSkins, setOwnedSkins] = useState([]);
  const [equippedPet, setEquippedPet] = useState('bear');
  const [equippedSkins, setEquippedSkins] = useState({
    bear: 'bear_base', cat: 'cat_base', dragon: 'dragon_base', eagle: 'eagle_base',
    elephant: 'elephant_base', phoenix: 'phoenix_base', rabbit: 'rabbit_base', shark: 'shark_base',
    bear: 'bear_base', cat: 'cat_base', dragon: 'dragon_base', eagle: 'eagle_base',
    elephant: 'elephant_base', phoenix: 'phoenix_base', rabbit: 'rabbit_base', shark: 'shark_base',
    monkey: 'monkey_base', fox: 'fox_base', lion: 'lion_base', qilin: 'qilin_base', wolf: 'wolf_inferno'
  });
  const [gachaPity, setGachaPity] = useState(0);
  const [lastDailyDate, setLastDailyDate] = useState('');
  const [items, setItems] = useState({ hammer: 2, swapper: 2, plus5: 2 });

  const [activeTab, setActiveTab] = useState('map');
  const [gachaResultModal, setGachaResultModal] = useState(null);
  const [rankTab, setRankTab] = useState('stars');
  const [muted, setMuted] = useState(false);

  const [currentLevelObj, setCurrentLevelObj] = useState(LEVELS[0]);
  const [board, setBoard] = useState([]);
  const [movesLeft, setMovesLeft] = useState(25);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mana, setMana] = useState(0);
  const [progAnimal, setProgAnimal] = useState(0);
  const [progObs, setProgObs] = useState(0);
  const [progMouse, setProgMouse] = useState(0);
  const [selectedTile, setSelectedTile] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [battleResult, setBattleResult] = useState(null);

  const [ultAnimActive, setUltAnimActive] = useState(false);
  const [ultPetData, setUltPetData] = useState(null);
  const ultSlideAnim = useRef(new Animated.Value(-W)).current;
  const ultScaleAnim = useRef(new Animated.Value(0.6)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const bgmRef = useRef(null);

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    }).catch(() => {});

    Animated.timing(loadProgress, {
      toValue: 1,
      duration: 2400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(async () => {
      await loadSaveData();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(meteorAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(meteorAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.07, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1100, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const switchBgm = async () => {
      if (bgmRef.current) {
        try { await bgmRef.current.stopAsync(); await bgmRef.current.unloadAsync(); } catch (e) {}
        bgmRef.current = null;
      }
      if (muted || screen === 'loading' || screen === 'auth') return;
      try {
        const track = screen === 'battle' ? SOUNDS.bgm_battle : SOUNDS.bgm_lobby;
        const { sound } = await Audio.Sound.createAsync(track, { isLooping: true, volume: 0.45 });
        if (isMounted) {
          bgmRef.current = sound;
          await sound.playAsync();
        } else {
          await sound.unloadAsync();
        }
      } catch (e) {}
    };
    switchBgm();
    return () => { isMounted = false; };
  }, [screen, muted]);

  const playSfx = async (key, pitchRate = 1.0) => {
    if (muted || !SOUNDS[key]) return;
    try {
      const { sound } = await Audio.Sound.createAsync(SOUNDS[key], {
        shouldPlay: true,
        volume: 0.9,
        rate: Math.min(1.6, Math.max(0.8, pitchRate)),
        shouldCorrectPitch: true,
      });
      sound.setOnPlaybackStatusUpdate((st) => {
        if (st.didJustFinish) sound.unloadAsync().catch(() => {});
      });
    } catch (e) {}
  };

  const loadSaveData = async (specificKey = 'scifi_pets_save_default') => {
    try {
      const raw = await AsyncStorage.getItem(specificKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.account) setAccount(d.account);
        if (d.coins !== undefined) setCoins(d.coins);
        if (d.vipPoints !== undefined) setVipPoints(d.vipPoints);
        if (d.unlockedLevel) setUnlockedLevel(d.unlockedLevel);
        if (d.levelStars) setLevelStars(d.levelStars);
        if (d.ownedPets && d.ownedPets.length > 0) setOwnedPets(d.ownedPets);
        if (d.ownedSkins) setOwnedSkins(d.ownedSkins);
        if (d.equippedPet) setEquippedPet(d.equippedPet);
        if (d.equippedSkins) setEquippedSkins(d.equippedSkins);
        if (d.gachaPity !== undefined) setGachaPity(d.gachaPity);
        if (d.lastDailyDate) setLastDailyDate(d.lastDailyDate);
        if (d.items) setItems(d.items);

        if (!d.account) setScreen('auth');
        else if (!d.ownedPets || d.ownedPets.length === 0) setScreen('starter');
        else setScreen('lobby');
      } else {
        setScreen('auth');
      }
    } catch (e) {
      setScreen('auth');
    }
  };

  const persistSave = async (overrides = {}) => {
    const payload = {
      account, coins, vipPoints, unlockedLevel, levelStars,
      ownedPets, ownedSkins, equippedPet, equippedSkins,
      gachaPity, lastDailyDate, items, ...overrides
    };
    try {
      await AsyncStorage.setItem('scifi_pets_save_default', JSON.stringify(payload));
      if (payload.account && payload.account.id) {
        await AsyncStorage.setItem(`scifi_user_${payload.account.id}`, JSON.stringify(payload));
      }
    } catch (e) {}
  };

  const handleAuthSubmit = async (isGuest = false) => {
    playSfx('click');
    if (isGuest) {
      const guestAcc = { id: 'guest_local', nickname: '星際遊客', type: 'guest' };
      setAccount(guestAcc);
      await persistSave({ account: guestAcc });
      setScreen(ownedPets.length > 0 ? 'lobby' : 'starter');
      return;
    }
    const cleanId = contactInput.trim().toLowerCase();
    if (!cleanId || passwordInput.length < 4) {
      Alert.alert('資料未完整', '請輸入有效的電話號碼或 Email，以及至少 4 位數密碼。');
      return;
    }
    const userKey = `scifi_user_${cleanId}`;
    const existingRaw = await AsyncStorage.getItem(userKey);
    if (authMode === 'register') {
      if (existingRaw) {
        Alert.alert('帳號已存在', '此電話或 Email 已註冊過，請直接切換至「登入帳號」恢復進度！');
        return;
      }
      const newAcc = {
        id: cleanId,
        nickname: nicknameInput.trim() || `星際獵人_${cleanId.slice(-4)}`,
        type: contactType,
        password: passwordInput,
      };
      setAccount(newAcc);
      await persistSave({ account: newAcc });
      Alert.alert('註冊成功', '雲端存檔已綁定！換機登入此帳號即可恢復全部進度。');
      setScreen('starter');
    } else {
      if (!existingRaw) {
        Alert.alert('找不到帳號', '尚未有此帳號紀錄，請先點選「註冊新帳號」建立雲端存檔。');
        return;
      }
      const savedData = JSON.parse(existingRaw);
      if (savedData.account?.password && savedData.account.password !== passwordInput) {
        Alert.alert('密碼錯誤', '請重新確認您的登入密碼。');
        return;
      }
      await loadSaveData(userKey);
      await AsyncStorage.setItem('scifi_pets_save_default', existingRaw);
      Alert.alert('歡迎回來', `已成功恢復【${savedData.account?.nickname}】的雲端進度！`);
    }
  };

  const handlePickStarter = async (petId) => {
    playSfx('gacha');
    Vibration.vibrate(80);
    const baseSkin = `${petId}_base`;
    const newPets = [petId];
    const newSkins = [baseSkin];
    setOwnedPets(newPets);
    setOwnedSkins(newSkins);
    setEquippedPet(petId);
    await persistSave({ ownedPets: newPets, ownedSkins: newSkins, equippedPet: petId });
    setScreen('lobby');
  };

  const handleDailyCheckIn = async () => {
    const today = new Date().toDateString();
    if (lastDailyDate === today) {
      Alert.alert('今日已簽到', '明天再來領取星際補給金幣吧！');
      return;
    }
    const vip = getVipInfo(vipPoints);
    const updatedCoins = coins + vip.dailyCoins;
    setCoins(updatedCoins);
    setLastDailyDate(today);
    playSfx('win');
    Vibration.vibrate(100);
    await persistSave({ coins: updatedCoins, lastDailyDate: today });
    Alert.alert('簽到成功', `獲得【${vip.name}】每日補給 ${vip.dailyCoins} 枚星際金幣！`);
  };

  const handleTopUp = async (pkg) => {
    playSfx('win');
    Vibration.vibrate(120);
    const newCoins = coins + pkg.coins;
    const newVip = vipPoints + pkg.vipPts;
    setCoins(newCoins);
    setVipPoints(newVip);
    await persistSave({ coins: newCoins, vipPoints: newVip });
    const vipInfo = getVipInfo(newVip);
    Alert.alert('儲值成功', `已入帳 ${pkg.coins} 金幣（HK$${pkg.hk}）！\n目前等級：【${vipInfo.name}】`);
  };

  const handleBuyPet = async (pet) => {
    if (coins < pet.price) {
      Alert.alert('金幣不足', `解鎖【${pet.name}】需要 ${pet.price} 金幣，快去闖關或商店補給吧！`);
      return;
    }
    playSfx('gacha');
    Vibration.vibrate(100);
    const baseSkin = pet.skins[0].id;
    const newCoins = coins - pet.price;
    const newPets = [...ownedPets, pet.id];
    const newSkins = [...new Set([...ownedSkins, baseSkin])];
    setCoins(newCoins);
    setOwnedPets(newPets);
    setOwnedSkins(newSkins);
    setEquippedPet(pet.id);
    await persistSave({ coins: newCoins, ownedPets: newPets, ownedSkins: newSkins, equippedPet: pet.id });
    Alert.alert('召喚成功', `【${pet.name}】已加入您的出戰陣容！`);
  };

  const handleBuyOrEquipSkin = async (pet, skin) => {
    if (ownedSkins.includes(skin.id)) {
      playSfx('click');
      const nextEq = { ...equippedSkins, [pet.id]: skin.id };
      setEquippedSkins(nextEq);
      setEquippedPet(pet.id);
      await persistSave({ equippedSkins: nextEq, equippedPet: pet.id });
      return;
    }
    if (!ownedPets.includes(pet.id)) {
      Alert.alert('尚未解鎖神獸', `請先解鎖【${pet.name}】本體後再購買專屬造型！`);
      return;
    }
    if (coins < skin.price) {
      Alert.alert('金幣不足', `解鎖【${skin.name}】需要 ${skin.price} 金幣！`);
      return;
    }
    playSfx('gacha');
    Vibration.vibrate(100);
    const newCoins = coins - skin.price;
    const newSkins = [...ownedSkins, skin.id];
    const nextEq = { ...equippedSkins, [pet.id]: skin.id };
    setCoins(newCoins);
    setOwnedSkins(newSkins);
    setEquippedSkins(nextEq);
    setEquippedPet(pet.id);
    await persistSave({ coins: newCoins, ownedSkins: newSkins, equippedSkins: nextEq, equippedPet: pet.id });
    Alert.alert('造型解鎖', `已為【${pet.name}】換上全新造型【${skin.name}】！`);
  };

  const handleGachaPull = async (times = 1) => {
    const cost = times === 1 ? 300 : 2700;
    if (coins < cost) {
      Alert.alert('金幣不足', `抽卡需要 ${cost} 金幣！`);
      return;
    }
    let curCoins = coins - cost;
    let curPity = gachaPity;
    let curPets = [...ownedPets];
    let curSkins = [...ownedSkins];
    const pulledRewards = [];

    for (let i = 0; i < times; i++) {
      curPity += 1;
      const roll = Math.random();
      let chosenPet = null;
      if (curPity >= 20 || roll < 0.05) {
        curPity = 0;
        const mythics = PETS.filter(p => p.rarity === 'mythic');
        chosenPet = mythics[Math.floor(Math.random() * mythics.length)];
      } else if (roll < 0.28) {
        const rares = PETS.filter(p => p.rarity === 'rare');
        chosenPet = rares[Math.floor(Math.random() * rares.length)];
      } else {
        const commons = PETS.filter(p => p.rarity === 'common');
        chosenPet = commons[Math.floor(Math.random() * commons.length)];
      }

      if (!curPets.includes(chosenPet.id)) {
        curPets.push(chosenPet.id);
        curSkins.push(chosenPet.skins[0].id);
        pulledRewards.push({ title: `新神獸：${chosenPet.name}`, img: chosenPet.skins[0].id });
      } else {
        const lockedSkins = chosenPet.skins.filter(s => !curSkins.includes(s.id));
        if (lockedSkins.length > 0) {
          const s = lockedSkins[0];
          curSkins.push(s.id);
          pulledRewards.push({ title: `新造型：${chosenPet.name}·${s.name}`, img: s.id });
        } else {
          curCoins += 220;
          pulledRewards.push({ title: `${chosenPet.name}碎片轉化 +220金幣`, img: chosenPet.skins[0].id });
        }
      }
    }

    playSfx('gacha');
    Vibration.vibrate(140);
    setCoins(curCoins);
    setGachaPity(curPity);
    setOwnedPets(curPets);
    setOwnedSkins(curSkins);
    setGachaResultModal(pulledRewards);
    await persistSave({ coins: curCoins, gachaPity: curPity, ownedPets: curPets, ownedSkins: curSkins });
  };

  const createInitialBoard = (lvObj) => {
    const grid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        let type = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
        while (
          (c >= 2 && row[c - 1].type === type && row[c - 2].type === type) ||
          (r >= 2 && grid[r - 1][c].type === type && grid[r - 2][c].type === type)
        ) {
          type = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
        }
        row.push({ id: `${r}_${c}_${Math.random()}`, type, special: null, obs: 0, isMouse: false });
      }
      grid.push(row);
    }

    let placedObs = 0;
    while (placedObs < lvObj.obsGoal) {
      const rr = 2 + Math.floor(Math.random() * (GRID_SIZE - 2));
      const cc = Math.floor(Math.random() * GRID_SIZE);
      if (grid[rr][cc].obs === 0) {
        const layer = lvObj.level >= 25 ? 3 : lvObj.level >= 10 ? 2 : 1;
        grid[rr][cc].obs = layer;
        placedObs++;
      }
    }

    let placedMouse = 0;
    while (placedMouse < lvObj.mouseGoal) {
      const cc = Math.floor(Math.random() * GRID_SIZE);
      if (!grid[0][cc].isMouse && grid[0][cc].obs === 0) {
        grid[0][cc].isMouse = true;
        grid[0][cc].type = 'mouse';
        placedMouse++;
      }
    }
    return grid;
  };

  const startLevel = (lvObj) => {
    playSfx('click');
    const vip = getVipInfo(vipPoints);
    const startMana = vip.level === 3 ? 30 : vip.level === 2 ? 15 : 0;
    setCurrentLevelObj(lvObj);
    setBoard(createInitialBoard(lvObj));
    setMovesLeft(lvObj.moves);
    setScore(0);
    setCombo(0);
    setMana(startMana);
    setProgAnimal(0);
    setProgObs(0);
    setProgMouse(0);
    setSelectedTile(null);
    setActiveTool(null);
    setBattleResult(null);
    setScreen('battle');
  };

  const triggerScreenShake = () => {
    Vibration.vibrate(150);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const findMatches = (grid) => {
    const matched = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
    const specialsToSpawn = [];

    for (let r = 0; r < GRID_SIZE; r++) {
      let c = 0;
      while (c < GRID_SIZE) {
        const t = grid[r][c].type;
        if (!t || t === 'mouse' || grid[r][c].obs > 0) { c++; continue; }
        let end = c + 1;
        while (end < GRID_SIZE && grid[r][end].type === t && grid[r][end].obs === 0) end++;
        const len = end - c;
        if (len >= 3) {
          for (let k = c; k < end; k++) matched[r][k] = true;
          if (len >= 5) specialsToSpawn.push({ r, c: c + 2, type: t, special: 'blackhole' });
          else if (len === 4) specialsToSpawn.push({ r, c: c + 1, type: t, special: 'row' });
        }
        c = end;
      }
    }

    for (let c = 0; c < GRID_SIZE; c++) {
      let r = 0;
      while (r < GRID_SIZE) {
        const t = grid[r][c].type;
        if (!t || t === 'mouse' || grid[r][c].obs > 0) { r++; continue; }
        let end = r + 1;
        while (end < GRID_SIZE && grid[end][c].type === t && grid[end][c].obs === 0) end++;
        const len = end - r;
        if (len >= 3) {
          let crossBomb = false;
          for (let k = r; k < end; k++) {
            if (matched[k][c]) crossBomb = true;
            matched[k][c] = true;
          }
          if (len >= 5) specialsToSpawn.push({ r: r + 2, c, type: t, special: 'blackhole' });
          else if (crossBomb) specialsToSpawn.push({ r: r + 1, c, type: t, special: 'bomb' });
          else if (len === 4) specialsToSpawn.push({ r: r + 1, c, type: t, special: 'col' });
        }
        r = end;
      }
    }
    return { matched, specialsToSpawn };
  };

  const expandSpecialEffects = (grid, matched) => {
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (matched[r][c] && grid[r][c].special) {
            const sp = grid[r][c].special;
            grid[r][c].special = null;
            changed = true;
            playSfx('bomb');
            if (sp === 'row') {
              for (let cc = 0; cc < GRID_SIZE; cc++) matched[r][cc] = true;
            } else if (sp === 'col') {
              for (let rr = 0; rr < GRID_SIZE; rr++) matched[rr][c] = true;
            } else if (sp === 'bomb') {
              for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                  if (r + dr >= 0 && r + dr < GRID_SIZE && c + dc >= 0 && c + dc < GRID_SIZE) {
                    matched[r + dr][c + dc] = true;
                  }
                }
              }
            } else if (sp === 'blackhole') {
              const randType = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
              for (let rr = 0; rr < GRID_SIZE; rr++) {
                for (let cc = 0; cc < GRID_SIZE; cc++) {
                  if (grid[rr][cc].type === randType) matched[rr][cc] = true;
                }
              }
            }
          }
        }
      }
    }
  };

  const resolveBoardCascade = async (initialGrid, curCombo = 1) => {
    let grid = initialGrid.map(row => row.map(cell => ({ ...cell })));
    let stepCombo = curCombo;
    let totalAnimalAdd = 0;
    let totalObsAdd = 0;
    let totalMouseAdd = 0;
    let totalScoreAdd = 0;
    let totalManaAdd = 0;

    while (true) {
      const { matched, specialsToSpawn } = findMatches(grid);
      let hasAny = false;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) if (matched[r][c]) hasAny = true;
      }
      if (!hasAny) break;

      expandSpecialEffects(grid, matched);
      playSfx(stepCombo > 1 ? 'combo' : 'match', 1 + (stepCombo - 1) * 0.08);

      const obsHit = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (matched[r][c] && !grid[r][c].isMouse) {
            if (grid[r][c].type === currentLevelObj.targetAnimal) totalAnimalAdd++;
            totalScoreAdd += 60 * stepCombo;
            totalManaAdd += 5;
            grid[r][c].type = null;

            const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            dirs.forEach(([dr, dc]) => {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && grid[nr][nc].obs > 0 && !obsHit[nr][nc]) {
                obsHit[nr][nc] = true;
                grid[nr][nc].obs -= 1;
                if (grid[nr][nc].obs === 0) totalObsAdd++;
              }
            });
          }
        }
      }

      specialsToSpawn.forEach(sp => {
        if (!grid[sp.r][sp.c].isMouse) {
          grid[sp.r][sp.c] = { id: `${sp.r}_${sp.c}_${Math.random()}`, type: sp.type, special: sp.special, obs: 0, isMouse: false };
        }
      });

      for (let c = 0; c < GRID_SIZE; c++) {
        let writeRow = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (grid[r][c].type !== null) {
            grid[writeRow][c] = { ...grid[r][c] };
            if (writeRow !== r) grid[r][c].type = null;
            writeRow--;
          }
        }
        for (let r = writeRow; r >= 0; r--) {
          const nt = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
          grid[r][c] = { id: `${r}_${c}_${Math.random()}`, type: nt, special: null, obs: 0, isMouse: false };
        }
      }

      for (let c = 0; c < GRID_SIZE; c++) {
        if (grid[GRID_SIZE - 1][c].isMouse) {
          totalMouseAdd++;
          const nt = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
          grid[GRID_SIZE - 1][c] = { id: `m_${c}_${Math.random()}`, type: nt, special: null, obs: 0, isMouse: false };
        }
      }

      setBoard(grid.map(r => r.map(x => ({ ...x }))));
      setCombo(stepCombo);
      await new Promise(res => setTimeout(res, 240));
      stepCombo++;
    }

    setScore(s => s + totalScoreAdd);
    setMana(m => Math.min(100, m + totalManaAdd));
    setProgAnimal(p => p + totalAnimalAdd);
    setProgObs(p => p + totalObsAdd);
    setProgMouse(p => p + totalMouseAdd);
    return grid;
  };

  const attemptSwap = async (r1, c1, r2, c2) => {
    if (isBusy || battleResult || ultAnimActive) return;
    if (r2 < 0 || r2 >= GRID_SIZE || c2 < 0 || c2 >= GRID_SIZE) return;
    if (board[r1][c1].obs > 0 || board[r2][c2].obs > 0) return;

    setIsBusy(true);
    setSelectedTile(null);
    playSfx('swap');

    const nextGrid = board.map(r => r.map(x => ({ ...x })));
    const temp = nextGrid[r1][c1];
    nextGrid[r1][c1] = nextGrid[r2][c2];
    nextGrid[r2][c2] = temp;

    if (activeTool === 'swapper') {
      setActiveTool(null);
      setItems(it => { const u = { ...it, swapper: it.swapper - 1 }; persistSave({ items: u }); return u; });
      setBoard(nextGrid);
      await resolveBoardCascade(nextGrid, 1);
      setIsBusy(false);
      return;
    }

    if (nextGrid[r1][c1].special && nextGrid[r2][c2].special) {
      setMovesLeft(m => m - 1);
      setBoard(nextGrid);
      triggerScreenShake();
      await resolveBoardCascade(nextGrid, 2);
      setIsBusy(false);
      return;
    }

    const { matched } = findMatches(nextGrid);
    let valid = false;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) if (matched[r][c]) valid = true;
    }

    if (valid) {
      setMovesLeft(m => m - 1);
      setBoard(nextGrid);
      await resolveBoardCascade(nextGrid, 1);
    } else {
      await new Promise(res => setTimeout(res, 160));
    }
    setIsBusy(false);
  };

  const triggerPetUltimate = async () => {
    if (mana < 100 || isBusy || ultAnimActive || battleResult) return;
    setIsBusy(true);
    setMana(0);

    const petObj = PETS.find(p => p.id === equippedPet) || PETS.at(0);
    const activeSkinId = equippedSkins[petObj.id] || petObj.skins.at(0).id;
    setUltPetData({ ...petObj, activeSkinId });
    setUltAnimActive(true);

    playSfx('ult');
    triggerScreenShake();

    ultSlideAnim.setValue(-W);
    ultScaleAnim.setValue(0.65);
    Animated.sequence([
      Animated.parallel([
        Animated.spring(ultSlideAnim, { toValue: 0, friction: 6, tension: 70, useNativeDriver: true }),
        Animated.timing(ultScaleAnim, { toValue: 1.15, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(ultScaleAnim, { toValue: 1.05, duration: 2000, useNativeDriver: true }),
      Animated.timing(ultSlideAnim, { toValue: W, duration: 350, useNativeDriver: true }),
    ]).start();

    await new Promise(res => setTimeout(res, 2900));
    setUltAnimActive(false);
    triggerScreenShake();
    playSfx('bomb');

    let g = board.map(r => r.map(x => ({ ...x })));
    let bonusScore = 500;
    let obsCleared = 0;
    let animalCleared = 0;

    const clearCell = (r, c, breakLayer = 1) => {
      if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return;
      if (g[r][c].isMouse) return;
      if (g[r][c].obs > 0) {
        g[r][c].obs = Math.max(0, g[r][c].obs - breakLayer);
        if (g[r][c].obs === 0) obsCleared++;
      } else if (g[r][c].type) {
        if (g[r][c].type === currentLevelObj.targetAnimal) animalCleared++;
        g[r][c].type = null;
        bonusScore += 80;
      }
    };

    switch (petObj.id) {
      case 'bear':
        for (let r = 2; r <= 4; r++) for (let c = 2; c <= 4; c++) clearCell(r, c, 2);
        break;
      case 'cat':
        for (let i = 0; i < GRID_SIZE; i++) { clearCell(3, i, 1); clearCell(i, 3, 1); }
        break;
      case 'dragon':
        for (let r = 0; r < GRID_SIZE; r++) { clearCell(r, 2, 1); clearCell(r, 4, 1); }
        break;
      case 'eagle': {
        let strikes = 0;
        for (let r = 0; r < GRID_SIZE && strikes < 6; r++) {
          for (let c = 0; c < GRID_SIZE && strikes < 6; c++) {
            if (g[r][c].obs > 0 || g[r][c].type === currentLevelObj.targetAnimal) { clearCell(r, c, 2); strikes++; }
          }
        }
        break;
      }
      case 'elephant':
        for (let c = 0; c < GRID_SIZE; c++) { clearCell(GRID_SIZE - 1, c, 2); clearCell(GRID_SIZE - 2, c, 2); }
        break;
      case 'phoenix':
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          clearCell(2 + dr, 2 + dc, 1);
          clearCell(4 + dr, 4 + dc, 1);
        }
        break;
      case 'rabbit': {
        let converted = 0;
        for (let r = 0; r < GRID_SIZE && converted < 8; r++) {
          for (let c = 0; c < GRID_SIZE && converted < 8; c++) {
            if (!g[r][c].isMouse && g[r][c].obs === 0 && g[r][c].type !== currentLevelObj.targetAnimal) {
              g[r][c].type = currentLevelObj.targetAnimal;
              converted++;
            }
          }
        }
        break;
      }
      case 'shark':
        for (let d = -1; d <= 1; d++) {
          clearCell(1 + d, 1, 1); clearCell(1, 1 + d, 1);
          clearCell(3 + d, 3, 1); clearCell(3, 3 + d, 1);
          clearCell(5 + d, 5, 1); clearCell(5, 5 + d, 1);
        }
        setMovesLeft(m => m + 2);
        break;
      case 'monkey':
        for (let c = 0; c < GRID_SIZE; c++) { clearCell(1, c, 1); clearCell(3, c, 1); clearCell(5, c, 1); }
        g[3][2].special = 'row';
        g[3][4].special = 'col';
        break;
      case 'fox': {
        const t1 = TILE_TYPES.at(0);
        const t2 = TILE_TYPES.at(1);
        for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) {
          if (g[r][c].type === t1 || g[r][c].type === t2) clearCell(r, c, 1);
        }
        bonusScore *= 2;
        break;
      }
      case 'lion':
        for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) {
          if (g[r][c].obs > 0) clearCell(r, c, 1);
          else if (r >= 1 && r <= 5 && c >= 1 && c <= 5) clearCell(r, c, 1);
        }
        break;
      case 'qilin':
        for (let r = 1; r <= 5; r++) for (let c = 1; c <= 5; c++) clearCell(r, c, 2);
        setMovesLeft(m => m + 3);
        break;
      case 'wolf':
        for (let k = 0; k < 12; k++) {
          clearCell(Math.floor(Math.random() * GRID_SIZE), Math.floor(Math.random() * GRID_SIZE), 2);
        }
        setCombo(c => c + 5);
        break;
    }

    for (let c = 0; c < GRID_SIZE; c++) {
      let writeRow = GRID_SIZE - 1;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (g[r][c].type !== null) {
          g[writeRow][c] = { ...g[r][c] };
          if (writeRow !== r) g[r][c].type = null;
          writeRow--;
        }
      }
      for (let r = writeRow; r >= 0; r--) {
        g[r][c] = { id: `u_${r}_${c}_${Math.random()}`, type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)], special: null, obs: 0, isMouse: false };
      }
    }

    setScore(s => s + bonusScore);
    setProgObs(p => p + obsCleared);
    setProgAnimal(p => p + animalCleared);
    setBoard(g);
    await resolveBoardCascade(g, 2);
    setIsBusy(false);
  };
  useEffect(() => {
    if (screen !== 'battle' || isBusy || battleResult || ultAnimActive) return;
    const winAnimal = progAnimal >= currentLevelObj.animalGoal;
    const winObs = progObs >= currentLevelObj.obsGoal;
    const winMouse = progMouse >= currentLevelObj.mouseGoal;

    if (winAnimal && winObs && winMouse) {
      playSfx('win');
      const vipInfo = getVipInfo(vipPoints);
      const finalScore = score + movesLeft * 150;
      const stars = finalScore >= currentLevelObj.starScore * 1.25 ? 3 : finalScore >= currentLevelObj.starScore * 0.85 ? 2 : 1;
      const baseReward = 50 + Math.floor(Math.random() * 51);
      const finalReward = Math.round(baseReward * vipInfo.bonusRate);

      const nextCoins = coins + finalReward;
      const nextUnlock = Math.min(50, Math.max(unlockedLevel, currentLevelObj.level + 1));
      const nextStars = { ...levelStars, [currentLevelObj.level]: Math.max(levelStars[currentLevelObj.level] || 0, stars) };

      setCoins(nextCoins);
      setUnlockedLevel(nextUnlock);
      setLevelStars(nextStars);
      setBattleResult({ win: true, stars, reward: finalReward });
      persistSave({ coins: nextCoins, unlockedLevel: nextUnlock, levelStars: nextStars });
    } else if (movesLeft <= 0) {
      setBattleResult({ win: false, stars: 0, reward: 0 });
    }
  }, [progAnimal, progObs, progMouse, movesLeft, isBusy, screen, ultAnimActive]);

  const handleUseTool = (tool) => {
    if (isBusy || items[tool] <= 0) return;
    playSfx('click');
    if (tool === 'plus5') {
      const nextIt = { ...items, plus5: items.plus5 - 1 };
      setItems(nextIt);
      setMovesLeft(m => m + 5);
      persistSave({ items: nextIt });
      return;
    }
    setActiveTool(activeTool === tool ? null : tool);
  };

  const handleTilePress = async (r, c) => {
    if (isBusy || battleResult || ultAnimActive) return;
    if (activeTool === 'hammer') {
      setIsBusy(true);
      setActiveTool(null);
      playSfx('bomb');
      triggerScreenShake();
      const nextIt = { ...items, hammer: items.hammer - 1 };
      setItems(nextIt);
      persistSave({ items: nextIt });

      const g = board.map(row => row.map(x => ({ ...x })));
      if (g[r][c].obs > 0) {
        g[r][c].obs = 0;
        setProgObs(p => p + 1);
      } else if (!g[r][c].isMouse) {
        if (g[r][c].type === currentLevelObj.targetAnimal) setProgAnimal(p => p + 1);
        g[r][c].type = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
      }
      setBoard(g);
      await resolveBoardCascade(g, 1);
      setIsBusy(false);
      return;
    }

    if (!selectedTile) {
      playSfx('click');
      setSelectedTile({ r, c });
    } else {
      const dr = Math.abs(selectedTile.r - r);
      const dc = Math.abs(selectedTile.c - c);
      if (dr + dc === 1) {
        await attemptSwap(selectedTile.r, selectedTile.c, r, c);
      } else {
        playSfx('click');
        setSelectedTile({ r, c });
      }
    }
  };

  const vipInfo = getVipInfo(vipPoints);
  const currentPetObj = PETS.find(p => p.id === equippedPet) || PETS.at(0);
  const currentPetImg = ASSETS[equippedSkins[currentPetObj.id] || currentPetObj.skins.at(0).id];

  if (screen === 'loading') {
    const barW = loadProgress.interpolate({ inputRange: Array.of(0, 1), outputRange: Array.of('5%', '100%') });
    const meteorX = meteorAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: Array.of(-100, W + 100) });
    const meteorY = meteorAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: Array.of(60, 380) });
    return (
      <ImageBackground source={ASSETS.loading_bg} style={styles.fullScreen} resizeMode="cover">
        <StatusBar barStyle="light-content" />
        <Animated.View style={[styles.meteor, { transform: [{ translateX: meteorX }, { translateY: meteorY }, { rotate: '25deg' }] }]} />
        <View style={styles.loadingOverlay}>
          <Text style={styles.gameMainTitle}>科幻神獸消消樂</Text>
          <Text style={styles.gameSubTitle}>STAR BEASTS · COSMIC PUZZLE</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: barW }]} />
          </View>
          <Text style={styles.loadingHint}>正在啟動星際量子引擎與神獸圖鑑...</Text>
        </View>
      </ImageBackground>
    );
  }

  if (screen === 'auth') {
    return (
      <ImageBackground source={ASSETS.loading_bg} style={styles.fullScreen} resizeMode="cover">
        <SafeAreaView style={styles.authContainer}>
          <View style={styles.authCard}>
            <Text style={styles.authTitle}>星際獵人雲端通行證</Text>
            <Text style={styles.authDesc}>綁定電話號碼或 Email，換機登入無縫恢復進度</Text>

            <View style={styles.rowGap}>
              <TouchableOpacity style={[styles.segBtn, authMode === 'login' && styles.segBtnActive]} onPress={() => setAuthMode('login')}>
                <Text style={styles.segText}>登入恢復進度</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.segBtn, authMode === 'register' && styles.segBtnActive]} onPress={() => setAuthMode('register')}>
                <Text style={styles.segText}>註冊新帳號</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.rowGap}>
              <TouchableOpacity style={[styles.miniPill, contactType === 'phone' && styles.miniPillActive]} onPress={() => setContactType('phone')}>
                <Text style={styles.miniPillText}>📱 電話號碼</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.miniPill, contactType === 'email' && styles.miniPillActive]} onPress={() => setContactType('email')}>
                <Text style={styles.miniPillText}>✉️ Email 信箱</Text>
              </TouchableOpacity>
            </View>

            {authMode === 'register' && (
              <TextInput
                style={styles.inputBox}
                placeholder="輸入您的星際暱稱（選填）"
                placeholderTextColor="#8892B0"
                value={nicknameInput}
                onChangeText={setNicknameInput}
              />
            )}
            <TextInput
              style={styles.inputBox}
              placeholder={contactType === 'phone' ? '請輸入手機號碼（例如 91234567）' : '請輸入 Email 地址'}
              placeholderTextColor="#8892B0"
              keyboardType={contactType === 'phone' ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
              value={contactInput}
              onChangeText={setContactInput}
            />
            <TextInput
              style={styles.inputBox}
              placeholder="設定或輸入密碼（至少 4 位數）"
              placeholderTextColor="#8892B0"
              secureTextEntry
              value={passwordInput}
              onChangeText={setPasswordInput}
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={() => handleAuthSubmit(false)}>
              <Text style={styles.primaryBtnText}>{authMode === 'login' ? '登入並同步雲端存檔' : '立即註冊並開始冒險'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.guestBtn} onPress={() => handleAuthSubmit(true)}>
              <Text style={styles.guestBtnText}>遊客快速體驗（本機自動存檔）</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  if (screen === 'starter') {
    const starters = Array.of(PETS.at(0), PETS.at(1), PETS.at(2));
    return (
      <ImageBackground source={ASSETS.loading_bg} style={styles.fullScreen} resizeMode="cover">
        <SafeAreaView style={styles.starterContainer}>
          <Text style={styles.starterHeader}>選擇您的首位守護神獸</Text>
          <Text style={styles.starterSub}>免費領取！其餘 12 隻神獸可於大廳解鎖或抽卡獲得</Text>
          <ScrollView contentContainerStyle={styles.starterList}>
            {starters.map((p) => (
              <View key={p.id} style={[styles.starterCard, { borderColor: p.color }]}>
                <Animated.Image source={ASSETS[p.skins.at(0).id]} style={[styles.starterImg, { transform: [{ scale: pulseAnim }] }]} />
                <View style={styles.starterInfo}>
                  <Text style={[styles.starterName, { color: p.color }]}>{p.name}</Text>
                  <Text style={styles.starterSkill}>主動技：【{p.skillName}】</Text>
                  <Text style={styles.starterDesc}>{p.skillDesc}</Text>
                  <TouchableOpacity style={[styles.pickBtn, { backgroundColor: p.color }]} onPress={() => handlePickStarter(p.id)}>
                    <Text style={styles.pickBtnText}>締結契約出戰</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </ImageBackground>
    );
  }
if (screen === 'battle') {
    const manaPct = `${Math.min(100, mana)}%`;
    return (
      <SafeAreaView style={styles.battleSafe}>
        <Animated.View style={[styles.battleContainer, { transform: [{ translateX: shakeAnim }] }]}>
          <View style={styles.battleTopBar}>
            <TouchableOpacity style={styles.exitBtn} onPress={() => { playSfx('click'); setScreen('lobby'); }}>
              <Text style={styles.exitBtnText}>✕ 撤退</Text>
            </TouchableOpacity>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>
                {currentLevelObj.isBoss ? `👑 魔王第 ${currentLevelObj.level} 關` : `第 ${currentLevelObj.level} 關`}
              </Text>
              <Text style={styles.scoreText}>分數 {score} {combo > 1 ? `🔥${combo}連擊` : ''}</Text>
            </View>
            <View style={styles.movesBox}>
              <Text style={styles.movesLabel}>剩餘步數</Text>
              <Text style={[styles.movesNum, movesLeft <= 5 && { color: '#FF4757' }]}>{movesLeft}</Text>
            </View>
          </View>

          <View style={styles.goalsRow}>
            <View style={styles.goalItem}>
              <Image source={ASSETS[`${currentLevelObj.targetAnimal}_base`]} style={styles.goalIcon} />
              <Text style={styles.goalText}>{Math.min(progAnimal, currentLevelObj.animalGoal)}/{currentLevelObj.animalGoal}</Text>
            </View>
            {currentLevelObj.obsGoal > 0 && (
              <View style={styles.goalItem}>
                <Text style={styles.goalEmoji}>🧱</Text>
                <Text style={styles.goalText}>{Math.min(progObs, currentLevelObj.obsGoal)}/{currentLevelObj.obsGoal}</Text>
              </View>
            )}
            {currentLevelObj.mouseGoal > 0 && (
              <View style={styles.goalItem}>
                <Text style={styles.goalEmoji}>🐭</Text>
                <Text style={styles.goalText}>{Math.min(progMouse, currentLevelObj.mouseGoal)}/{currentLevelObj.mouseGoal}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.muteMiniBtn} onPress={() => setMuted(!muted)}>
              <Text style={{ fontSize: 16 }}>{muted ? '🔇' : '🔊'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.ultBarCard, mana >= 100 && styles.ultBarReady]}
            activeOpacity={0.85}
            onPress={triggerPetUltimate}
          >
            <Image source={currentPetImg} style={styles.ultAvatar} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <View style={styles.ultHeaderRow}>
                <Text style={styles.ultPetTitle}>{currentPetObj.name} · {currentPetObj.skillName}</Text>
                <Text style={styles.ultPctText}>{mana >= 100 ? '⚡ 點擊發動絕招！' : `能量 ${mana}%`}</Text>
              </View>
              <View style={styles.manaTrack}>
                <View style={[styles.manaFill, { width: manaPct, backgroundColor: mana >= 100 ? '#FFD700' : currentPetObj.color }]} />
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.boardBox}>
            {board.map((row, r) => (
              <View key={r} style={styles.boardRow}>
                {row.map((cell, c) => {
                  const isSel = selectedTile && selectedTile.r === r && selectedTile.c === c;
                  return (
                    <TouchableOpacity
                      key={cell.id}
                      activeOpacity={0.8}
                      onPress={() => handleTilePress(r, c)}
                      style={[
                        styles.tileCell,
                        isSel && styles.tileSelected,
                        cell.obs === 1 && styles.obsWood,
                        cell.obs === 2 && styles.obsStone,
                        cell.obs === 3 && styles.obsIron,
                      ]}
                    >
                      {cell.isMouse ? (
                        <Text style={{ fontSize: 26 }}>🐭</Text>
                      ) : cell.type ? (
                        <Image source={ASSETS[`${cell.type}_base`]} style={styles.tileImg} />
                      ) : null}
                      {cell.special === 'row' && <View style={styles.spBadge}><Text style={styles.spText}>↔️</Text></View>}
                      {cell.special === 'col' && <View style={styles.spBadge}><Text style={styles.spText}>↕️</Text></View>}
                      {cell.special === 'bomb' && <View style={styles.spBadge}><Text style={styles.spText}>💥</Text></View>}
                      {cell.special === 'blackhole' && <View style={styles.spBadge}><Text style={styles.spText}>🌀</Text></View>}
                      {cell.obs > 0 && (
                        <View style={styles.obsOverlay}>
                          <Text style={styles.obsLabel}>{cell.obs === 3 ? '⛓️' : cell.obs === 2 ? '🪨' : '📦'}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>

          <View style={styles.toolsRow}>
            <TouchableOpacity style={[styles.toolBtn, activeTool === 'hammer' && styles.toolActive]} onPress={() => handleUseTool('hammer')}>
              <Text style={styles.toolIcon}>🔨</Text>
              <Text style={styles.toolName}>雷射鎚 ({items.hammer})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.toolBtn, activeTool === 'swapper' && styles.toolActive]} onPress={() => handleUseTool('swapper')}>
              <Text style={styles.toolIcon}>🔄</Text>
              <Text style={styles.toolName}>換位器 ({items.swapper})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolBtn} onPress={() => handleUseTool('plus5')}>
              <Text style={styles.toolIcon}>➕5</Text>
              <Text style={styles.toolName}>加步數 ({items.plus5})</Text>
            </TouchableOpacity>
          </View>

          {ultAnimActive && ultPetData && (
            <View style={styles.ultCutinBackdrop}>
              <Animated.View style={[styles.ultCutinBanner, { borderColor: ultPetData.color, transform: [{ translateX: ultSlideAnim }] }]}>
                <Animated.Image source={ASSETS[ultPetData.activeSkinId]} style={[styles.ultCutinImg, { transform: [{ scale: ultScaleAnim }] }]} />
                <View style={styles.ultCutinTextBox}>
                  <Text style={styles.ultCutinTag}>ULTIMATE SKILL · 奧義解放</Text>
                  <Text style={[styles.ultCutinName, { color: ultPetData.color }]}>{ultPetData.skillName}</Text>
                  <Text style={styles.ultCutinDesc}>{ultPetData.skillDesc}</Text>
                </View>
              </Animated.View>
            </View>
          )}

          <Modal visible={!!battleResult} transparent animationType="fade">
            <View style={styles.modalBackdrop}>
              <View style={styles.resultCard}>
                <Text style={styles.resultTitle}>{battleResult?.win ? '🎉 星際關卡勝利！' : '💫 步數耗盡'}</Text>
                {battleResult?.win && (
                  <>
                    <Text style={styles.starRow}>{'⭐'.repeat(battleResult.stars)}</Text>
                    <Text style={styles.rewardText}>獲得星際金幣：+{battleResult.reward} 🪙</Text>
                    <Text style={styles.vipBonusNote}>({vipInfo.name} 加成已生效)</Text>
                  </>
                )}
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    const nextLv = LEVELS.find(l => l.level === currentLevelObj.level + 1);
                    if (battleResult?.win && nextLv) startLevel(nextLv);
                    else startLevel(currentLevelObj);
                  }}
                >
                  <Text style={styles.primaryBtnText}>{battleResult?.win ? '挑戰下一關' : '重新挑戰'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.guestBtn} onPress={() => { setBattleResult(null); setScreen('lobby'); }}>
                  <Text style={styles.guestBtnText}>返回星際地圖大廳</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <ImageBackground source={ASSETS.map_bg} style={styles.fullScreen} resizeMode="cover">
      <SafeAreaView style={styles.lobbySafe}>
        <View style={styles.topHud}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hudNick}>{account?.nickname || '星際獵人'} · <Text style={{ color: vipInfo.color }}>{vipInfo.name}</Text></Text>
            <Text style={styles.hudCoins}>🪙 {coins.toLocaleString()} 星際金幣</Text>
          </View>
          <TouchableOpacity style={styles.dailyBtn} onPress={handleDailyCheckIn}>
            <Text style={styles.dailyBtnText}>📅 每日領幣</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.muteBtn} onPress={() => setMuted(!muted)}>
            <Text style={{ fontSize: 18 }}>{muted ? '🔇' : '🔊'}</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'map' && (
          <ScrollView contentContainerStyle={styles.mapScroll}>
            <Text style={styles.sectionBanner}>🌌 50 關星際征途（已解鎖至第 {unlockedLevel} 關）</Text>
            <View style={styles.mapGrid}>
              {LEVELS.map((lv) => {
                const isUnlocked = lv.level <= unlockedLevel;
                const stars = levelStars[lv.level] || 0;
                return (
                  <TouchableOpacity
                    key={lv.level}
                    disabled={!isUnlocked}
                    onPress={() => startLevel(lv)}
                    style={[
                      styles.nodeBtn,
                      isUnlocked ? styles.nodeUnlocked : styles.nodeLocked,
                      lv.isBoss && styles.nodeBoss,
                    ]}
                  >
                      <View style={styles.mapGrid}>
              {LEVELS.map((lv) => {
                const isUnlocked = lv.level <= unlockedLevel;
                const stars = levelStars[lv.level] || 0;
                return (
                  <TouchableOpacity
                    key={lv.level}
                    disabled={!isUnlocked}
                    onPress={() => startLevel(lv)}
                    style={[
                      styles.nodeBtn,
                      isUnlocked ? styles.nodeUnlocked : styles.nodeLocked,
                      lv.isBoss && styles.nodeBoss,
                    ]}
                  >
                    <Text style={styles.nodeNum}>{lv.isBoss ? `👑${lv.level}` : lv.level}</Text>
                    <Text style={styles.nodeStars}>{isUnlocked ? (stars > 0 ? '⭐'.repeat(stars) : '出戰') : '🔒'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}

        {activeTab === 'pets' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <Text style={styles.sectionBanner}>🐉 13 隻神獸圖鑑與 37 款皮膚（點選切換造型）</Text>
            {PETS.map((pet) => {
              const isOwned = ownedPets.includes(pet.id);
              const eqSkin = equippedSkins[pet.id] || pet.skins.at(0).id;
              const rLabel = pet.rarity === 'mythic' ? '神話' : pet.rarity === 'rare' ? '稀有' : '普通';
              return (
                <View key={pet.id} style={[styles.petCard, { borderColor: pet.color }]}>
                  <Image source={ASSETS[eqSkin]} style={styles.petCardImg} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.petCardName, { color: pet.color }]}>[{rLabel}] {pet.name}</Text>
                      {equippedPet === pet.id && <Text style={styles.equippedTag}>出戰中</Text>}
                    </View>
                    <Text style={styles.petSkillText}>主動技：{pet.skillName}（{pet.skillDesc}）</Text>
                    {!isOwned ? (
                      <TouchableOpacity style={[styles.unlockPetBtn, { backgroundColor: pet.color }]} onPress={() => handleBuyPet(pet)}>
                        <Text style={styles.unlockPetText}>解鎖神獸（{pet.price} 🪙）</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.skinsRow}>
                        {pet.skins.map((sk) => {
                          const hasSk = ownedSkins.includes(sk.id);
                          const isEq = eqSkin === sk.id;
                          return (
                            <TouchableOpacity
                              key={sk.id}
                              style={[styles.skinChip, isEq && styles.skinChipEq]}
                              onPress={() => handleBuyOrEquipSkin(pet, sk)}
                            >
                              <Text style={styles.skinChipText}>
                                {isEq ? `✓ ${sk.name}` : hasSk ? sk.name : `${sk.name} (${sk.price}🪙)`}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}

        {activeTab === 'gacha' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <View style={styles.gachaHero}>
              <Animated.Image source={ASSETS.qilin_god} style={[styles.gachaHeroImg, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.gachaTitle}>✨ 神魔星際召喚祭壇 ✨</Text>
              <Text style={styles.gachaSub}>有機會直接獲得【神話·星際麒麟 / 魔神雷狼】及全套稀有皮膚！</Text>
              <Text style={styles.pityText}>距離神話保底還差：{20 - gachaPity} 抽</Text>
              <View style={styles.rowGap}>
                <TouchableOpacity style={styles.gachaBtn1} onPress={() => handleGachaPull(1)}>
                  <Text style={styles.gachaBtnText}>單抽召喚 (300 🪙)</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.gachaBtn10} onPress={() => handleGachaPull(10)}>
                  <Text style={styles.gachaBtnText}>十連必中稀有 (2700 🪙)</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}

        {activeTab === 'shop' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <View style={styles.vipBox}>
              <Text style={[styles.vipTitle, { color: vipInfo.color }]}>👑 {vipInfo.name}（累計 {vipPoints} 點）</Text>
              <Text style={styles.vipPerk}>{vipInfo.perk}</Text>
            </View>
            <Text style={styles.sectionBanner}>💎 星際金幣儲值中心（6 檔港幣超值禮包）</Text>
            <View style={styles.shopGrid}>
              {TOPUP_PACKAGES.map((pkg) => (
                <TouchableOpacity key={pkg.id} style={styles.shopCard} onPress={() => handleTopUp(pkg)}>
                  <Text style={styles.shopLabel}>{pkg.label}</Text>
                  <Text style={styles.shopCoins}>🪙 {pkg.coins.toLocaleString()}</Text>
                  <Text style={styles.shopVip}>+{pkg.vipPts} VIP點</Text>
                  <View style={styles.hkBtn}>
                    <Text style={styles.hkBtnText}>HK$ {pkg.hk}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {activeTab === 'rank' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <View style={styles.rowGap}>
              <TouchableOpacity style={[styles.segBtn, rankTab === 'stars' && styles.segBtnActive]} onPress={() => setRankTab('stars')}>
                <Text style={styles.segText}>⭐ 通關星數榜</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.segBtn, rankTab === 'power' && styles.segBtnActive]} onPress={() => setRankTab('power')}>
                <Text style={styles.segText}>🐉 神獸戰力榜</Text>
              </TouchableOpacity>
            </View>
            {Array.of(
              { name: '星際霸主·龍傲天', vip: 'VIP 鑽石至尊', pet: 'qilin_god', val: rankTab === 'stars' ? '150 ⭐' : '戰力 98,500' },
              { name: '九龍雷神HK', vip: 'VIP 鑽石至尊', pet: 'wolf_mecha', val: rankTab === 'stars' ? '142 ⭐' : '戰力 89,200' },
              { name: '幻影貓女俠', vip: 'VIP 白銀領主', pet: 'fox_spirit', val: rankTab === 'stars' ? '128 ⭐' : '戰力 74,600' },
              {
                name: `${account?.nickname || '我'} (本機玩家)`,
                vip: vipInfo.name,
                pet: equippedSkins[equippedPet] || 'bear_base',
                val: rankTab === 'stars' ? `${Object.values(levelStars).reduce((a, b) => a + b, 0)} ⭐` : `戰力 ${ownedPets.length * 4200 + ownedSkins.length * 1500}`
              }
            ).map((row, i) => (
              <View key={i} style={styles.rankRow}>
                <Text style={styles.rankNum}>#{i + 1}</Text>
                <Image source={ASSETS[row.pet]} style={styles.rankAvatar} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.rankName}>{row.name}</Text>
                  <Text style={styles.rankVip}>{row.vip}</Text>
                </View>
                <Text style={styles.rankVal}>{row.val}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        <Modal visible={!!gachaResultModal} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>✨ 神魔召喚結果 ✨</Text>
              <ScrollView style={{ maxHeight: 280, width: '100%' }}>
                {gachaResultModal?.map((item, idx) => (
                  <View key={idx} style={styles.gachaItemRow}>
                    <Image source={ASSETS[item.img]} style={styles.gachaItemImg} />
                    <Text style={styles.gachaItemText}>{item.title}</Text>
                  </View>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.primaryBtn} onPress={() => setGachaResultModal(null)}>
                <Text style={styles.primaryBtnText}>全部收入圖鑑</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <View style={styles.bottomNav}>
          {Array.of(
            { key: 'map', icon: '🗺️', label: '闖關' },
            { key: 'pets', icon: '🐉', label: '神獸' },
            { key: 'gacha', icon: '🔮', label: '抽卡' },
            { key: 'shop', icon: '💎', label: 'VIP儲值' },
            { key: 'rank', icon: '🏆', label: '排行' }
          ).map((tab) => (
            <TouchableOpacity key={tab.key} style={styles.navItem} onPress={() => { playSfx('click'); setActiveTab(tab.key); }}>
              <Text style={styles.navIcon}>{tab.icon}</Text>
              <Text style={[styles.navLabel, activeTab === tab.key && styles.navLabelActive]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fullScreen: { flex: 1, width: '100%', height: '100%' },
  meteor: { position: 'absolute', width: 120, height: 3, backgroundColor: '#00F5D4', borderRadius: 2, opacity: 0.85 },
  loadingOverlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70, backgroundColor: 'rgba(5,10,30,0.45)' },
  gameMainTitle: { fontSize: 34, fontWeight: '900', color: '#FFFFFF', textShadowColor: '#00F5D4', textShadowRadius: 14 },
  gameSubTitle: { fontSize: 13, color: '#00F5D4', letterSpacing: 3, marginTop: 6, marginBottom: 24 },
  progressTrack: { width: '78%', height: 14, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#00F5D4' },
  progressFill: { height: '100%', backgroundColor: '#00F5D4' },
  loadingHint: { color: '#E0E6ED', fontSize: 12, marginTop: 10 },
  authContainer: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(5,10,30,0.68)' },
  authCard: { backgroundColor: '#111936', borderRadius: 20, padding: 22, borderWidth: 1.5, borderColor: '#00F5D4' },
  authTitle: { fontSize: 22, fontWeight: '800', color: '#FFF', textAlign: 'center' },
  authDesc: { fontSize: 12, color: '#A0AEC0', textAlign: 'center', marginTop: 4, marginBottom: 16 },
  rowGap: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#1C274C', alignItems: 'center' },
  segBtnActive: { backgroundColor: '#00B4D8' },
  segText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  miniPill: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
  miniPillActive: { borderColor: '#00F5D4', backgroundColor: 'rgba(0,245,212,0.15)' },
  miniPillText: { color: '#E2E8F0', fontSize: 12, fontWeight: '600' },
  inputBox: { backgroundColor: '#0A0F24', color: '#FFF', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 10, borderWidth: 1, borderColor: '#2D3748' },
  primaryBtn: { backgroundColor: '#00F5D4', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 6, width: '100%' },
  primaryBtnText: { color: '#050A1E', fontWeight: '900', fontSize: 15 },
  guestBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  guestBtnText: { color: '#94A3B8', fontSize: 13, textDecorationLine: 'underline' },
  starterContainer: { flex: 1, backgroundColor: 'rgba(5,10,30,0.78)', paddingTop: 20 },
  starterHeader: { fontSize: 24, fontWeight: '900', color: '#FFD700', textAlign: 'center' },
  starterSub: { fontSize: 12, color: '#CBD5E1', textAlign: 'center', marginTop: 4, marginBottom: 14 },
  starterList: { paddingHorizontal: 16, paddingBottom: 30 },
  starterCard: { flexDirection: 'row', backgroundColor: '#111936', borderRadius: 16, padding: 12, marginBottom: 14, borderWidth: 2, alignItems: 'center' },
  starterImg: { width: 96, height: 96, borderRadius: 14 },
  starterInfo: { flex: 1, marginLeft: 12 },
  starterName: { fontSize: 19, fontWeight: '900' },
  starterSkill: { fontSize: 13, color: '#FFF', fontWeight: '700', marginTop: 2 },
  starterDesc: { fontSize: 11, color: '#94A3B8', marginTop: 2, marginBottom: 8 },
  pickBtn: { paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  pickBtnText: { color: '#050A1E', fontWeight: '900', fontSize: 13 },
  lobbySafe: { flex: 1, backgroundColor: 'rgba(6,11,32,0.55)' },
  topHud: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,20,48,0.92)', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderColor: '#00F5D4' },
  hudNick: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  hudCoins: { color: '#FFD700', fontSize: 16, fontWeight: '900', marginTop: 2 },
  dailyBtn: { backgroundColor: '#FF007F', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, marginRight: 8 },
  dailyBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  muteBtn: { backgroundColor: '#1E293B', padding: 8, borderRadius: 10 },
  sectionBanner: { color: '#00F5D4', fontSize: 15, fontWeight: '800', textAlign: 'center', marginVertical: 10, backgroundColor: 'rgba(10,15,36,0.75)', paddingVertical: 6, borderRadius: 8 },
  mapScroll: { padding: 14, paddingBottom: 90 },
  mapGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  nodeBtn: { width: '18%', aspectRatio: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 1.5 },
  nodeUnlocked: { backgroundColor: 'rgba(0,180,216,0.85)', borderColor: '#00F5D4' },
  nodeLocked: { backgroundColor: 'rgba(30,41,59,0.75)', borderColor: '#475569' },
  nodeBoss: { backgroundColor: 'rgba(220,38,38,0.9)', borderColor: '#FFD700', borderWidth: 2 },
  nodeNum: { color: '#FFF', fontWeight: '900', fontSize: 14 },
  nodeStars: { color: '#FFD700', fontSize: 9, marginTop: 2 },
  tabScroll: { padding: 14, paddingBottom: 90 },
  petCard: { flexDirection: 'row', backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1.5 },
  petCardImg: { width: 84, height: 84, borderRadius: 12 },
  petCardName: { fontSize: 16, fontWeight: '900' },
  equippedTag: { backgroundColor: '#00F5D4', color: '#050A1E', fontSize: 11, fontWeight: '900', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  petSkillText: { color: '#CBD5E1', fontSize: 11, marginVertical: 5 },
  unlockPetBtn: { paddingVertical: 8, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  unlockPetText: { color: '#050A1E', fontWeight: '900', fontSize: 13 },
  skinsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  skinChip: { backgroundColor: '#1E293B', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#475569' },
  skinChipEq: { borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.2)' },
  skinChipText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  gachaHero: { backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 2, borderColor: '#FF007F' },
  gachaHeroImg: { width: 170, height: 170, borderRadius: 24, borderWidth: 2, borderColor: '#FFD700' },
  gachaTitle: { fontSize: 22, fontWeight: '900', color: '#FFD700', marginTop: 14 },
  gachaSub: { fontSize: 12, color: '#E2E8F0', textAlign: 'center', marginTop: 6 },
  pityText: { fontSize: 13, color: '#00F5D4', fontWeight: '800', marginVertical: 12 },
  gachaBtn1: { flex: 1, backgroundColor: '#3B82F6', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  gachaBtn10: { flex: 1, backgroundColor: '#FF007F', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  gachaBtnText: { color: '#FFF', fontWeight: '900', fontSize: 13 },
  vipBox: { backgroundColor: 'rgba(15,23,42,0.95)', borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: '#FFD700', marginBottom: 10 },
  vipTitle: { fontSize: 17, fontWeight: '900' },
  vipPerk: { color: '#E2E8F0', fontSize: 12, marginTop: 4 },
  shopGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  shopCard: { width: '48%', backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 16, padding: 14, alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: '#00F5D4' },
  shopLabel: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  shopCoins: { color: '#FFD700', fontSize: 18, fontWeight: '900', marginVertical: 6 },
  shopVip: { color: '#00F5D4', fontSize: 11, marginBottom: 8 },
  hkBtn: { backgroundColor: '#10B981', paddingHorizontal: 18, paddingVertical: 7, borderRadius: 10 },
  hkBtnText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
  rankRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.92)', padding: 12, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  rankNum: { color: '#FFD700', fontSize: 18, fontWeight: '900', width: 36 },
  rankAvatar: { width: 48, height: 48, borderRadius: 12 },
  rankName: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  rankVip: { color: '#00F5D4', fontSize: 11 },
  rankVal: { color: '#FFD700', fontSize: 14, fontWeight: '900' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: '#0B1128', borderTopWidth: 1.5, borderColor: '#00F5D4', paddingVertical: 8 },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { fontSize: 20 },
  navLabel: { color: '#94A3B8', fontSize: 11, marginTop: 2, fontWeight: '700' },
  navLabelActive: { color: '#00F5D4', fontWeight: '900' },
  battleSafe: { flex: 1, backgroundColor: '#070B1E' },
  battleContainer: { flex: 1, paddingHorizontal: 14, justifyContent: 'space-between', paddingVertical: 8 },
  battleTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exitBtn: { backgroundColor: '#1E293B', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8 },
  exitBtnText: { color: '#F87171', fontWeight: '800', fontSize: 12 },
  levelBadge: { alignItems: 'center' },
  levelBadgeText: { color: '#FFD700', fontSize: 16, fontWeight: '900' },
  scoreText: { color: '#00F5D4', fontSize: 12, fontWeight: '700' },
  movesBox: { backgroundColor: '#111936', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#00F5D4' },
  movesLabel: { color: '#94A3B8', fontSize: 10 },
  movesNum: { color: '#FFF', fontSize: 20, fontWeight: '900' },
  goalsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: '#111936', paddingVertical: 6, borderRadius: 12 },
  goalItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalIcon: { width: 26, height: 26, borderRadius: 6 },
  goalEmoji: { fontSize: 20 },
  goalText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
  muteMiniBtn: { position: 'absolute', right: 10 },
  ultBarCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111936', padding: 8, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155' },
  ultBarReady: { borderColor: '#FFD700', backgroundColor: '#2A1F0D' },
  ultAvatar: { width: 46, height: 46, borderRadius: 12 },
  ultHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  ultPetTitle: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  ultPctText: { color: '#FFD700', fontWeight: '900', fontSize: 12 },
  manaTrack: { height: 10, backgroundColor: '#090D1E', borderRadius: 6, overflow: 'hidden' },
  manaFill: { height: '100%' },
  boardBox: { alignSelf: 'center', backgroundColor: '#0F172A', padding: 4, borderRadius: 14, borderWidth: 2, borderColor: '#00F5D4' },
  boardRow: { flexDirection: 'row' },
  tileCell: { width: TILE_SIZE, height: TILE_SIZE, margin: 1.5, borderRadius: 8, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  tileSelected: { borderWidth: 2.5, borderColor: '#FFD700', transform: [{ scale: 1.06 }] },
  tileImg: { width: '92%', height: '92%', borderRadius: 6 },
  obsWood: { borderWidth: 2, borderColor: '#D97706' },
  obsStone: { borderWidth: 2, borderColor: '#94A3B8' },
  obsIron: { borderWidth: 2.5, borderColor: '#38BDF8' },
  obsOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', alignItems: 'center' },
  obsLabel: { fontSize: 20 },
  spBadge: { position: 'absolute', bottom: 1, right: 1, backgroundColor: 'rgba(0,0,0,0.75)', borderRadius: 6, paddingHorizontal: 2 },
  spText: { fontSize: 11 },
  toolsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  toolBtn: { flex: 1, backgroundColor: '#111936', paddingVertical: 8, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  toolActive: { borderColor: '#FFD700', backgroundColor: '#2D240E' },
  toolIcon: { fontSize: 18 },
  toolName: { color: '#E2E8F0', fontSize: 11, fontWeight: '700', marginTop: 2 },
  ultCutinBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', zIndex: 99 },
  ultCutinBanner: { height: H * 0.34, backgroundColor: '#0B1128', borderTopWidth: 3, borderBottomWidth: 3, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  ultCutinImg: { width: H * 0.28, height: H * 0.28, borderRadius: 20 },
  ultCutinTextBox: { flex: 1, marginLeft: 14 },
  ultCutinTag: { color: '#00F5D4', fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  ultCutinName: { fontSize: 26, fontWeight: '900', marginVertical: 6 },
  ultCutinDesc: { color: '#FFF', fontSize: 13, lineHeight: 18 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 22 },
  resultCard: { backgroundColor: '#111936', borderRadius: 20, padding: 22, alignItems: 'center', borderWidth: 2, borderColor: '#00F5D4' },
  resultTitle: { fontSize: 24, fontWeight: '900', color: '#FFF', marginBottom: 10 },
  starRow: { fontSize: 32, marginVertical: 8 },
  rewardText: { fontSize: 18, fontWeight: '900', color: '#FFD700' },
  vipBonusNote: { fontSize: 12, color: '#00F5D4', marginBottom: 14 },
  gachaItemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', padding: 8, borderRadius: 10, marginBottom: 8 },
  gachaItemImg: { width: 44, height: 44, borderRadius: 8, marginRight: 10 },
  gachaItemText: { color: '#FFF', fontWeight: '800', fontSize: 13, flex: 1 },
});
