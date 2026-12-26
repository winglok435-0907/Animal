import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, Image, ImageBackground,
  Dimensions, ScrollView, Modal, TextInput, Animated, Easing,
  Vibration, SafeAreaView, StatusBar, Alert, PanResponder
} from 'react-native';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: W, height: H } = Dimensions.get('window');
const GRID_SIZE = 7;
const TILE_SIZE = Math.floor((W - 36) / GRID_SIZE);
const AnimatedTileCell = ({ cell, isSel, hitColor, onPress, onSwipe }) => {
  const dropAnim = useRef(new Animated.Value(-TILE_SIZE * 3.8)).current;
  const shatterAnim = useRef(new Animated.Value(0)).current;
  const touchStart = useRef(null);

  useEffect(() => {
    dropAnim.setValue(-TILE_SIZE * 3.8);
    shatterAnim.setValue(0);
    Animated.timing(dropAnim, {
      toValue: 0,
      duration: 380,
      easing: Easing.out(Easing.bounce),
      useNativeDriver: true,
    }).start();
  }, [cell.id]);

  useEffect(() => {
    if (hitColor) {
      Animated.timing(shatterAnim, {
        toValue: 1,
        duration: 550,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [hitColor]);

  const shatterY = shatterAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: [0, 48] });
  const shatterRotate = shatterAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: ['0deg', '28deg'] });
  const shatterScale = shatterAnim.interpolate({ inputRange: Array.of(0, 0.3, 1), outputRange: [1, 1.15, 0.25] });
  const shatterOpacity = shatterAnim.interpolate({ inputRange: Array.of(0, 0.7, 1), outputRange: [1, 0.85, 0.1] });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      onPressIn={(e) => { touchStart.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; }}
      onPressOut={(e) => {
        if (!touchStart.current || !onSwipe) return;
        const dx = e.nativeEvent.pageX - touchStart.current.x;
        const dy = e.nativeEvent.pageY - touchStart.current.y;
        touchStart.current = null;
        if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) onSwipe(0, dx > 0 ? 1 : -1);
        else onSwipe(dy > 0 ? 1 : -1, 0);
      }}
      style={[
        styles.tileCell,
        isSel && styles.tileSelected,
        cell.obs === 1 && styles.obsWood,
        cell.obs === 2 && styles.obsStone,
        cell.obs === 3 && styles.obsIron,
        hitColor && { borderWidth: 2, borderColor: '#FFD700', backgroundColor: 'rgba(255,71,87,0.25)' },
      ]}
    >
      <Animated.View
        style={{
          width: '100%',
          height: '100%',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: hitColor ? shatterOpacity : 1,
          transform: [
            { translateY: hitColor ? shatterY : dropAnim },
            { rotate: hitColor ? shatterRotate : '0deg' },
            { scale: hitColor ? shatterScale : 1 },
          ],
        }}
      >
 {cell.isMouse ? (
          <Text style={{ fontSize: 28 }}>🐭</Text>
        ) : cell.special === 'blackhole' ? (
          <View style={{ width: '92%', height: '92%', borderRadius: 22, backgroundColor: '#1E1B4B', borderWidth: 2.5, borderColor: '#E879F9', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 30 }}>🌀</Text>
          </View>
        ) : cell.special === 'bomb' ? (
          <View style={{ width: '92%', height: '92%', borderRadius: 16, backgroundColor: '#450A0A', borderWidth: 2.5, borderColor: '#FF4757', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 30 }}>💣</Text>
          </View>
        ) : cell.special === 'row' ? (
          <View style={{ width: '92%', height: '92%', borderRadius: 14, backgroundColor: '#083344', borderWidth: 2.5, borderColor: '#00F5D4', justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ position: 'absolute', width: '96%', height: 6, backgroundColor: '#00F5D4', borderRadius: 3 }} />
            <Text style={{ fontSize: 24 }}>↔️</Text>
          </View>
        ) : cell.special === 'col' ? (
          <View style={{ width: '92%', height: '92%', borderRadius: 14, backgroundColor: '#2E1065', borderWidth: 2.5, borderColor: '#FFD700', justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ position: 'absolute', width: 6, height: '96%', backgroundColor: '#FFD700', borderRadius: 3 }} />
            <Text style={{ fontSize: 24 }}>↕️</Text>
          </View>
        ) : cell.type ? (
          <Image source={ASSETS[`${cell.type}_base`]} style={styles.tileImg} />
        ) : null}
        {hitColor && (
          <View style={styles.hitBurstOverlay}>
            <View style={{ position: 'absolute', width: '120%', height: 2.5, backgroundColor: '#FFD700', transform: [{ rotate: '45deg' }] }} />
            <View style={{ position: 'absolute', width: '120%', height: 2.5, backgroundColor: '#FF4757', transform: [{ rotate: '-45deg' }] }} />
            <Text style={{ fontSize: 20 }}>💥</Text>
          </View>
        )}
        {cell.obs > 0 && (
          <View style={styles.obsOverlay}>
            <Text style={styles.obsLabel}>{cell.obs === 3 ? '⛓️' : cell.obs === 2 ? '🪨' : '📦'}</Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};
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
  { id: 'bear', name: '巨熊', rarity: 'common', price: 888, color: '#2ECC71', ultFx: 'slam', ultTag: '裂地衝擊波', skillName: '裂地重擊', skillDesc: '震碎中央3×3方塊並連破2層障礙', skins: [{ id: 'bear_base', name: '星際原皮', price: 0 }, { id: 'bear_kungfu', name: '功夫武聖', price: 388 }, { id: 'bear_rock', name: '熔岩重裝', price: 688 }] },
  { id: 'cat', name: '幻影貓', rarity: 'common', price: 888, color: '#9B59B6', ultFx: 'claw', ultTag: '霓虹暗影雙爪', skillName: '暗影十字斬', skillDesc: '十字貫穿消除整排與整列方塊', skins: [{ id: 'cat_base', name: '暗夜原皮', price: 0 }, { id: 'cat_cyber', name: '賽博刺客', price: 388 }, { id: 'cat_neon', name: '霓虹幻影', price: 688 }] },
  { id: 'dragon', name: '蒼龍', rarity: 'common', price: 888, color: '#3498DB', ultFx: 'fire', ultTag: '蒼穹烈焰吐息', skillName: '蒼穹龍息', skillDesc: '清空2整直排助護送星際鼠下墜', skins: [{ id: 'dragon_base', name: '星海原皮', price: 0 }, { id: 'dragon_gold', name: '黃金聖龍', price: 388 }, { id: 'dargon_void', name: '虛空紫龍', price: 688 }] },
  { id: 'eagle', name: '雷霆鷹', rarity: 'common', price: 888, color: '#00F5D4', ultFx: 'lightning', ultTag: '九天高壓落雷', skillName: '風暴落雷', skillDesc: '6道追蹤閃電精準劈碎障礙與目標', skins: [{ id: 'eagle_base', name: '青翼原皮', price: 0 }, { id: 'eagle_storm', name: '紫電風暴', price: 388 }, { id: 'eagle_gold', name: '太陽神鷹', price: 688 }] },
  { id: 'elephant', name: '泰坦象', rarity: 'common', price: 888, color: '#F39C12', ultFx: 'slam', ultTag: '泰坦地震波', skillName: '地震踐踏', skillDesc: '清空棋盤最底2整橫排破除底層障礙', skins: [{ id: 'elephant_base', name: '量子原皮', price: 0 }, { id: 'elephant_gold', name: '神殿金象', price: 388 }, { id: 'elephant_fortress', name: '移動要塞', price: 688 }] },
  { id: 'phoenix', name: '不死鳳凰', rarity: 'common', price: 888, color: '#E74C3C', ultFx: 'fire', ultTag: '涅槃紅蓮業火', skillName: '涅槃星火', skillDesc: '隨機生成2顆能量炸彈並連鎖引爆', skins: [{ id: 'phoenix_base', name: '烈焰原皮', price: 0 }, { id: 'phoenix_ice', name: '冰霜極光', price: 388 }, { id: 'phoenix_galaxy', name: '星雲宇宙', price: 688 }] },
  { id: 'rabbit', name: '水晶兔', rarity: 'common', price: 888, color: '#FF6B9D', ultFx: 'star', ultTag: '月光量子星陣', skillName: '量子跳躍', skillDesc: '隨機將8格普通方塊轉化為任務目標', skins: [{ id: 'rabbit_base', name: '粉晶原皮', price: 0 }, { id: 'rabbit_moon', name: '月光仙子', price: 388 }, { id: 'rabbit_cyber', name: '量子裝甲', price: 688 }] },
  { id: 'shark', name: '深海鯊', rarity: 'common', price: 888, color: '#1ABC9C', ultFx: 'claw', ultTag: '深淵狂鯊撕咬', skillName: '深淵魚雷', skillDesc: '3發追蹤十字爆破並恢復+2步數', skins: [{ id: 'shark_base', name: '深藍原皮', price: 0 }, { id: 'shark_cyber', name: '魚雷機甲', price: 388 }, { id: 'shark_abyss', name: '深淵螢光', price: 688 }] },
  { id: 'monkey', name: '星際靈猴', rarity: 'rare', price: 1688, color: '#F1C40F', ultFx: 'slam', ultTag: '如意金箍橫掃', skillName: '齊天分身棒', skillDesc: '清空3整橫排並留下2顆雷射特殊方塊', skins: [{ id: 'monkey_base', name: '星戰原皮', price: 0 }, { id: 'monkey_wukong', name: '齊天大聖', price: 888 }, { id: 'monkey_neon', name: '電音潮猴', price: 1288 }] },
  { id: 'fox', name: '九尾狐', rarity: 'rare', price: 1688, color: '#FF9FF3', ultFx: 'star', ultTag: '九尾妖火幻陣', skillName: '九尾魅惑陣', skillDesc: '吸除場上最多的2種方塊且本回合Combo×2', skins: [{ id: 'fox_base', name: '靈狐原皮', price: 0 }, { id: 'fox_cyber', name: '賽博機甲', price: 888 }, { id: 'fox_spirit', name: '金粉極光', price: 1288 }] },
  { id: 'lion', name: '烈焰獅', rarity: 'rare', price: 1688, color: '#E67E22', ultFx: 'fire', ultTag: '日輪獅王烈焰', skillName: '太陽王咆哮', skillDesc: '全盤障礙破1層＋中央5×5太陽大爆炸', skins: [{ id: 'lion_base', name: '星獅原皮', price: 0 }, { id: 'lion_king', name: '黃金聖鎧', price: 888 }, { id: 'lion_cyber', name: '紅刃機甲', price: 1288 }] },
  { id: 'qilin', name: '星際麒麟', rarity: 'mythic', price: 4888, color: '#FF007F', ultFx: 'star', ultTag: '創世七彩極光柱', skillName: '創世極光審判', skillDesc: '生成1顆黑洞彩球＋3顆特殊方塊全引爆並+3步數', skins: [{ id: 'qilin_base', name: '七彩極光', price: 0 }, { id: 'qilin_god', name: '金粉創世神', price: 2388 }] },
  { id: 'wolf', name: '魔神雷狼', rarity: 'mythic', price: 4888, color: '#00D2FF', ultFx: 'lightning', ultTag: '末日雷獄狂爪', skillName: '末日雷獄狂襲', skillDesc: '雷電穿梭10次狂轟目標與障礙且Combo+5', skins: [{ id: 'wolf_inferno', name: '末日熔岩', price: 0 }, { id: 'wolf_mecha', name: '蒼藍魔神', price: 2388 }] },
];

const TILE_TYPES = ['bear', 'cat', 'dragon', 'eagle'];

const TOPUP_PACKAGES = [
  { id: 'p1', hk: 18, coins: 300, vipPts: 18, label: '新手補給包' },
  { id: 'p2', hk: 28, coins: 520, vipPts: 28, label: '星際能量包' },
  { id: 'p3', hk: 48, coins: 980, vipPts: 48, label: '超值雙倍包' },
  { id: 'p4', hk: 108, coins: 2400, vipPts: 108, label: '神獸召喚箱' },
  { id: 'p5', hk: 368, coins: 8800, vipPts: 368, label: '至尊傳說寶庫' },
  { id: 'p6', hk: 768, coins: 20000, vipPts: 768, label: '創世神話禮包' },
];

const VIP_CARDS = [
  { id: 'bronze', name: '銅卡 VIP', hk: 48, dailyCoins: 500, dailyGacha: 0, color: '#CD7F32', perk: '永久免廣告 ＋ 每日領取 500 金幣' },
  { id: 'silver', name: '銀卡 VIP', hk: 108, dailyCoins: 1500, dailyGacha: 1, color: '#E2E8F0', perk: '永久免廣告 ＋ 每日領取 1,500 金幣 ＋ 每日免費抽卡1次' },
  { id: 'gold', name: '金卡 VIP', hk: 388, dailyCoins: 5000, dailyGacha: 2, color: '#FFD700', perk: '永久免廣告 ＋ 每日領取 5,000 金幣 ＋ 每日免費抽卡2次' },
];

const SHOP_ITEMS = [
  { key: 'hammer', icon: '🔨', name: '雷射鎚', price: 120, desc: '敲碎任意一格方塊或障礙' },
  { key: 'swapper', icon: '🔄', name: '強制換位', price: 150, desc: '任意交換相鄰兩格不受限制' },
  { key: 'plus5', icon: '➕5', name: '加5步數', price: 180, desc: '戰鬥中立即增加 5 步' },
  { key: 'bomb', icon: '💣', name: '星際炸彈', price: 220, desc: '直接引爆指定點 3×3 範圍' },
  { key: 'purify', icon: '🌈', name: '同色淨化', price: 260, desc: '消除全場所有同款神獸方塊' },
  { key: 'potion', icon: '⚡', name: '充能藥水', price: 300, desc: '立即將神獸奧義能量補滿100%' },
];

const DAILY_30_REWARDS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  if (day % 7 === 0) return { day, icon: '🔮', label: '神話抽卡券×1', coins: 1200, item: 'potion' };
  if (day % 5 === 0) return { day, icon: '💣', label: '炸彈×2+800幣', coins: 800, item: 'bomb' };
  if (day % 3 === 0) return { day, icon: '🔨', label: '雷射鎚×2+500幣', coins: 500, item: 'hammer' };
  return { day, icon: '🪙', label: `${200 + day * 25}金幣`, coins: 200 + day * 25, item: null };
});

const getVipInfo = (tierId, pts) => {
  if (tierId === 'gold' || pts >= 388) return { level: 3, name: '金卡 VIP 至尊', color: '#FFD700', bonusRate: 1.5, dailyCoins: 5000, adFree: true };
  if (tierId === 'silver' || pts >= 108) return { level: 2, name: '銀卡 VIP 領主', color: '#E2E8F0', bonusRate: 1.3, dailyCoins: 1500, adFree: true };
  if (tierId === 'bronze' || pts >= 48) return { level: 1, name: '銅卡 VIP 騎士', color: '#CD7F32', bonusRate: 1.15, dailyCoins: 500, adFree: true };
  return { level: 0, name: '星際見習生', color: '#8892B0', bonusRate: 1.0, dailyCoins: 100, adFree: false };
};

const LEVELS = Array.from({ length: 50 }, (_, idx) => {
  const lv = idx + 1;
  const isBoss = lv % 10 === 0;
  return {
    level: lv,
    isBoss,
    moves: isBoss ? 28 : Math.max(18, 26 - Math.floor(lv / 8)),
    targetAnimal: TILE_TYPES[idx % TILE_TYPES.length],
    animalGoal: isBoss ? 32 + Math.floor(lv * 0.45) : 14 + Math.floor(lv * 0.4),
    obsGoal: lv >= 2 ? Math.min(16, 3 + Math.floor(lv * 0.28)) : 0,
    mouseGoal: lv % 3 === 0 || isBoss ? (isBoss ? 2 : 1) : 0,
    starScore: 1200 + lv * 280,
  };
});
export default function App() {
  const [screen, setScreen] = useState('loading');
  const [loadProgress] = useState(new Animated.Value(0));
  const [meteorAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [spinAnim] = useState(new Animated.Value(0));

  const [account, setAccount] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [contactType, setContactType] = useState('phone');
  const [contactInput, setContactInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');

  const [coins, setCoins] = useState(2500);
  const [vipPoints, setVipPoints] = useState(0);
  const [vipTier, setVipTier] = useState('none');
  const [avatarId, setAvatarId] = useState('cat_neon');
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [levelStars, setLevelStars] = useState({});
  const [ownedPets, setOwnedPets] = useState([]);
  const [ownedSkins, setOwnedSkins] = useState([]);
  const [equippedPet, setEquippedPet] = useState('cat');
  const [equippedSkins, setEquippedSkins] = useState({
    bear: 'bear_base', cat: 'cat_base', dragon: 'dragon_base', eagle: 'eagle_base',
    elephant: 'elephant_base', phoenix: 'phoenix_base', rabbit: 'rabbit_base', shark: 'shark_base',
    monkey: 'monkey_base', fox: 'fox_base', lion: 'lion_base', qilin: 'qilin_base', wolf: 'wolf_inferno'
  });
  const [gachaPity, setGachaPity] = useState(0);
  const [checkInDay, setCheckInDay] = useState(0);
  const [lastDailyDate, setLastDailyDate] = useState('');
  const [items, setItems] = useState({ hammer: 2, swapper: 2, plus5: 2, bomb: 1, purify: 1, potion: 1 });

  const [friends, setFriends] = useState([
    { id: 'HK8801', name: '九龍雷神HK', level: 24, avatar: 'wolf_mecha', sentToday: false },
    { id: 'HK6629', name: '幻影貓女俠', level: 18, avatar: 'cat_neon', sentToday: false },
    { id: 'HK1024', name: '星際龍傲天', level: 35, avatar: 'qilin_god', sentToday: false },
  ]);
  const [friendSearchId, setFriendSearchId] = useState('');
  const [taskProgress, setTaskProgress] = useState({ matchCount: 0, ultCount: 0, gachaCount: 0, claimed: {} });

  const [activeTab, setActiveTab] = useState('map');
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportText, setSupportText] = useState('');
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [socialSubTab, setSocialSubTab] = useState('tasks');

  const [skinShowcase, setSkinShowcase] = useState(null);
  const [gachaPhase, setGachaPhase] = useState(null);
  const [gachaResultModal, setGachaResultModal] = useState(null);
  const [rankTab, setRankTab] = useState('stars');
  const [muted, setMuted] = useState(false);

  const [currentLevelObj, setCurrentLevelObj] = useState(LEVELS[0]);
  const [board, setBoard] = useState([]);
  const [hitCells, setHitCells] = useState({});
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
  const mapScrollRef = useRef(null);
  const swipeOriginRef = useRef(null);

  const sfxPoolRef = useRef({});
  const bgmRef = useRef(null);
  const lastSfxTimeRef = useRef({});

  useEffect(() => {
    const initAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        for (const [key, mod] of Object.entries(SOUNDS)) {
          if (!key.startsWith('bgm_')) {
            const { sound } = await Audio.Sound.createAsync(mod, { volume: 1.0 });
            sfxPoolRef.current[key] = sound;
          }
        }
      } catch (e) {}
    };
    initAudio();

    Animated.timing(loadProgress, {
      toValue: 1, duration: 2500, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start(async () => { await loadSaveData(); });

    Animated.loop(
      Animated.sequence([
        Animated.timing(meteorAnim, { toValue: 1, duration: 2400, useNativeDriver: true }),
        Animated.timing(meteorAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1100, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 5000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    return () => { Object.values(sfxPoolRef.current).forEach(s => s?.unloadAsync?.().catch(() => {})); };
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
        const { sound } = await Audio.Sound.createAsync(track, { isLooping: true, volume: 0.5 });
        if (isMounted) { bgmRef.current = sound; await sound.playAsync(); }
        else { await sound.unloadAsync(); }
      } catch (e) {}
    };
    switchBgm();
    return () => { isMounted = false; };
  }, [screen, muted]);

  const playSfx = async (key) => {
    if (muted || !SOUNDS[key]) return;
    const now = Date.now();
    if (lastSfxTimeRef.current[key] && now - lastSfxTimeRef.current[key] < 80) return;
    lastSfxTimeRef.current[key] = now;
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, shouldDuckAndroid: true });
      const cached = sfxPoolRef.current[key];
      if (cached) {
        await cached.replayAsync();
      } else {
        const { sound } = await Audio.Sound.createAsync(SOUNDS[key], { shouldPlay: true, volume: 1.0 });
        sfxPoolRef.current[key] = sound;
      }
    } catch (e) {
    }
  };
  const loadSaveData = async (specificKey = 'scifi_pets_save_v2') => {
    try {
      const raw = await AsyncStorage.getItem(specificKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.account) setAccount(d.account);
        if (d.coins !== undefined) setCoins(d.coins);
        if (d.vipPoints !== undefined) setVipPoints(d.vipPoints);
        if (d.vipTier) setVipTier(d.vipTier);
        if (d.avatarId) setAvatarId(d.avatarId);
        if (d.unlockedLevel) setUnlockedLevel(d.unlockedLevel);
        if (d.levelStars) setLevelStars(d.levelStars);
        if (d.ownedPets?.length > 0) setOwnedPets(d.ownedPets);
        if (d.ownedSkins) setOwnedSkins(d.ownedSkins);
        if (d.equippedPet) setEquippedPet(d.equippedPet);
        if (d.equippedSkins) setEquippedSkins(d.equippedSkins);
        if (d.gachaPity !== undefined) setGachaPity(d.gachaPity);
        if (d.checkInDay !== undefined) setCheckInDay(d.checkInDay);
        if (d.lastDailyDate) setLastDailyDate(d.lastDailyDate);
        if (d.items) setItems(prev => ({ ...prev, ...d.items }));
        if (d.friends) setFriends(d.friends);
        if (d.taskProgress) setTaskProgress(d.taskProgress);

        if (!d.account) setScreen('auth');
        else if (!d.ownedPets || d.ownedPets.length === 0) setScreen('starter');
        else setScreen('lobby');
      } else { setScreen('auth'); }
    } catch (e) { setScreen('auth'); }
  };

  const persistSave = async (overrides = {}) => {
    const payload = {
      account, coins, vipPoints, vipTier, avatarId, unlockedLevel, levelStars,
      ownedPets, ownedSkins, equippedPet, equippedSkins,
      gachaPity, checkInDay, lastDailyDate, items, friends, taskProgress, ...overrides
    };
    try {
      await AsyncStorage.setItem('scifi_pets_save_v2', JSON.stringify(payload));
      if (payload.account?.id) await AsyncStorage.setItem(`scifi_user_${payload.account.id}`, JSON.stringify(payload));
    } catch (e) {}
  };

  const handleAuthSubmit = async (isGuest = false) => {
    playSfx('click');
    if (isGuest) {
      const guestAcc = { id: 'HK' + Math.floor(1000 + Math.random() * 9000), nickname: '星際遊客', type: 'guest' };
      setAccount(guestAcc);
      await persistSave({ account: guestAcc });
      setScreen(ownedPets.length > 0 ? 'lobby' : 'starter');
      return;
    }
    const cleanId = contactInput.trim().toLowerCase();
    if (!cleanId || passwordInput.length < 4) { Alert.alert('資料未完整', '請輸入有效的電話或 Email，以及至少 4 位數密碼。'); return; }
    const userKey = `scifi_user_${cleanId}`;
    const existingRaw = await AsyncStorage.getItem(userKey);
    if (authMode === 'register') {
      if (existingRaw) { Alert.alert('帳號已存在', '此帳號已註冊，請切換至「登入恢復進度」！'); return; }
      const newAcc = { id: cleanId, nickname: nicknameInput.trim() || `星際獵人_${cleanId.slice(-4)}`, type: contactType, password: passwordInput };
      setAccount(newAcc);
      await persistSave({ account: newAcc });
      setScreen('starter');
    } else {
      if (!existingRaw) { Alert.alert('找不到帳號', '請先註冊新帳號。'); return; }
      const savedData = JSON.parse(existingRaw);
      if (savedData.account?.password && savedData.account.password !== passwordInput) { Alert.alert('密碼錯誤', '請重新確認密碼。'); return; }
      await loadSaveData(userKey);
      await AsyncStorage.setItem('scifi_pets_save_v2', existingRaw);
    }
  };

  const handlePickStarter = async (petId) => {
    playSfx('gacha');
    Vibration.vibrate(80);
    const baseSkin = `${petId}_base`;
    setOwnedPets([petId]);
    setOwnedSkins([baseSkin]);
    setEquippedPet(petId);
    setAvatarId(baseSkin);
    await persistSave({ ownedPets: [petId], ownedSkins: [baseSkin], equippedPet: petId, avatarId: baseSkin });
    setScreen('lobby');
  };

  const handleClaimDaily30 = async () => {
    const today = new Date().toDateString();
    if (lastDailyDate === today) { Alert.alert('今日已簽到', '明天再來領取下一日獎勵吧！'); return; }
    const nextDay = (checkInDay % 30) + 1;
    const rewardObj = DAILY_30_REWARDS[nextDay - 1];
    const vip = getVipInfo(vipTier, vipPoints);
    const totalAddCoins = rewardObj.coins + (vip.level > 0 ? vip.dailyCoins : 0);
    const nextCoins = coins + totalAddCoins;
    const nextItems = { ...items };
    if (rewardObj.item) nextItems[rewardObj.item] = (nextItems[rewardObj.item] || 0) + 2;

    setCoins(nextCoins);
    setItems(nextItems);
    setCheckInDay(nextDay);
    setLastDailyDate(today);
    playSfx('win');
    Vibration.vibrate(100);
    await persistSave({ coins: nextCoins, items: nextItems, checkInDay: nextDay, lastDailyDate: today });
    Alert.alert(`🎉 第 ${nextDay} 日簽到成功！`, `獲得：${rewardObj.label}${vip.level > 0 ? `\n附贈【${vip.name}】每日 +${vip.dailyCoins} 金幣！` : ''}`);
  };

  const handleTopUp = async (pkg) => {
    playSfx('win');
    Vibration.vibrate(120);
    const newCoins = coins + pkg.coins;
    const newVip = vipPoints + pkg.vipPts;
    setCoins(newCoins);
    setVipPoints(newVip);
    await persistSave({ coins: newCoins, vipPoints: newVip });
    Alert.alert('購買成功', `已入帳 ${pkg.coins.toLocaleString()} 星際金幣！`);
  };

  const handleBuyVipCard = (card) => {
    Alert.alert(`開通【${card.name}】`, `價格：HK$${card.hk}\n特權：${card.perk}\n\n確定立即開通嗎？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '確定開通',
        onPress: async () => {
          playSfx('win');
          const bonusCoins = coins + card.dailyCoins;
          setVipTier(card.id);
          setVipPoints(p => p + card.hk);
          setCoins(bonusCoins);
          await persistSave({ vipTier: card.id, vipPoints: vipPoints + card.hk, coins: bonusCoins });
          Alert.alert('尊榮特權已啟動！', `已開通【${card.name}】，永久免廣告並領取首日 ${card.dailyCoins} 金幣！`);
        }
      }
    ]);
  };

  const handleBuyShopItem = async (itemObj) => {
    if (coins < itemObj.price) { Alert.alert('金幣不足', `購買【${itemObj.name}】需要 ${itemObj.price} 金幣！`); return; }
    playSfx('click');
    const newCoins = coins - itemObj.price;
    const nextItems = { ...items, [itemObj.key]: (items[itemObj.key] || 0) + 1 };
    setCoins(newCoins);
    setItems(nextItems);
    await persistSave({ coins: newCoins, items: nextItems });
    Alert.alert('購買成功', `已獲得【${itemObj.name}】×1！`);
  };

  const handleEquipPetWithConfirm = (pet) => {
    if (equippedPet === pet.id) return;
    Alert.alert('更換出戰神獸', `確定要將出戰神獸更換為【${pet.name}】（奧義：${pet.skillName}）嗎？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '確定更換',
        onPress: async () => { playSfx('click'); setEquippedPet(pet.id); await persistSave({ equippedPet: pet.id }); }
      }
    ]);
  };

  const handleBuyPet = (pet) => {
    if (coins < pet.price) { Alert.alert('金幣不足', `解鎖【${pet.name}】需要 ${pet.price} 金幣！`); return; }
    Alert.alert('締結神獸契約', `確定花費 ${pet.price} 金幣解鎖【${pet.name}】並設為出戰嗎？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '確定解鎖',
        onPress: async () => {
          playSfx('gacha');
          const baseSkin = pet.skins[0].id;
          const newCoins = coins - pet.price;
          const newPets = [...ownedPets, pet.id];
          const newSkins = [...new Set([...ownedSkins, baseSkin])];
          setCoins(newCoins); setOwnedPets(newPets); setOwnedSkins(newSkins); setEquippedPet(pet.id);
          await persistSave({ coins: newCoins, ownedPets: newPets, ownedSkins: newSkins, equippedPet: pet.id });
        }
      }
    ]);
  };

  const handleBuyOrEquipSkin = (pet, skin) => {
    const isOwnedSkin = ownedSkins.includes(skin.id);
    if (!isOwnedSkin && !ownedPets.includes(pet.id)) { Alert.alert('尚未解鎖神獸', `請先解鎖【${pet.name}】本體！`); return; }
    if (!isOwnedSkin && coins < skin.price) { Alert.alert('金幣不足', `解鎖【${skin.name}】需要 ${skin.price} 金幣！`); return; }

    Alert.alert(
      isOwnedSkin ? '確認更換造型' : '確認解鎖並穿戴造型',
      isOwnedSkin ? `確定要為【${pet.name}】換上造型【${skin.name}】嗎？` : `確定花費 ${skin.price} 金幣解鎖【${pet.name} · ${skin.name}】嗎？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '確定更換',
          onPress: async () => {
            playSfx('ult');
            Vibration.vibrate(120);
            let newCoins = coins;
            let newSkins = [...ownedSkins];
            if (!isOwnedSkin) { newCoins = coins - skin.price; newSkins.push(skin.id); setCoins(newCoins); setOwnedSkins(newSkins); }
            const nextEq = { ...equippedSkins, [pet.id]: skin.id };
            setEquippedSkins(nextEq); setEquippedPet(pet.id);
            await persistSave({ coins: newCoins, ownedSkins: newSkins, equippedSkins: nextEq, equippedPet: pet.id });
            setSkinShowcase({ pet, skin });
          }
        }
      ]
    );
  };

  const handleGachaPull = async (times = 1) => {
    const cost = times === 1 ? 300 : 2700;
    if (coins < cost) { Alert.alert('金幣不足', `抽卡需要 ${cost} 金幣！`); return; }
    let curCoins = coins - cost;
    let curPity = gachaPity;
    let curPets = [...ownedPets];
    let curSkins = [...ownedSkins];
    const pulledRewards = [];

    for (let i = 0; i < times; i++) {
      curPity += 1;
      const roll = Math.random();
      let chosenPet = null;
      if (curPity >= 20 || roll < 0.06) {
        curPity = 0;
        const mythics = PETS.filter(p => p.rarity === 'mythic');
        chosenPet = mythics[Math.floor(Math.random() * mythics.length)];
      } else if (roll < 0.30) {
        const rares = PETS.filter(p => p.rarity === 'rare');
        chosenPet = rares[Math.floor(Math.random() * rares.length)];
      } else {
        const commons = PETS.filter(p => p.rarity === 'common');
        chosenPet = commons[Math.floor(Math.random() * commons.length)];
      }

      if (!curPets.includes(chosenPet.id)) {
        curPets.push(chosenPet.id); curSkins.push(chosenPet.skins[0].id);
        pulledRewards.push({ title: `新神獸·${chosenPet.name}`, img: chosenPet.skins[0].id, rarity: chosenPet.rarity });
      } else {
        const lockedSkins = chosenPet.skins.filter(s => !curSkins.includes(s.id));
        if (lockedSkins.length > 0) {
          const s = lockedSkins[0]; curSkins.push(s.id);
          pulledRewards.push({ title: `造型·${s.name}`, img: s.id, rarity: chosenPet.rarity });
        } else {
          curCoins += 220;
          pulledRewards.push({ title: `${chosenPet.name}碎片+220幣`, img: chosenPet.skins[0].id, rarity: 'common' });
        }
      }
    }

    const nextTasks = { ...taskProgress, gachaCount: (taskProgress.gachaCount || 0) + times };
    setCoins(curCoins); setGachaPity(curPity); setOwnedPets(curPets); setOwnedSkins(curSkins);
    setTaskProgress(nextTasks); setGachaResultModal(pulledRewards); setGachaPhase('summoning');
    playSfx('gacha'); Vibration.vibrate(140);
    await persistSave({ coins: curCoins, gachaPity: curPity, ownedPets: curPets, ownedSkins: curSkins, taskProgress: nextTasks });

    setTimeout(() => { playSfx('win'); Vibration.vibrate(160); setGachaPhase('revealed'); }, 2000);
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
        grid[rr][cc].obs = lvObj.level >= 25 ? 3 : lvObj.level >= 10 ? 2 : 1;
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
    const vip = getVipInfo(vipTier, vipPoints);
    const startMana = vip.level === 3 ? 30 : vip.level === 2 ? 15 : 0;
    setCurrentLevelObj(lvObj);
    setBoard(createInitialBoard(lvObj));
    setHitCells({});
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
            if (sp === 'row') { for (let cc = 0; cc < GRID_SIZE; cc++) matched[r][cc] = true; }
            else if (sp === 'col') { for (let rr = 0; rr < GRID_SIZE; rr++) matched[rr][c] = true; }
            else if (sp === 'bomb') {
              for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                if (r + dr >= 0 && r + dr < GRID_SIZE && c + dc >= 0 && c + dc < GRID_SIZE) matched[r + dr][c + dc] = true;
              }
            } else if (sp === 'blackhole') {
              const randType = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
              for (let rr = 0; rr < GRID_SIZE; rr++) for (let cc = 0; cc < GRID_SIZE; cc++) {
                if (grid[rr][cc].type === randType) matched[rr][cc] = true;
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
    let totalAnimalAdd = 0, totalObsAdd = 0, totalMouseAdd = 0, totalScoreAdd = 0, totalManaAdd = 0, totalEliminated = 0;

    while (true) {
      const { matched, specialsToSpawn } = findMatches(grid);
      let hasAny = false;
      for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) if (matched[r][c]) hasAny = true;
      if (!hasAny) break;

      expandSpecialEffects(grid, matched);
      playSfx(stepCombo > 1 ? 'combo' : 'match', 1 + (stepCombo - 1) * 0.08);

      const obsHit = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (matched[r][c] && !grid[r][c].isMouse) {
            totalEliminated++;
            if (grid[r][c].type === currentLevelObj.targetAnimal) totalAnimalAdd++;
            totalScoreAdd += 60 * stepCombo;
            totalManaAdd += 2;
            grid[r][c].type = null;
            [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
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
          grid[r][c] = { id: `${r}_${c}_${Math.random()}`, type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)], special: null, obs: 0, isMouse: false };
        }
      }

      for (let c = 0; c < GRID_SIZE; c++) {
        if (grid[GRID_SIZE - 1][c].isMouse) {
          totalMouseAdd++;
          grid[GRID_SIZE - 1][c] = { id: `m_${c}_${Math.random()}`, type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)], special: null, obs: 0, isMouse: false };
        }
      }

      setBoard(grid.map(r => r.map(x => ({ ...x }))));
      setCombo(stepCombo);
      await new Promise(res => setTimeout(res, 230));
      stepCombo++;
    }

    setScore(s => s + totalScoreAdd);
    setMana(m => Math.min(100, m + totalManaAdd));
    setProgAnimal(p => p + totalAnimalAdd);
    setProgObs(p => p + totalObsAdd);
    if (!grid.some(r => r.some(c => c.obs > 0))) setProgObs(p => Math.max(p, 99));
    setProgMouse(p => p + totalMouseAdd);
    if (totalEliminated > 0) {
      setTaskProgress(tp => {
        const next = { ...tp, matchCount: (tp.matchCount || 0) + totalEliminated };
        persistSave({ taskProgress: next });
        return next;
      });
    }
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
      const sp1 = nextGrid[r1][c1].special;
      const sp2 = nextGrid[r2][c2].special;
      setMovesLeft(m => m - 1);
      triggerScreenShake();
      playSfx('bomb');

      const hitMap = {};
      let fusionObs = O;
      const clearCell = (rr, cc) => {
        if (rr < 0 || rr >= GRID_SIZE || cc < 0 || cc >= GRID_SIZE || nextGrid[rr][cc].isMouse) return;
        hitMap[`${rr}_${cc}`] = '#FFD700';
        if (nextGrid[rr][cc].obs > 0) fusionObs += 1;
        nextGrid[rr][cc].obs = 0;
        nextGrid[rr][cc].type = null;
        nextGrid[rr][cc].special = null;
      };

      if (sp1 === 'blackhole' && sp2 === 'blackhole') {
        for (let rr = 0; rr < GRID_SIZE; rr++) for (let cc = 0; cc < GRID_SIZE; cc++) clearCell(rr, cc);
      } else if (sp1 === 'blackhole' || sp2 === 'blackhole') {
        const targetT = sp1 === 'blackhole' ? nextGrid[r2][c2].type : nextGrid[r1][c1].type;
        clearCell(r1, c1);
        clearCell(r2, c2);
        for (let rr = 0; rr < GRID_SIZE; rr++) for (let cc = 0; cc < GRID_SIZE; cc++) {
          if (nextGrid[rr][cc].type === targetT) {
            for (let i = 0; i < GRID_SIZE; i++) clearCell(rr, i);
          }
        }
      } else {
        for (let d = -1; d <= 1; d++) {
          for (let i = 0; i < GRID_SIZE; i++) {
            clearCell(r2 + d, i);
            clearCell(i, c2 + d);
          }
        }
      }

      if (fusionObs > 0) setProgObs(prev => prev + fusionObs);
      setHitCells(hitMap);
      setBoard(nextGrid.map(r => r.map(x => ({ ...x }))));
      await new Promise(res => setTimeout(res, 500));
      setHitCells({});

      for (let c = 0; c < GRID_SIZE; c++) {
        let wr = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (nextGrid[r][c].type !== null) {
            nextGrid[wr][c] = { ...nextGrid[r][c] };
            if (wr !== r) nextGrid[r][c].type = null;
            wr--;
          }
        }
        for (let r = wr; r >= 0; r--) {
          nextGrid[r][c] = { id: `f_${r}_${c}_${Math.random()}`, type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)], special: null, obs: 0, isMouse: false };
        }
      }

      setBoard(nextGrid.map(r => r.map(x => ({ ...x }))));
      await resolveBoardCascade(nextGrid, 3);
      setIsBusy(false);
      return;
    }
    const { matched } = findMatches(nextGrid);
    let valid = false;
    for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) if (matched[r][c]) valid = true;

    if (valid) {
      setMovesLeft(m => m - 1);
      setBoard(nextGrid);
      await resolveBoardCascade(nextGrid, 1);
    } else {
      await new Promise(res => setTimeout(res, 150));
    }
    setIsBusy(false);
  };

  const triggerPetUltimate = async () => {
    if (mana < 100 || isBusy || ultAnimActive || battleResult) return;
    setIsBusy(true);
    setMana(0);
    setTaskProgress(tp => { const n = { ...tp, ultCount: (tp.ultCount || 0) + 1 }; persistSave({ taskProgress: n }); return n; });

    const petObj = PETS.find(p => p.id === equippedPet) || PETS.at(0);
    const activeSkinId = equippedSkins[petObj.id] || petObj.skins.at(0).id;
    setUltPetData({ ...petObj, activeSkinId });
    setUltAnimActive(true);

    playSfx('ult');
    triggerScreenShake();

    ultSlideAnim.setValue(0);
    ultScaleAnim.setValue(0.5);
    Animated.sequence([
      Animated.spring(ultScaleAnim, { toValue: 1.15, friction: 5, tension: 75, useNativeDriver: true }),
      Animated.timing(ultScaleAnim, { toValue: 1.02, duration: 750, useNativeDriver: true }),
    ]).start();

    await new Promise(res => setTimeout(res, 1250));
    ultSlideAnim.setValue(1);
    ultScaleAnim.setValue(0.1);
    playSfx('bomb');
    Animated.timing(ultScaleAnim, {
      toValue: 1.35,
      duration: 850,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();

    await new Promise(res => setTimeout(res, 950));
    setUltAnimActive(false);
    const targets = [];
    const addTarget = (r, c, layer = 1) => {
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) targets.push({ r, c, layer });
    };

    switch (petObj.id) {
      case 'bear':
        for (let r = 2; r <= 4; r++) for (let c = 2; c <= 4; c++) addTarget(r, c, 2);
        break;
      case 'cat':
        for (let i = 0; i < GRID_SIZE; i++) { addTarget(3, i, 1); addTarget(i, 3, 1); }
        break;
      case 'dragon':
        for (let r = 0; r < GRID_SIZE; r++) { addTarget(r, 2, 1); addTarget(r, 4, 1); }
        break;
      case 'eagle': {
        let strikes = 0;
        for (let r = 0; r < GRID_SIZE && strikes < 6; r++) for (let c = 0; c < GRID_SIZE && strikes < 6; c++) {
          if (board[r][c].obs > 0 || board[r][c].type === currentLevelObj.targetAnimal) { addTarget(r, c, 2); strikes++; }
        }
        break;
      }
      case 'elephant':
        for (let c = 0; c < GRID_SIZE; c++) { addTarget(GRID_SIZE - 1, c, 2); addTarget(GRID_SIZE - 2, c, 2); }
        break;
      case 'phoenix':
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { addTarget(2 + dr, 2 + dc, 1); addTarget(4 + dr, 4 + dc, 1); }
        break;
      default:
        for (let r = 1; r <= 5; r++) for (let c = 1; c <= 5; c++) addTarget(r, c, 2);
        break;
    }

    const hitMap = {};
    targets.forEach(t => { hitMap[`${t.r}_${t.c}`] = petObj.color; });
    setHitCells(hitMap);
    triggerScreenShake();
    playSfx('bomb');
    await new Promise(res => setTimeout(res, 700));
    setHitCells({});

    let g = board.map(r => r.map(x => ({ ...x })));
    let bonusScore = 500, obsCleared = 0, animalCleared = 0;
    targets.forEach(({ r, c, layer }) => {
      if (g[r][c].isMouse) return;
      if (g[r][c].obs > 0) {
        g[r][c].obs = Math.max(0, g[r][c].obs - layer);
        if (g[r][c].obs === 0) obsCleared++;
      } else if (g[r][c].type) {
        if (g[r][c].type === currentLevelObj.targetAnimal) animalCleared++;
        g[r][c].type = null;
        bonusScore += 80;
      }
    });

    if (petObj.id === 'shark') setMovesLeft(m => m + 2);
    if (petObj.id === 'qilin') setMovesLeft(m => m + 3);
    if (petObj.id === 'wolf') setCombo(c => c + 5);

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
      const vip = getVipInfo(vipTier, vipPoints);
      const finalScore = score + movesLeft * 150;
      const stars = finalScore >= currentLevelObj.starScore * 1.25 ? 3 : finalScore >= currentLevelObj.starScore * 0.85 ? 2 : 1;
      const baseReward = 60 + Math.floor(Math.random() * 51);
      const finalReward = Math.round(baseReward * vip.bonusRate);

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

  const handleUseTool = async (tool) => {
    if (isBusy || items[tool] <= 0) return;
    playSfx('click');
    if (tool === 'plus5') {
      const nextIt = { ...items, plus5: items.plus5 - 1 };
      setItems(nextIt);
      setMovesLeft(m => m + 5);
      persistSave({ items: nextIt });
      return;
    }
    if (tool === 'potion') {
      const nextIt = { ...items, potion: items.potion - 1 };
      setItems(nextIt);
      setMana(100);
      playSfx('gacha');
      persistSave({ items: nextIt });
      return;
    }
    setActiveTool(activeTool === tool ? null : tool);
  };

  const handleTilePress = async (r, c) => {
    if (isBusy || battleResult || ultAnimActive) return;

    if (activeTool === 'hammer' || activeTool === 'bomb' || activeTool === 'purify') {
      setIsBusy(true);
      const usedTool = activeTool;
      setActiveTool(null);
      playSfx('bomb');
      triggerScreenShake();
      const nextIt = { ...items, [usedTool]: items[usedTool] - 1 };
      setItems(nextIt);
      persistSave({ items: nextIt });

      const g = board.map(row => row.map(x => ({ ...x })));
      const targetType = g[r][c].type;

      for (let rr = 0; rr < GRID_SIZE; rr++) {
        for (let cc = 0; cc < GRID_SIZE; cc++) {
          const hit =
            (usedTool === 'hammer' && rr === r && cc === c) ||
            (usedTool === 'bomb' && Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1) ||
            (usedTool === 'purify' && targetType && g[rr][cc].type === targetType);

          if (hit && !g[rr][cc].isMouse) {
            if (g[rr][cc].obs > 0) {
              g[rr][cc].obs = 0;
              setProgObs(p => p + 1);
            } else if (g[rr][cc].type) {
              if (g[rr][cc].type === currentLevelObj.targetAnimal) setProgAnimal(p => p + 1);
              g[rr][cc].type = null;
            }
          }
        }
      }
      for (let col = 0; col < GRID_SIZE; col++) {
        let wr = GRID_SIZE - 1;
        for (let row = GRID_SIZE - 1; row >= 0; row--) {
          if (g[row][col].type !== null) {
            g[wr][col] = { ...g[row][col] };
            if (wr !== row) g[row][col].type = null;
            wr--;
          }
        }
        for (let row = wr; row >= 0; row--) {
          g[row][col] = { id: `t_${row}_${col}_${Math.random()}`, type: TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)], special: null, obs: 0, isMouse: false };
        }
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
      if (dr + dc === 1) await attemptSwap(selectedTile.r, selectedTile.c, r, c);
      else { playSfx('click'); setSelectedTile({ r, c }); }
    }
  };

  // 第4點：手指滑動（Swipe）直接交換相鄰方塊
  const boardPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 12 || Math.abs(gs.dy) > 12,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const c = Math.floor(locationX / (TILE_SIZE + 3));
        const r = Math.floor(locationY / (TILE_SIZE + 3));
        if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) swipeOriginRef.current = { r, c };
      },
      onPanResponderRelease: (_, gs) => {
        if (!swipeOriginRef.current) return;
        const { r, c } = swipeOriginRef.current;
        swipeOriginRef.current = null;
        if (Math.abs(gs.dx) < 16 && Math.abs(gs.dy) < 16) return;
        if (Math.abs(gs.dx) > Math.abs(gs.dy)) attemptSwap(r, c, r, c + (gs.dx > 0 ? 1 : -1));
        else attemptSwap(r, c, r + (gs.dy > 0 ? 1 : -1), c);
      },
    })
  ).current;

  const vipInfo = getVipInfo(vipTier, vipPoints);
  const currentPetObj = PETS.find(p => p.id === equippedPet) || PETS.at(0);
  const currentPetImg = ASSETS[equippedSkins[currentPetObj.id] || currentPetObj.skins.at(0).id];
  const spinDeg = spinAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: ['0deg', '360deg'] });
  const revSpinDeg = spinAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: ['360deg', '0deg'] });

  // 第14點：科幻唯美動態 Loading 進入畫面
  if (screen === 'loading') {
    const barW = loadProgress.interpolate({ inputRange: Array.of(0, 1), outputRange: ['6%', '100%'] });
    const meteorX = meteorAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: [-120, W + 120] });
    const meteorY = meteorAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: [50, 420] });
    return (
      <ImageBackground source={ASSETS.loading_bg} style={styles.fullScreen} resizeMode="cover">
        <StatusBar barStyle="light-content" />
        <View style={styles.scifiLoadingMask}>
          <Animated.View style={[styles.meteor, { transform: [{ translateX: meteorX }, { translateY: meteorY }, { rotate: '25deg' }] }]} />
          <Animated.View style={[styles.meteor, { top: 140, backgroundColor: '#FF6B9D', transform: [{ translateX: meteorX }, { rotate: '25deg' }] }]} />

          <View style={styles.quantumCoreWrap}>
            <Animated.View style={[styles.quantumRingOuter, { transform: [{ rotate: spinDeg }] }]} />
            <Animated.View style={[styles.quantumRingInner, { transform: [{ rotate: revSpinDeg }] }]} />
            <Animated.Image source={ASSETS.qilin_god} style={[styles.quantumCoreImg, { transform: [{ scale: pulseAnim }] }]} />
          </View>

          <View style={styles.loadingOverlay}>
            <Text style={styles.gameMainTitle}>科幻神獸消消樂</Text>
            <Text style={styles.gameSubTitle}>STAR BEASTS · COSMIC NEBULA</Text>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: barW }]} />
            </View>
            <Text style={styles.loadingHint}>量子星軌與神獸覺醒引擎同步中...</Text>
          </View>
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
            <Text style={styles.authDesc}>綁定電話號碼或 Email，換機無縫恢復進度</Text>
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
              <TextInput style={styles.inputBox} placeholder="輸入您的星際暱稱（選填）" placeholderTextColor="#8892B0" value={nicknameInput} onChangeText={setNicknameInput} />
            )}
            <TextInput style={styles.inputBox} placeholder={contactType === 'phone' ? '請輸入手機號碼' : '請輸入 Email 地址'} placeholderTextColor="#8892B0" autoCapitalize="none" value={contactInput} onChangeText={setContactInput} />
            <TextInput style={styles.inputBox} placeholder="設定或輸入密碼（至少 4 位數）" placeholderTextColor="#8892B0" secureTextEntry value={passwordInput} onChangeText={setPasswordInput} />
            <TouchableOpacity style={styles.primaryBtn} onPress={() => handleAuthSubmit(false)}>
              <Text style={styles.primaryBtnText}>{authMode === 'login' ? '登入並同步存檔' : '立即註冊並開始冒險'}</Text>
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
    const starters = [PETS[0], PETS[1], PETS[2]];
    return (
      <ImageBackground source={ASSETS.loading_bg} style={styles.fullScreen} resizeMode="cover">
        <SafeAreaView style={styles.starterContainer}>
          <Text style={styles.starterHeader}>選擇您的首位守護神獸</Text>
          <Text style={styles.starterSub}>免費締結契約！其餘 12 隻神獸可於大廳解鎖或召喚</Text>
          <ScrollView contentContainerStyle={styles.starterList}>
            {starters.map((p) => (
              <View key={p.id} style={[styles.starterCard, { borderColor: p.color }]}>
                <Animated.Image source={ASSETS[p.skins[0].id]} style={[styles.starterImg, { transform: [{ scale: pulseAnim }] }]} />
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
      <ImageBackground source={ASSETS.map_bg} style={styles.fullScreen} resizeMode="cover">
        <SafeAreaView style={styles.battleSafe}>
          <Animated.View style={[styles.battleContainer, { transform: [{ translateX: shakeAnim }] }]}>
            <View style={styles.battleTopBar}>
              <TouchableOpacity style={styles.exitBtn} onPress={() => { playSfx('click'); setScreen('lobby'); }}>
                <Text style={styles.exitBtnText}>✕ 撤退</Text>
              </TouchableOpacity>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>{currentLevelObj.isBoss ? `👑 魔王第 ${currentLevelObj.level} 關` : `第 ${currentLevelObj.level} 關`}</Text>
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

            <TouchableOpacity style={[styles.ultBarCard, mana >= 100 && styles.ultBarReady]} activeOpacity={0.85} onPress={triggerPetUltimate}>
              <Image source={currentPetImg} style={styles.ultAvatar} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.ultHeaderRow}>
                  <Text style={styles.ultPetTitle}>{currentPetObj.name} · {currentPetObj.skillName}</Text>
                  <Text style={styles.ultPctText}>{mana >= 100 ? '⚡ 點擊發動奧義！' : `能量 ${mana}%`}</Text>
                </View>
                <View style={styles.manaTrack}>
                  <View style={[styles.manaFill, { width: manaPct, backgroundColor: mana >= 100 ? '#FFD700' : currentPetObj.color }]} />
                </View>
              </View>
            </TouchableOpacity>
              <View style={styles.boardBox} collapsable={false}>
              {board.map((row, r) => (
                <View key={r} style={styles.boardRow}>
                  {row.map((cell, c) => {
                    const isSel = selectedTile && selectedTile.r === r && selectedTile.c === c;
                    const hitColor = hitCells[`${r}_${c}`];
                    return (
                      <AnimatedTileCell
                        key={cell.id}
                        cell={cell}
                        isSel={isSel}
                        hitColor={hitCells[`${r}_${c}`]}
                        onPress={() => handleTilePress(r, c)}
                        onSwipe={(dr, dc) => attemptSwap(r, c, r + dr, c + dc)}
                      />
                    );
                  })}
                </View>
              ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolsRow}>
              {SHOP_ITEMS.map((it) => (
                <TouchableOpacity key={it.key} style={[styles.toolBtn, activeTool === it.key && styles.toolActive]} onPress={() => handleUseTool(it.key)}>
                  <Text style={styles.toolIcon}>{it.icon}</Text>
                  <Text style={styles.toolName}>{it.name}({items[it.key] || 0})</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

{ultAnimActive && ultPetData && (
              <View pointerEvents="none" style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(3, 5, 18, 0.85)', justifyContent: 'center', alignItems: 'center', zIndex: 60 }}>
                {/* 第一階段：神獸雙腳抓地、踏碎地面光陣並向前咆哮撲擊（無圓框） */}
                <Animated.View
                  style={{
                    alignItems: 'center',
                    opacity: ultSlideAnim.interpolate({ inputRange: Array.of(0, 1), outputRange: [1, 0] }),
                    transform: [
                      { scale: ultScaleAnim.interpolate({ inputRange: Array.of(0.5, 1.15), outputRange: [0.85, 1.32] }) },
                      { translateY: ultScaleAnim.interpolate({ inputRange: Array.of(0.5, 1.15), outputRange: [35, -18] }) },
                    ],
                  }}
                >
                  {/* 腳下踏地衝擊波光環（模擬雙腳抓地蓄力） */}
                  <View style={{ position: 'absolute', bottom: 48, width: W * 0.82, height: 42, borderRadius: 21, borderWidth: 3, borderColor: ultPetData.color, backgroundColor: 'rgba(255,215,0,0.18)', transform: [{ scaleY: 0.45 }] }} />
                  <View style={{ position: 'absolute', bottom: 44, width: W * 0.95, height: 50, borderRadius: 25, borderWidth: 2, borderColor: '#FFD700', borderStyle: 'dashed', transform: [{ scaleY: 0.4 }] }} />

                  {/* 完整無遮擋神獸猛撲向前 */}
                  <Image source={ASSETS[ultPetData.activeSkinId]} style={{ width: W * 0.78, height: W * 0.78, borderRadius: 24 }} resizeMode="contain" />

                  {/* 咆哮聲浪與奧義銘牌 */}
                  <View style={{ marginTop: 6, backgroundColor: 'rgba(10,16,40,0.95)', borderTopWidth: 2.5, borderBottomWidth: 2.5, borderColor: ultPetData.color, paddingVertical: 8, paddingHorizontal: 26, alignItems: 'center' }}>
                    <Text style={{ color: '#FFD700', fontSize: 12, fontWeight: '900', letterSpacing: 2 }}>🔥 ROAR OVERDRIVE · 神獸咆哮奧義 🔥</Text>
                    <Text style={{ color: ultPetData.color, fontSize: 28, fontWeight: '900' }}>【{ultPetData.skillName}】</Text>
                  </View>
                </Animated.View>

                {/* 第二階段：實質招式動畫轟向棋盤 */}
                <Animated.View style={{ ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', opacity: ultSlideAnim }}>
                  {ultPetData.ultFx === 'claw' ? (
                    <>
                      <Animated.View style={{ position: 'absolute', width: W * 1.3, height: 14, backgroundColor: ultPetData.color, borderRadius: 7, transform: [{ rotate: '-35deg' }, { translateY: -45 }, { scaleX: ultScaleAnim }] }} />
                      <Animated.View style={{ position: 'absolute', width: W * 1.3, height: 18, backgroundColor: '#FFFFFF', borderRadius: 9, transform: [{ rotate: '-35deg' }, { scaleX: ultScaleAnim }] }} />
                      <Animated.View style={{ position: 'absolute', width: W * 1.3, height: 14, backgroundColor: ultPetData.color, borderRadius: 7, transform: [{ rotate: '-35deg' }, { translateY: 45 }, { scaleX: ultScaleAnim }] }} />
                    </>
                  ) : ultPetData.ultFx === 'fire' || ultPetData.ultFx === 'lightning' ? (
                    <View style={{ flexDirection: 'row', gap: 28, height: H * 0.78, alignItems: 'center' }}>
                      {[0, 1, 2].map(idx => (
                        <Animated.View key={idx} style={{ width: 32, height: '100%', backgroundColor: idx === 1 ? '#FFD700' : ultPetData.color, borderRadius: 16, opacity: 0.9, transform: [{ scaleY: ultScaleAnim }] }} />
                      ))}
                    </View>
                  ) : (
                    <>
                      <Animated.View style={{ position: 'absolute', width: W * 0.75, height: W * 0.75, borderRadius: W * 0.375, borderWidth: 14, borderColor: ultPetData.color, transform: [{ scale: ultScaleAnim }] }} />
                      <Animated.View style={{ position: 'absolute', width: W * 0.5, height: W * 0.5, borderRadius: W * 0.25, borderWidth: 8, borderColor: '#FFD700', transform: [{ scale: ultScaleAnim }] }} />
                    </>
                  )}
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
                    </>
                  )}
                  <TouchableOpacity style={styles.primaryBtn} onPress={() => {
                    const nextLv = LEVELS.find(l => l.level === currentLevelObj.level + 1);
                    if (battleResult?.win && nextLv) startLevel(nextLv);
                    else startLevel(currentLevelObj);
                  }}>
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
      </ImageBackground>
    );
  }
  // 第3點 + 第15點：由下往上 S 型蜿蜒闖關地圖（第1關在最底部）
  const reversedLevels = [...LEVELS].reverse();

  return (
    <ImageBackground source={ASSETS.map_bg} style={styles.fullScreen} resizeMode="cover">
      <SafeAreaView style={styles.lobbySafe}>
        {/* 頂部狀態列：頭像(第13點) + 簽到(第5點) + 好友任務(第9點) + 客服(第8點) + 喇叭(第1點) */}
        <View style={styles.topHud}>
          <TouchableOpacity style={[styles.avatarWrap, { borderColor: vipInfo.color }]} onPress={() => { playSfx('click'); setShowAvatarModal(true); }}>
            <Image source={ASSETS[avatarId] || ASSETS.cat_neon} style={styles.avatarImg} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.hudNick} numberOfLines={1}>
              {account?.nickname || '星際獵人'} · <Text style={{ color: vipInfo.color }}>{vipInfo.name}</Text>
            </Text>
            <Text style={styles.hudCoins}>🪙 {coins.toLocaleString()} {vipInfo.adFree ? '🛡️免廣告' : ''}</Text>
          </View>
          <TouchableOpacity style={styles.hudIconBtn} onPress={() => { playSfx('click'); setShowDailyModal(true); }}>
            <Text style={styles.hudIconTxt}>📅簽到</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.hudIconBtn, { backgroundColor: '#7C3AED' }]} onPress={() => { playSfx('click'); setShowSocialModal(true); }}>
            <Text style={styles.hudIconTxt}>👥任務</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.hudIconBtn, { backgroundColor: '#0284C7' }]} onPress={() => { playSfx('click'); setShowSupportModal(true); }}>
            <Text style={styles.hudIconTxt}>🎧客服</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.muteBtn} onPress={() => setMuted(!muted)}>
            <Text style={{ fontSize: 16 }}>{muted ? '🔇' : '🔊'}</Text>
          </TouchableOpacity>
        </View>

        {/* 分頁1：由下往上 S 型星軌地圖 */}
        {activeTab === 'map' && (
          <ScrollView
            ref={mapScrollRef}
            contentContainerStyle={styles.windingScroll}
            onContentSizeChange={() => mapScrollRef.current?.scrollToEnd({ animated: false })}
          >
            <Text style={styles.sectionBanner}>🌌 星際天梯征途（由下往上滑動 · 已解鎖第 {unlockedLevel} 關）</Text>
            {reversedLevels.map((lv, idx) => {
              const isUnlocked = lv.level <= unlockedLevel;
              const isCurrent = lv.level === unlockedLevel;
              const stars = levelStars[lv.level] || 0;
              const waveX = Math.sin(lv.level * 0.85) * (W * 0.26);
              const friendHere = friends.find(f => f.level === lv.level);

              return (
                <View key={lv.level} style={styles.windingRow}>
                  {idx < reversedLevels.length - 1 && (
                    <View style={[styles.windingConnector, { transform: [{ translateX: waveX * 0.5 }] }]} />
                  )}
                  <View style={{ marginLeft: waveX * 1.6, alignItems: 'center', zIndex: 10 }}>
                    {friendHere && (
                      <View style={styles.mapFriendBadge}>
                        <Image source={ASSETS[friendHere.avatar]} style={styles.mapFriendImg} />
                        <Text style={styles.mapFriendName}>{friendHere.name}</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      disabled={!isUnlocked}
                      onPress={() => startLevel(lv)}
                      style={[
                        styles.windingNode,
                        isUnlocked ? styles.nodeUnlocked : styles.nodeLocked,
                        lv.isBoss && styles.nodeBoss,
                        isCurrent && styles.nodeCurrentGlow,
                      ]}
                    >
                      <Text style={styles.nodeNum}>{lv.isBoss ? `👑${lv.level}` : lv.level}</Text>
                      <Text style={styles.nodeStars}>{isUnlocked ? (stars > 0 ? '⭐'.repeat(stars) : '出戰') : '🔒'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* 分頁2：神獸圖鑑（含二次確認與鬼滅風動態換膚） */}
        {activeTab === 'pets' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <Text style={styles.sectionBanner}>🐉 13 隻神獸圖鑑與 37 款皮膚（點選切換需二次確認）</Text>
            {PETS.map((pet) => {
              const isOwned = ownedPets.includes(pet.id);
              const eqSkin = equippedSkins[pet.id] || pet.skins[0].id;
              const rLabel = pet.rarity === 'mythic' ? '神話' : pet.rarity === 'rare' ? '稀有' : '普通';
              return (
                <View key={pet.id} style={[styles.petCard, { borderColor: pet.color }]}>
                  <Image source={ASSETS[eqSkin]} style={styles.petCardImg} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.petCardName, { color: pet.color }]}>[{rLabel}] {pet.name}</Text>
                      {isOwned && (
                        <TouchableOpacity
                          style={[styles.equipBadgeBtn, equippedPet === pet.id && styles.equippedTag]}
                          onPress={() => handleEquipPetWithConfirm(pet)}
                        >
                          <Text style={styles.equipBadgeTxt}>{equippedPet === pet.id ? '✓ 出戰中' : '設為出戰'}</Text>
                        </TouchableOpacity>
                      )}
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
                            <TouchableOpacity key={sk.id} style={[styles.skinChip, isEq && styles.skinChipEq]} onPress={() => handleBuyOrEquipSkin(pet, sk)}>
                              <Text style={styles.skinChipText}>{isEq ? `✓ ${sk.name}` : hasSk ? sk.name : `${sk.name}(${sk.price}🪙)`}</Text>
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

        {/* 分頁3：神魔星際召喚祭壇 */}
        {activeTab === 'gacha' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <View style={styles.gachaHero}>
              <Animated.Image source={ASSETS.qilin_god} style={[styles.gachaHeroImg, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.gachaTitle}>✨ 神魔星際召喚祭壇 ✨</Text>
              <Text style={styles.gachaSub}>神魔之塔級量子封印陣！有機會直接獲得【星際麒麟 / 魔神雷狼】及稀有皮膚！</Text>
              <Text style={styles.pityText}>距離神話保底還差：{20 - gachaPity} 抽</Text>
              <View style={styles.rowGap}>
                <TouchableOpacity style={styles.gachaBtn1} onPress={() => handleGachaPull(1)}>
                  <Text style={styles.gachaBtnText}>單抽召喚 (300 🪙)</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.gachaBtn10} onPress={() => handleGachaPull(10)}>
                  <Text style={styles.gachaBtnText}>十連召喚 (2700 🪙)</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}

        {/* 分頁4：第10點「商店」（銅銀金VIP $48/$108/$388 + 6款道具 + 原有金幣禮包） */}
        {activeTab === 'shop' && (
          <ScrollView contentContainerStyle={styles.tabScroll}>
            <Text style={styles.sectionBanner}>👑 VIP 尊榮特權卡（全部永久免廣告＋每日領金幣）</Text>
            {VIP_CARDS.map((card) => (
              <View key={card.id} style={[styles.vipTierCard, { borderColor: card.color }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.vipTitle, { color: card.color }]}>{card.name} · HK${card.hk}</Text>
                  <Text style={styles.vipPerk}>{card.perk}</Text>
                </View>
                <TouchableOpacity style={[styles.hkBtn, { backgroundColor: card.color }]} onPress={() => handleBuyVipCard(card)}>
                  <Text style={[styles.hkBtnText, { color: '#050A1E' }]}>{vipTier === card.id ? '已開通' : `HK$${card.hk}`}</Text>
                </TouchableOpacity>
              </View>
            ))}

            <Text style={styles.sectionBanner}>🎒 戰鬥道具商店（含 3 款全新強力道具）</Text>
            <View style={styles.shopGrid}>
              {SHOP_ITEMS.map((it) => (
                <TouchableOpacity key={it.key} style={styles.shopCard} onPress={() => handleBuyShopItem(it)}>
                  <Text style={{ fontSize: 24 }}>{it.icon}</Text>
                  <Text style={styles.shopCoins}>{it.name}</Text>
                  <Text style={styles.shopLabel} numberOfLines={1}>{it.desc}</Text>
                  <View style={[styles.hkBtn, { marginTop: 6 }]}>
                    <Text style={styles.hkBtnText}>🪙 {it.price}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionBanner}>💎 星際金幣儲值中心（保留原有禮包）</Text>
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

        {/* 分頁5：排行榜 */}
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
            {[
              { name: '星際霸主·龍傲天', vip: '金卡 VIP 至尊', pet: 'qilin_god', val: rankTab === 'stars' ? '150 ⭐' : '戰力 98,500' },
              { name: '九龍雷神HK', vip: '金卡 VIP 至尊', pet: 'wolf_mecha', val: rankTab === 'stars' ? '142 ⭐' : '戰力 89,200' },
              { name: '幻影貓女俠', vip: '銀卡 VIP 領主', pet: 'fox_spirit', val: rankTab === 'stars' ? '128 ⭐' : '戰力 74,600' },
              { name: `${account?.nickname || '我'} (本機)`, vip: vipInfo.name, pet: avatarId, val: rankTab === 'stars' ? `${Object.values(levelStars).reduce((a, b) => a + b, 0)} ⭐` : `戰力 ${ownedPets.length * 4200 + ownedSkins.length * 1500}` }
            ].map((row, i) => (
              <View key={i} style={styles.rankRow}>
                <Text style={styles.rankNum}>#{i + 1}</Text>
                <Image source={ASSETS[row.pet] || ASSETS.cat_neon} style={styles.rankAvatar} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.rankName}>{row.name}</Text>
                  <Text style={styles.rankVip}>{row.vip}</Text>
                </View>
                <Text style={styles.rankVal}>{row.val}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* 第2點：鬼滅風霓虹流光動態換膚展示全螢幕特效 */}
        <Modal visible={!!skinShowcase} transparent animationType="fade">
          <View style={styles.showcaseBackdrop}>
            <Animated.View style={[styles.showcaseRing, { borderColor: skinShowcase?.pet.color || '#00F5D4', transform: [{ rotate: spinDeg }] }]} />
            <Animated.Image
              source={skinShowcase ? ASSETS[skinShowcase.skin.id] : ASSETS.cat_neon}
              style={[styles.showcaseImg, { borderColor: skinShowcase?.pet.color || '#FF007F', transform: [{ scale: pulseAnim }] }]}
            />
            <Text style={styles.showcaseTag}>✨ SKIN AWAKENING · 造型覺醒 ✨</Text>
            <Text style={[styles.showcaseName, { color: skinShowcase?.pet.color || '#FFD700' }]}>
              {skinShowcase?.pet.name} · {skinShowcase?.skin.name}
            </Text>
            <TouchableOpacity style={[styles.primaryBtn, { width: '70%', marginTop: 20 }]} onPress={() => setSkinShowcase(null)}>
              <Text style={styles.primaryBtnText}>帥氣出戰</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* 第11點：神魔之塔風格科幻抽卡動畫彈窗 */}
        <Modal visible={!!gachaResultModal} transparent animationType="fade">
          <View style={styles.showcaseBackdrop}>
            {gachaPhase === 'summoning' ? (
              <View style={{ alignItems: 'center' }}>
                <Animated.View style={[styles.gachaSealOuter, { transform: [{ rotate: spinDeg }] }]} />
                <Animated.View style={[styles.gachaSealInner, { transform: [{ rotate: revSpinDeg }] }]} />
                <Animated.Image source={ASSETS.qilin_god} style={[styles.gachaSealCore, { transform: [{ scale: pulseAnim }] }]} />
                <Text style={styles.gachaSealText}>⚡ 星際封印陣能量聚攏中... ⚡</Text>
              </View>
            ) : (
              <View style={styles.resultCard}>
                <Text style={styles.resultTitle}>✨ 神魔封印解放結果 ✨</Text>
                <ScrollView contentContainerStyle={styles.gachaGridWrap} style={{ maxHeight: 330, width: '100%' }}>
                  {gachaResultModal?.map((item, idx) => (
                    <View key={idx} style={[styles.gachaCardSlot, item.rarity === 'mythic' && { borderColor: '#FFD700', borderWidth: 2 }]}>
                      <Image source={ASSETS[item.img]} style={styles.gachaCardImg} />
                      <Text style={styles.gachaCardTxt} numberOfLines={2}>{item.title}</Text>
                    </View>
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => { setGachaResultModal(null); setGachaPhase(null); }}>
                  <Text style={styles.primaryBtnText}>全部收入圖鑑</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Modal>

        {/* 第5點：1至30日簽到獎勵彈窗 */}
        <Modal visible={showDailyModal} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={[styles.resultCard, { maxHeight: H * 0.8 }]}>
              <Text style={styles.resultTitle}>📅 30 日星際簽到補給站</Text>
              <Text style={{ color: '#00F5D4', fontSize: 12, marginBottom: 10 }}>目前已累計簽到：{checkInDay} / 30 日</Text>
              <ScrollView contentContainerStyle={styles.dailyGrid} style={{ width: '100%', maxHeight: 320 }}>
                {DAILY_30_REWARDS.map((r) => {
                  const claimed = r.day <= checkInDay;
                  return (
                    <View key={r.day} style={[styles.dailyCell, claimed && styles.dailyCellClaimed]}>
                      <Text style={styles.dailyDayTxt}>第{r.day}日</Text>
                      <Text style={{ fontSize: 16 }}>{claimed ? '✅' : r.icon}</Text>
                      <Text style={styles.dailyRewardTxt} numberOfLines={1}>{r.label}</Text>
                    </View>
                  );
                })}
              </ScrollView>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleClaimDaily30}>
                <Text style={styles.primaryBtnText}>立即領取今日獎勵</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.guestBtn} onPress={() => setShowDailyModal(false)}>
                <Text style={styles.guestBtnText}>關閉視窗</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 第9點：好友系統 ＋ 每日任務彈窗 */}
        <Modal visible={showSocialModal} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={[styles.resultCard, { maxHeight: H * 0.8 }]}>
              <View style={styles.rowGap}>
                <TouchableOpacity style={[styles.segBtn, socialSubTab === 'tasks' && styles.segBtnActive]} onPress={() => setSocialSubTab('tasks')}>
                  <Text style={styles.segText}>📋 每日任務</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.segBtn, socialSubTab === 'friends' && styles.segBtnActive]} onPress={() => setSocialSubTab('friends')}>
                  <Text style={styles.segText}>👥 星際好友</Text>
                </TouchableOpacity>
              </View>
              {socialSubTab === 'tasks' ? (
                <ScrollView style={{ width: '100%', maxHeight: 300 }}>
                  {[
                    { id: 't1', title: '消除 60 隻神獸方塊', cur: taskProgress.matchCount || 0, goal: 60, reward: 400 },
                    { id: 't2', title: '戰鬥中發動 2 次神獸奧義', cur: taskProgress.ultCount || 0, goal: 2, reward: 600 },
                    { id: 't3', title: '進行 1 次星際召喚抽卡', cur: taskProgress.gachaCount || 0, goal: 1, reward: 500 },
                  ].map((t) => {
                    const done = t.cur >= t.goal;
                    const isClaimed = taskProgress.claimed?.[t.id];
                    return (
                      <View key={t.id} style={styles.taskRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>{t.title}</Text>
                          <Text style={{ color: '#00F5D4', fontSize: 11, marginTop: 2 }}>進度：{Math.min(t.cur, t.goal)} / {t.goal}（獎勵 {t.reward} 🪙）</Text>
                        </View>
                        <TouchableOpacity
                          disabled={!done || isClaimed}
                          style={[styles.hkBtn, (!done || isClaimed) && { backgroundColor: '#475569' }]}
                          onPress={async () => {
                            playSfx('win');
                            const nextCoins = coins + t.reward;
                            const nextTp = { ...taskProgress, claimed: { ...taskProgress.claimed, [t.id]: true } };
                            setCoins(nextCoins);
                            setTaskProgress(nextTp);
                            await persistSave({ coins: nextCoins, taskProgress: nextTp });
                          }}
                        >
                          <Text style={styles.hkBtnText}>{isClaimed ? '已領取' : done ? '領取' : '進行中'}</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </ScrollView>
              ) : (
                <View style={{ width: '100%' }}>
                  <View style={styles.rowGap}>
                    <TextInput style={[styles.inputBox, { flex: 1, marginBottom: 0 }]} placeholder="輸入好友 ID（如 HK9988）" placeholderTextColor="#8892B0" value={friendSearchId} onChangeText={setFriendSearchId} />
                    <TouchableOpacity
                      style={[styles.hkBtn, { justifyContent: 'center' }]}
                      onPress={() => {
                        if (!friendSearchId.trim()) return;
                        playSfx('click');
                        const nextF = [...friends, { id: friendSearchId.trim().toUpperCase(), name: `星際戰友_${friendSearchId.slice(-3)}`, level: 12, avatar: 'dragon_gold', sentToday: false }];
                        setFriends(nextF);
                        setFriendSearchId('');
                        persistSave({ friends: nextF });
                        Alert.alert('好友添加成功', '已成功加入星際好友列表！');
                      }}
                    >
                      <Text style={styles.hkBtnText}>+加好友</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView style={{ maxHeight: 240 }}>
                    {friends.map((f, idx) => (
                      <View key={f.id} style={styles.taskRow}>
                        <Image source={ASSETS[f.avatar] || ASSETS.cat_neon} style={styles.rankAvatar} />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 13 }}>{f.name} ({f.id})</Text>
                          <Text style={{ color: '#00F5D4', fontSize: 11 }}>目前進度：第 {f.level} 關</Text>
                        </View>
                        <TouchableOpacity
                          style={[styles.hkBtn, f.sentToday && { backgroundColor: '#475569' }]}
                          onPress={() => {
                            if (f.sentToday) return;
                            playSfx('win');
                            const nextF = friends.map((item, i) => i === idx ? { ...item, sentToday: true } : item);
                            setFriends(nextF);
                            setCoins(c => c + 100);
                            persistSave({ friends: nextF, coins: coins + 100 });
                            Alert.alert('互贈成功', `已贈送體力給【${f.name}】並獲得回禮 +100 金幣！`);
                          }}
                        >
                          <Text style={styles.hkBtnText}>{f.sentToday ? '已互贈' : '🎁送禮'}</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}
              <TouchableOpacity style={styles.guestBtn} onPress={() => setShowSocialModal(false)}>
                <Text style={styles.guestBtnText}>關閉</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 第13點：玩家頭像更換彈窗 */}
        <Modal visible={showAvatarModal} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={[styles.resultCard, { maxHeight: H * 0.75 }]}>
              <Text style={styles.resultTitle}>🖼️ 選擇專屬星際頭像</Text>
              <ScrollView contentContainerStyle={styles.dailyGrid} style={{ maxHeight: 280 }}>
                {Object.keys(ASSETS).filter(k => !k.endsWith('_bg')).map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={[styles.avatarChoice, avatarId === key && { borderColor: '#FFD700', borderWidth: 3 }]}
                    onPress={async () => {
                      playSfx('click');
                      setAvatarId(key);
                      await persistSave({ avatarId: key });
                      setShowAvatarModal(false);
                    }}
                  >
                    <Image source={ASSETS[key]} style={styles.avatarChoiceImg} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.guestBtn} onPress={() => setShowAvatarModal(false)}>
                <Text style={styles.guestBtnText}>取消</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 第8點：補回客服中心彈窗 */}
        <Modal visible={showSupportModal} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>🎧 波貓星際客服中心</Text>
              <Text style={{ color: '#CBD5E1', fontSize: 12, textAlign: 'center', marginBottom: 10 }}>
                您的玩家 ID：{account?.id || 'HK8888'}{'\n'}遇到儲值未到帳、進度問題或建議請隨時留言！
              </Text>
              <TextInput
                style={[styles.inputBox, { width: '100%', height: 90, textAlignVertical: 'top' }]}
                placeholder="請輸入您遇到的問題或寶貴建議..."
                placeholderTextColor="#8892B0"
                multiline
                value={supportText}
                onChangeText={setSupportText}
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  playSfx('win');
                  setSupportText('');
                  setShowSupportModal(false);
                  Alert.alert('已提交至客服團隊', '感謝您的回報，專員將於 24 小時內為您處理！');
                }}
              >
                <Text style={styles.primaryBtnText}>送出客服回報</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.guestBtn} onPress={() => setShowSupportModal(false)}>
                <Text style={styles.guestBtnText}>關閉客服視窗</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* 底部導航欄 */}
        <View style={styles.bottomNav}>
          {[
            { key: 'map', icon: '🗺️', label: '闖關' },
            { key: 'pets', icon: '🐉', label: '神獸' },
            { key: 'gacha', icon: '🔮', label: '抽卡' },
            { key: 'shop', icon: '🏪', label: '商店' },
            { key: 'rank', icon: '🏆', label: '排行' }
          ].map((tab) => (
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
  scifiLoadingMask: { flex: 1, backgroundColor: 'rgba(6,8,28,0.52)', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 70 },
  meteor: { position: 'absolute', top: 60, width: 140, height: 3, backgroundColor: '#00F5D4', borderRadius: 2, opacity: 0.9 },
  quantumCoreWrap: { width: 220, height: 220, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  quantumRingOuter: { position: 'absolute', width: 210, height: 210, borderRadius: 105, borderWidth: 2, borderColor: '#00F5D4', borderStyle: 'dashed' },
  quantumRingInner: { position: 'absolute', width: 170, height: 170, borderRadius: 85, borderWidth: 2.5, borderColor: '#FF6B9D' },
  quantumCoreImg: { width: 132, height: 132, borderRadius: 66, borderWidth: 2, borderColor: '#FFD700' },
  loadingOverlay: { width: '100%', alignItems: 'center' },
  gameMainTitle: { fontSize: 34, fontWeight: '900', color: '#FFFFFF', textShadowColor: '#FF007F', textShadowRadius: 16 },
  gameSubTitle: { fontSize: 13, color: '#00F5D4', letterSpacing: 3, marginTop: 6, marginBottom: 22 },
  progressTrack: { width: '78%', height: 14, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#00F5D4' },
  progressFill: { height: '100%', backgroundColor: '#00F5D4' },
  loadingHint: { color: '#E0E6ED', fontSize: 12, marginTop: 10 },
  authContainer: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(5,10,30,0.68)' },
  authCard: { backgroundColor: '#111936', borderRadius: 20, padding: 22, borderWidth: 1.5, borderColor: '#00F5D4' },
  authTitle: { fontSize: 22, fontWeight: '800', color: '#FFF', textAlign: 'center' },
  authDesc: { fontSize: 12, color: '#A0AEC0', textAlign: 'center', marginTop: 4, marginBottom: 16 },
  rowGap: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#1C274C', alignItems: 'center' },
  segBtnActive: { backgroundColor: '#00B4D8' },
  segText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  miniPill: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
  miniPillActive: { borderColor: '#00F5D4', backgroundColor: 'rgba(0,245,212,0.15)' },
  miniPillText: { color: '#E2E8F0', fontSize: 12, fontWeight: '600' },
  inputBox: { backgroundColor: '#0A0F24', color: '#FFF', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 10, borderWidth: 1, borderColor: '#2D3748' },
  primaryBtn: { backgroundColor: '#00F5D4', paddingVertical: 13, borderRadius: 12, alignItems: 'center', marginTop: 6, width: '100%' },
  primaryBtnText: { color: '#050A1E', fontWeight: '900', fontSize: 15 },
  guestBtn: { paddingVertical: 10, alignItems: 'center', marginTop: 4 },
  guestBtnText: { color: '#94A3B8', fontSize: 13, textDecorationLine: 'underline' },
  starterContainer: { flex: 1, backgroundColor: 'rgba(5,10,30,0.78)', paddingTop: 20 },
  starterHeader: { fontSize: 24, fontWeight: '900', color: '#FFD700', textAlign: 'center' },
  starterSub: { fontSize: 12, color: '#CBD5E1', textAlign: 'center', marginTop: 4, marginBottom: 14 },
  starterList: { paddingHorizontal: 16, paddingBottom: 30 },
  starterCard: { flexDirection: 'row', backgroundColor: '#111936', borderRadius: 16, padding: 12, marginBottom: 14, borderWidth: 2, alignItems: 'center' },
  starterImg: { width: 92, height: 92, borderRadius: 14 },
  starterInfo: { flex: 1, marginLeft: 12 },
  starterName: { fontSize: 19, fontWeight: '900' },
  starterSkill: { fontSize: 13, color: '#FFF', fontWeight: '700', marginTop: 2 },
  starterDesc: { fontSize: 11, color: '#94A3B8', marginTop: 2, marginBottom: 8 },
  pickBtn: { paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  pickBtnText: { color: '#050A1E', fontWeight: '900', fontSize: 13 },
  lobbySafe: { flex: 1, backgroundColor: 'rgba(6,11,32,0.42)' },
  topHud: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(13,20,48,0.94)', paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 1, borderColor: '#00F5D4' },
  avatarWrap: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  hudNick: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  hudCoins: { color: '#FFD700', fontSize: 14, fontWeight: '900', marginTop: 2 },
  hudIconBtn: { backgroundColor: '#FF007F', paddingHorizontal: 7, paddingVertical: 6, borderRadius: 8, marginRight: 5 },
  hudIconTxt: { color: '#FFF', fontWeight: '800', fontSize: 11 },
  muteBtn: { backgroundColor: '#1E293B', padding: 6, borderRadius: 8 },
  sectionBanner: { color: '#00F5D4', fontSize: 14, fontWeight: '800', textAlign: 'center', marginVertical: 8, backgroundColor: 'rgba(10,15,36,0.82)', paddingVertical: 6, borderRadius: 8 },
  windingScroll: { paddingVertical: 16, paddingBottom: 100, alignItems: 'center' },
  windingRow: { width: W, alignItems: 'center', marginVertical: 8 },
  windingConnector: { position: 'absolute', bottom: -16, width: 6, height: 24, backgroundColor: 'rgba(0,245,212,0.55)', borderRadius: 3 },
  windingNode: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', borderWidth: 2.5 },
  nodeUnlocked: { backgroundColor: 'rgba(0,180,216,0.9)', borderColor: '#00F5D4' },
  nodeLocked: { backgroundColor: 'rgba(30,41,59,0.82)', borderColor: '#475569' },
  nodeBoss: { backgroundColor: 'rgba(220,38,38,0.94)', borderColor: '#FFD700', borderWidth: 3 },
  nodeCurrentGlow: { borderColor: '#FFD700', borderWidth: 3.5, transform: [{ scale: 1.08 }] },
  nodeNum: { color: '#FFF', fontWeight: '900', fontSize: 16 },
  nodeStars: { color: '#FFD700', fontSize: 10, marginTop: 2 },
  mapFriendBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.92)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, borderWidth: 1, borderColor: '#FF6B9D', marginBottom: 3 },
  mapFriendImg: { width: 18, height: 18, borderRadius: 9, marginRight: 4 },
  mapFriendName: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  tabScroll: { padding: 14, paddingBottom: 95 },
  petCard: { flexDirection: 'row', backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 16, padding: 12, marginBottom: 12, borderWidth: 1.5 },
  petCardImg: { width: 84, height: 84, borderRadius: 12 },
  petCardName: { fontSize: 16, fontWeight: '900' },
  equipBadgeBtn: { backgroundColor: '#334155', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  equippedTag: { backgroundColor: '#00F5D4' },
  equipBadgeTxt: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  petSkillText: { color: '#CBD5E1', fontSize: 11, marginVertical: 5 },
  unlockPetBtn: { paddingVertical: 8, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  unlockPetText: { color: '#050A1E', fontWeight: '900', fontSize: 13 },
  skinsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  skinChip: { backgroundColor: '#1E293B', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#475569' },
  skinChipEq: { borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.22)' },
  skinChipText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  gachaHero: { backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 2, borderColor: '#FF007F' },
  gachaHeroImg: { width: 165, height: 165, borderRadius: 24, borderWidth: 2, borderColor: '#FFD700' },
  gachaTitle: { fontSize: 22, fontWeight: '900', color: '#FFD700', marginTop: 14 },
  gachaSub: { fontSize: 12, color: '#E2E8F0', textAlign: 'center', marginTop: 6 },
  pityText: { fontSize: 13, color: '#00F5D4', fontWeight: '800', marginVertical: 12 },
  gachaBtn1: { flex: 1, backgroundColor: '#3B82F6', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  gachaBtn10: { flex: 1, backgroundColor: '#FF007F', paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  gachaBtnText: { color: '#FFF', fontWeight: '900', fontSize: 13 },
  vipTierCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.94)', borderRadius: 14, padding: 12, borderWidth: 1.5, marginBottom: 8 },
  vipTitle: { fontSize: 16, fontWeight: '900' },
  vipPerk: { color: '#E2E8F0', fontSize: 11, marginTop: 3 },
  shopGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  shopCard: { width: '48%', backgroundColor: 'rgba(15,23,42,0.92)', borderRadius: 16, padding: 12, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#00F5D4' },
  shopLabel: { color: '#94A3B8', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  shopCoins: { color: '#FFD700', fontSize: 16, fontWeight: '900', marginVertical: 4 },
  shopVip: { color: '#00F5D4', fontSize: 11, marginBottom: 6 },
  hkBtn: { backgroundColor: '#10B981', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  hkBtnText: { color: '#FFF', fontWeight: '900', fontSize: 13 },
  rankRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.92)', padding: 12, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  rankNum: { color: '#FFD700', fontSize: 18, fontWeight: '900', width: 36 },
  rankAvatar: { width: 46, height: 46, borderRadius: 12 },
  rankName: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  rankVip: { color: '#00F5D4', fontSize: 11 },
  rankVal: { color: '#FFD700', fontSize: 14, fontWeight: '900' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: '#0B1128', borderTopWidth: 1.5, borderColor: '#00F5D4', paddingVertical: 8 },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { fontSize: 20 },
  navLabel: { color: '#94A3B8', fontSize: 11, marginTop: 2, fontWeight: '700' },
  navLabelActive: { color: '#00F5D4', fontWeight: '900' },
  battleSafe: { flex: 1, backgroundColor: 'rgba(7,11,30,0.68)' },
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
  goalsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: 'rgba(17,25,54,0.9)', paddingVertical: 6, borderRadius: 12 },
  goalItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalIcon: { width: 26, height: 26, borderRadius: 6 },
  goalEmoji: { fontSize: 20 },
  goalText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
  muteMiniBtn: { position: 'absolute', right: 10 },
  ultBarCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(17,25,54,0.92)', padding: 8, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155' },
  ultBarReady: { borderColor: '#FFD700', backgroundColor: '#2A1F0D' },
  ultAvatar: { width: 46, height: 46, borderRadius: 12 },
  ultHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  ultPetTitle: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  ultPctText: { color: '#FFD700', fontWeight: '900', fontSize: 12 },
  manaTrack: { height: 10, backgroundColor: '#090D1E', borderRadius: 6, overflow: 'hidden' },
  manaFill: { height: '100%' },
  boardBox: { alignSelf: 'center', backgroundColor: 'rgba(15,23,42,0.92)', padding: 4, borderRadius: 14, borderWidth: 2, borderColor: '#00F5D4' },
  boardRow: { flexDirection: 'row' },
  tileCell: { width: TILE_SIZE, height: TILE_SIZE, margin: 1.5, borderRadius: 8, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  tileSelected: { borderWidth: 2.5, borderColor: '#FFD700', transform: [{ scale: 1.06 }] },
  tileImg: { width: '92%', height: '92%', borderRadius: 6 },
  obsWood: { borderWidth: 2, borderColor: '#D97706' },
  obsStone: { borderWidth: 2, borderColor: '#94A3B8' },
  obsIron: { borderWidth: 2.5, borderColor: '#38BDF8' },
  obsOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', alignItems: 'center' },
  obsLabel: { fontSize: 18 },
  hitBurstOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,215,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  spBadge: { position: 'absolute', bottom: 1, right: 1, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 6, paddingHorizontal: 2 },
  spText: { fontSize: 12 },
  toolsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  toolBtn: { backgroundColor: 'rgba(17,25,54,0.92)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  toolActive: { borderColor: '#FFD700', backgroundColor: '#2A1F0D' },
  toolIcon: { fontSize: 15 },
  toolName: { color: '#E2E8F0', fontSize: 10, fontWeight: '700', marginTop: 1 },
  ultCutinBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,8,24,0.82)', justifyContent: 'center', alignItems: 'center', zIndex: 50 },
  ultCutinBanner: { width: W - 24, flexDirection: 'row', backgroundColor: '#0F172A', borderRadius: 20, padding: 14, borderWidth: 2.5, alignItems: 'center' },
  ultCutinImg: { width: 105, height: 105, borderRadius: 16 },
  ultCutinTextBox: { flex: 1, marginLeft: 12 },
  ultCutinTag: { color: '#FFD700', fontSize: 11, fontWeight: '900' },
  ultCutinName: { fontSize: 22, fontWeight: '900', marginVertical: 2 },
  ultCutinDesc: { color: '#E2E8F0', fontSize: 12 },
  ultSlashFx: { color: '#FF6B9D', fontSize: 13, fontWeight: '900', marginTop: 6 },
  showcaseBackdrop: { flex: 1, backgroundColor: 'rgba(5,6,22,0.94)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  showcaseRing: { position: 'absolute', width: 290, height: 290, borderRadius: 145, borderWidth: 3, borderStyle: 'dashed' },
  showcaseImg: { width: 220, height: 220, borderRadius: 28, borderWidth: 3 },
  showcaseTag: { color: '#FFD700', fontSize: 14, fontWeight: '900', letterSpacing: 2, marginTop: 22 },
  showcaseName: { fontSize: 26, fontWeight: '900', marginTop: 6 },
  gachaSealOuter: { width: 220, height: 220, borderRadius: 110, borderWidth: 4, borderColor: '#00F5D4', borderStyle: 'dashed', position: 'absolute' },
  gachaSealInner: { width: 175, height: 175, borderRadius: 88, borderWidth: 3, borderColor: '#FF007F', position: 'absolute' },
  gachaSealCore: { width: 130, height: 130, borderRadius: 65, marginTop: 45 },
  gachaSealText: { color: '#FFD700', fontSize: 17, fontWeight: '900', marginTop: 65 },
  gachaGridWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  gachaCardSlot: { width: '30%', backgroundColor: '#1E293B', borderRadius: 12, padding: 6, alignItems: 'center', borderWidth: 1, borderColor: '#00F5D4' },
  gachaCardImg: { width: 64, height: 64, borderRadius: 10 },
  gachaCardTxt: { color: '#FFF', fontSize: 10, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  dailyGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  dailyCell: { width: '18%', backgroundColor: '#1E293B', borderRadius: 10, paddingVertical: 6, alignItems: 'center', borderWidth: 1, borderColor: '#475569' },
  dailyCellClaimed: { borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.2)' },
  dailyDayTxt: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
  dailyRewardTxt: { color: '#FFD700', fontSize: 9, fontWeight: '800', marginTop: 2 },
  taskRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', padding: 10, borderRadius: 12, marginBottom: 8 },
  avatarChoice: { width: '22%', aspectRatio: 1, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#475569' },
  avatarChoiceImg: { width: '100%', height: '100%' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(5,10,30,0.85)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  resultCard: { width: '100%', backgroundColor: '#111936', borderRadius: 22, padding: 20, alignItems: 'center', borderWidth: 2, borderColor: '#00F5D4' },
  resultTitle: { fontSize: 22, fontWeight: '900', color: '#FFD700', marginBottom: 8 },
  starRow: { fontSize: 32, marginVertical: 6 },
  rewardText: { color: '#00F5D4', fontSize: 16, fontWeight: '800', marginBottom: 10 },
});
