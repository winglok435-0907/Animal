import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal,
  Animated, Dimensions, SafeAreaView, StatusBar, Platform, Image
} from 'react-native';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SW, height: SH } = Dimensions.get('window');
const BOARD_SIZE = 7;
const CELL_SIZE = Math.floor((SW - 44) / BOARD_SIZE);

const ANIMALS = [
  { id: 'cat', emoji: '🐱', name: '星際喵', color: '#FF4081', glow: 'rgba(255,64,129,0.55)', fxName: '霓虹喵爪光波' },
  { id: 'bear', emoji: '🐻', name: '巨熊戰神', color: '#FFB300', glow: 'rgba(255,179,0,0.55)', fxName: '震地狂熊衝擊' },
  { id: 'fox', emoji: '🦊', name: '幻影妖狐', color: '#FF6E40', glow: 'rgba(255,110,64,0.55)', fxName: '量子狐火連擊' },
  { id: 'wolf', emoji: '🐺', name: '雷電銀狼', color: '#00E5FF', glow: 'rgba(0,229,255,0.55)', fxName: '極光電弧斬' },
  { id: 'dragon', emoji: '🐉', name: '深淵青龍', color: '#00E676', glow: 'rgba(0,230,118,0.55)', fxName: '星辰龍息爆破' },
];

const PETS_DATA = [
  {
    id: 'bear', name: '巨熊戰神', rarity: '神寵', tagColor: '#FFD700',
    desc: '消除巨熊時觸發震盪波，額外炸開周圍方塊',
    skins: [
      { id: 'bear_base', name: '荒野狂熊（原版）', emoji: '🐻', price: 0, aura: '#FFB300', frame: '#FF8F00' },
      { id: 'bear_kungfu', name: '太極功夫宗師', emoji: '🐼', price: 300, aura: '#00E676', frame: '#00C853' },
      { id: 'bear_rock', name: '烈焰重金屬鼓手', emoji: '🎸', price: 600, aura: '#FF1744', frame: '#D50000' },
    ]
  },
  {
    id: 'cat', name: '賽博星際喵', rarity: '稀有', tagColor: '#FF4081',
    desc: '消除貓咪時發射雷射光束，分數加成 +20%',
    skins: [
      { id: 'cat_base', name: '霓虹機甲喵', emoji: '🐱', price: 0, aura: '#FF4081', frame: '#C51162' },
      { id: 'cat_cyber', name: '量子幽靈貓', emoji: '😼', price: 450, aura: '#E040FB', frame: '#AA00FF' },
    ]
  },
  {
    id: 'dragon', name: '星際青龍神獸', rarity: '神寵', tagColor: '#00E5FF',
    desc: '開局自動在棋盤生成 1 顆彩虹能量球',
    skins: [
      { id: 'dragon_base', name: '深淵晶體龍', emoji: '🐉', price: 800, aura: '#00E5FF', frame: '#00B8D4' },
      { id: 'dragon_gold', name: '聖光黃金龍皇', emoji: '🐲', price: 1200, aura: '#FFD700', frame: '#FFAB00' },
    ]
  }
];

const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  level: i + 1,
  title: i < 5 ? '星際海島' : i < 12 ? '紫藤光林' : '賽博神殿',
  target: 18 + i * 4,
  moves: Math.max(14, 24 - Math.floor(i / 3)),
  reward: 100 + i * 25,
}));

const CHECKIN_REWARDS = [
  { day: 1, label: '第1天', reward: '150 金幣', coins: 150, icon: '🪙' },
  { day: 2, label: '第2天', reward: '敲碎錘 x2', tool: 'hammer', count: 2, icon: '🔨' },
  { day: 3, label: '第3天', reward: '300 金幣', coins: 300, icon: '💰' },
  { day: 4, label: '第4天', reward: '核能炸彈 x2', tool: 'bomb', count: 2, icon: '💣' },
  { day: 5, label: '第5天', reward: '500 金幣', coins: 500, icon: '💎' },
  { day: 6, label: '第6天', reward: '彩虹球 x2', tool: 'rainbow', count: 2, icon: '🌈' },
  { day: 7, label: '第7天', reward: '神獸大禮包 1000幣', coins: 1000, icon: '👑' },
];

const SOUND_FILES = {
  bgm: require('./assets/bgm.wav'),
  boom: require('./assets/boom.wav'),
  wood: require('./assets/wood.wav'),
  win: require('./assets/win.wav'),
};
const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: (i * 41) % Math.floor(SW - 16),
  size: 4 + (i % 4) * 3,
  color: i % 3 === 0 ? '#FFD700' : i % 3 === 1 ? '#00E5FF' : '#FF4081',
  duration: 3800 + (i % 5) * 900,
  delay: (i * 230) % 2500,
}));

export default function App() {
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [tab, setTab] = useState('map');
  const [soundOn, setSoundOn] = useState(true);
  const [coins, setCoins] = useState(600);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [ownedPets, setOwnedPets] = useState(['bear', 'cat']);
  const [ownedSkins, setOwnedSkins] = useState(['bear_base', 'cat_base']);
  const [activePet, setActivePet] = useState('bear');
  const [activeSkin, setActiveSkin] = useState('bear_base');
  const [tools, setTools] = useState({ hammer: 2, bomb: 2, rainbow: 1 });
  const [checkinDay, setCheckinDay] = useState(0);
  const [checkedToday, setCheckedToday] = useState(false);

  const [currentLevel, setCurrentLevel] = useState(1);
  const [board, setBoard] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [movesLeft, setMovesLeft] = useState(20);
  const [collected, setCollected] = useState(0);
  const [comboFx, setComboFx] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const [winModal, setWinModal] = useState(false);
  const [loseModal, setLoseModal] = useState(false);
  const [showcaseItem, setShowcaseItem] = useState(null);

  const bgmRef = useRef(null);
  const floatAnims = useRef(PARTICLES.map(() => new Animated.Value(0))).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const cardFlipAnim = useRef(new Animated.Value(0)).current;
  const gachaScale = useRef(new Animated.Value(0.2)).current;
  const breatheAnim = useRef(new Animated.Value(1)).current;
  const fxScale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const timer = setInterval(() => {
      setLoadProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(() => setLoading(false), 350);
          return 100;
        }
        return p + 5;
      });
    }, 90);

    floatAnims.forEach((anim, idx) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(PARTICLES[idx].delay),
          Animated.timing(anim, { toValue: 1, duration: PARTICLES[idx].duration, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    });

    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 6000, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, { toValue: 1.07, duration: 1400, useNativeDriver: true }),
        Animated.timing(breatheAnim, { toValue: 0.97, duration: 1400, useNativeDriver: true }),
      ])
    ).start();

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        if (!bgmRef.current) {
          const { sound } = await Audio.Sound.createAsync(SOUND_FILES.bgm, { isLooping: true, volume: 0.45 });
          bgmRef.current = sound;
          if (mounted && soundOn) await sound.playAsync();
        } else {
          if (soundOn) await bgmRef.current.playAsync();
          else await bgmRef.current.pauseAsync();
        }
      } catch (e) {}
    };
    setupAudio();
    return () => { mounted = false; };
  }, [soundOn]);

  const playSfx = async (type, pitchRate = 1.0) => {
    if (!soundOn) return;
    try {
      const file = SOUND_FILES[type] || SOUND_FILES.wood;
      const { sound } = await Audio.Sound.createAsync(file, { shouldPlay: true, volume: 0.9, rate: pitchRate });
      sound.setOnPlaybackStatusUpdate((st) => {
        if (st.didJustFinish) sound.unloadAsync().catch(() => {});
      });
    } catch (e) {}
  };

  const triggerAnimalEffect = (animalObj, count) => {
    const rates = { cat: 1.35, bear: 0.72, fox: 1.18, wolf: 1.05, dragon: 0.85 };
    playSfx(count >= 4 ? 'boom' : 'wood', rates[animalObj.id] || 1.0);
    setComboFx({ ...animalObj, count });
    fxScale.setValue(0.4);
    Animated.spring(fxScale, { toValue: 1.15, friction: 4, useNativeDriver: true }).start(() => {
      setTimeout(() => setComboFx(null), 750);
    });
  };

  const createCleanBoard = () => {
    const grid = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      const row = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        let choices = [...ANIMALS];
        if (c >= 2 && row[c - 1].id === row[c - 2].id) {
          choices = choices.filter((a) => a.id !== row[c - 1].id);
        }
        if (r >= 2 && grid[r - 1][c].id === grid[r - 2][c].id) {
          choices = choices.filter((a) => a.id !== grid[r - 1][c].id);
        }
        const pick = choices[Math.floor(Math.random() * choices.length)];
        row.push({ ...pick, uid: `${r}-${c}-${Math.random()}` });
      }
      grid.push(row);
    }
    return grid;
  };

  const findMatches = (grid) => {
    const matched = new Set();
    let mainAnimal = null;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE - 2; c++) {
        const a = grid[r][c];
        if (a && grid[r][c + 1]?.id === a.id && grid[r][c + 2]?.id === a.id) {
          matched.add(`${r},${c}`);
          matched.add(`${r},${c + 1}`);
          matched.add(`${r},${c + 2}`);
          mainAnimal = a;
        }
      }
    }
    for (let c = 0; c < BOARD_SIZE; c++) {
      for (let r = 0; r < BOARD_SIZE - 2; r++) {
        const a = grid[r][c];
        if (a && grid[r + 1][c]?.id === a.id && grid[r + 2][c]?.id === a.id) {
          matched.add(`${r},${c}`);
          matched.add(`${r + 1},${c}`);
          matched.add(`${r + 2},${c}`);
          mainAnimal = a;
        }
      }
    }
    return { matched, mainAnimal };
  };

  const resolveBoard = (initialGrid, currentScore, movesRemaining) => {
    let grid = initialGrid.map((row) => [...row]);
    let totalGain = 0;
    let lastAnimal = null;

    while (true) {
      const { matched, mainAnimal } = findMatches(grid);
      if (matched.size === 0) break;
      totalGain += matched.size;
      lastAnimal = mainAnimal;

      matched.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        grid[r][c] = null;
      });

      for (let c = 0; c < BOARD_SIZE; c++) {
        const colItems = [];
        for (let r = BOARD_SIZE - 1; r >= 0; r--) {
          if (grid[r][c]) colItems.push(grid[r][c]);
        }
        while (colItems.length < BOARD_SIZE) {
          const pick = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
          colItems.push({ ...pick, uid: `new-${Math.random()}` });
        }
        for (let r = BOARD_SIZE - 1; r >= 0; r--) {
          grid[r][c] = colItems[BOARD_SIZE - 1 - r];
        }
      }
    }

    setBoard(grid);
    if (totalGain > 0 && lastAnimal) {
      triggerAnimalEffect(lastAnimal, totalGain);
    }

    const nextCollected = currentScore + totalGain;
    setCollected(nextCollected);
    const cfg = LEVELS[currentLevel - 1] || LEVELS[0];

    if (nextCollected >= cfg.target) {
      playSfx('win', 1.0);
      setCoins((prev) => prev + cfg.reward);
      if (currentLevel >= unlockedLevel && currentLevel < LEVELS.length) {
        setUnlockedLevel(currentLevel + 1);
      }
      setWinModal(true);
    } else if (movesRemaining <= 0) {
      setLoseModal(true);
    }
  };

  const startLevel = (lv) => {
    const cfg = LEVELS[lv - 1] || LEVELS[0];
    const fresh = createCleanBoard();
    setCurrentLevel(lv);
    setBoard(fresh);
    setMovesLeft(cfg.moves);
    setCollected(0);
    setSelectedCell(null);
    setActiveTool(null);
    setWinModal(false);
    setLoseModal(false);
    setTab('game');
    playSfx('wood', 1.2);
  };

  const handleCellPress = (r, c) => {
    if (winModal || loseModal || !board[r] || !board[r][c]) return;

    if (activeTool) {
      let grid = board.map((row) => [...row]);
      let cleared = 0;
      const targetAnimal = grid[r][c];
      if (activeTool === 'hammer') {
        grid[r][c] = null;
        cleared = 1;
      } else if (activeTool === 'bomb') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (grid[r + dr]?.[c + dc]) {
              grid[r + dr][c + dc] = null;
              cleared++;
            }
          }
        }
      } else if (activeTool === 'rainbow') {
        for (let rr = 0; rr < BOARD_SIZE; rr++) {
          for (let cc = 0; cc < BOARD_SIZE; cc++) {
            if (grid[rr][cc]?.id === targetAnimal.id) {
              grid[rr][cc] = null;
              cleared++;
            }
          }
        }
      }
      setTools((prev) => ({ ...prev, [activeTool]: Math.max(0, prev[activeTool] - 1) }));
      setActiveTool(null);
      playSfx('boom', 0.9);
      for (let col = 0; col < BOARD_SIZE; col++) {
        const items = [];
        for (let row = BOARD_SIZE - 1; row >= 0; row--) if (grid[row][col]) items.push(grid[row][col]);
        while (items.length < BOARD_SIZE) {
          const pick = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
          items.push({ ...pick, uid: `t-${Math.random()}` });
        }
        for (let row = BOARD_SIZE - 1; row >= 0; row--) grid[row][col] = items[BOARD_SIZE - 1 - row];
      }
      resolveBoard(grid, collected + cleared, movesLeft);
      return;
    }

    if (!selectedCell) {
      setSelectedCell({ r, c });
      playSfx('wood', 1.4);
      return;
    }

    const dr = Math.abs(selectedCell.r - r);
        const dc = Math.abs(selectedCell.c - c);
    if (dr + dc !== 1) {
      setSelectedCell({ r, c });
      playSfx('wood', 1.4);
      return;
    }

    const swapped = board.map((row) => [...row]);
    const temp = swapped[selectedCell.r][selectedCell.c];
    swapped[selectedCell.r][selectedCell.c] = swapped[r][c];
    swapped[r][c] = temp;
    setSelectedCell(null);

    const { matched } = findMatches(swapped);
    if (matched.size > 0) {
      const nextMoves = movesLeft - 1;
      setMovesLeft(nextMoves);
      resolveBoard(swapped, collected, nextMoves);
    } else {
      playSfx('wood', 0.6);
    }
  };

  const triggerGachaModal = (pet, skin) => {
    setShowcaseItem({ pet, skin });
    gachaScale.setValue(0.15);
    playSfx('win', 1.15);
    Animated.spring(gachaScale, { toValue: 1, friction: 5, tension: 65, useNativeDriver: true }).start();
  };

  const handleSelectOrBuySkin = (pet, skin) => {
    if (ownedSkins.includes(skin.id)) {
      setActivePet(pet.id);
      setActiveSkin(skin.id);
      cardFlipAnim.setValue(0);
      Animated.timing(cardFlipAnim, { toValue: 1, duration: 550, useNativeDriver: true }).start();
      playSfx('wood', 1.3);
      return;
    }
    if (coins >= skin.price) {
      setCoins((c) => c - skin.price);
      setOwnedSkins((prev) => [...prev, skin.id]);
      if (!ownedPets.includes(pet.id)) setOwnedPets((prev) => [...prev, pet.id]);
      setActivePet(pet.id);
      setActiveSkin(skin.id);
      triggerGachaModal(pet, skin);
    }
  };

  const handleClaimCheckin = (item) => {
    if (checkedToday || item.day !== checkinDay + 1) return;
    if (item.coins) setCoins((c) => c + item.coins);
    if (item.tool) setTools((t) => ({ ...t, [item.tool]: (t[item.tool] || 0) + item.count }));
    setCheckinDay(item.day);
    setCheckedToday(true);
    playSfx('win', 1.1);
  };

  const spin = spinAnim.interpolate({ inputRange: [ 0, 1 ], outputRange: ['0deg', '360deg'] });
  const flipY = cardFlipAnim.interpolate({ inputRange: [ 0, 1 ], outputRange: ['0deg', '360deg'] });
  const currentPetObj = PETS_DATA.find((p) => p.id === activePet) || PETS_DATA[0];
  const currentSkinObj = currentPetObj.skins.find((s) => s.id === activeSkin) || currentPetObj.skins[0];
  const currentLevelCfg = LEVELS[currentLevel - 1] || LEVELS[0];

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" backgroundColor="#060B19" />
        <View style={styles.islandHorizonGlow} />
        <View style={styles.islandOcean} />
        <Animated.View style={[styles.loadingPortal, { transform: [{ rotate: spin }] }]} />
        <Text style={styles.loadingIslandEmoji}>🏝️✨🌌</Text>
        <Text style={styles.loadingTitle}>星際神獸・碰碰消</Text>
        <Text style={styles.loadingSub}>正在開啟星際海島傳送門...</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${loadProgress}%` }]} />
        </View>
        <Text style={styles.progressText}>{loadProgress}%</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090D16" />

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {PARTICLES.map((p, idx) => {
          const translateY = floatAnims[idx].interpolate({
            inputRange: [0.0, 1.0],
            outputRange: [SH, -40],
          });
          const opacity = floatAnims[idx].interpolate({
            inputRange: [0, 0.2, 0.8, 1],
            outputRange: [0, 0.9, 0.9, 0],
          });
          return (
            <Animated.View
              key={p.id}
              style={{
                position: 'absolute',
                left: p.left,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                backgroundColor: p.color,
                shadowColor: p.color,
                shadowRadius: 8,
                shadowOpacity: 1,
                transform: [{ translateY }],
                opacity,
              }}
            />
          );
        })}
      </View>

      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>🪙 {coins}</Text>
        </View>
        <Text style={styles.headerTitle}>⚡ 科幻神獸消消樂</Text>
        <TouchableOpacity style={styles.soundBtn} onPress={() => setSoundOn((s) => !s)}>
          <Text style={styles.soundBtnText}>{soundOn ? '🔊 音效開' : '🔇 靜音'}</Text>
        </TouchableOpacity>
      </View>

      {tab === 'map' && (
        <ScrollView style={styles.mapBg} contentContainerStyle={styles.mapContent}>
          <View style={styles.forestBanner}>
            <Text style={styles.forestBannerTitle}>🌌 奇幻星際光林</Text>
            <Text style={styles.forestBannerSub}>點擊發光節點進入科幻神獸試煉</Text>
          </View>
          {LEVELS.map((item, index) => {
            const unlocked = item.level <= unlockedLevel;
            const offset = Math.sin(index * 0.9) * 68;
            return (
              <View key={item.level} style={[styles.mapNodeRow, { transform: [{ translateX: offset }] }]}>
                {index > 0 && <View style={styles.energyLink} />}
                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={!unlocked}
                  onPress={() => startLevel(item.level)}
                  style={[styles.levelNode, unlocked ? styles.levelNodeOpen : styles.levelNodeLocked]}
                >
                  <Text style={styles.levelZoneTag}>{item.title}</Text>
                  <Text style={styles.levelNum}>{unlocked ? `第 ${item.level} 關` : `🔒 ${item.level}`}</Text>
                  <Text style={styles.levelGoal}>目標 {item.target}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      )}

      {tab === 'game' && (
        <View style={styles.gameContainer}>
          <View style={styles.missionBar}>
            <View style={styles.missionBox}>
              <Text style={styles.missionLabel}>關卡 {currentLevel}</Text>
              <Text style={styles.missionVal}>{collected} / {currentLevelCfg.target}</Text>
            </View>
            <View style={styles.missionBox}>
              <Text style={styles.missionLabel}>出戰神獸</Text>
              <Text style={styles.missionVal}>{currentSkinObj.emoji} {currentPetObj.name}</Text>
            </View>
            <View style={styles.missionBox}>
              <Text style={styles.missionLabel}>剩餘步數</Text>
              <Text style={[styles.missionVal, movesLeft <= 5 && { color: '#FF5252' }]}>{movesLeft}</Text>
            </View>
          </View>

          <View style={styles.boardFrame}>
            {board.map((row, r) => (
              <View key={r} style={styles.boardRow}>
                {row.map((cell, c) => {
                  const isSel = selectedCell?.r === r && selectedCell?.c === c;
                  return (
                    <TouchableOpacity
                      key={`${r}-${c}`}
                      activeOpacity={0.75}
                      onPress={() => handleCellPress(r, c)}
                      style={[
                        styles.cell,
                        { borderColor: cell ? cell.color : '#263238' },
                        isSel && styles.cellSelected,
                      ]}
                    >
                      <Text style={styles.cellEmoji}>{cell ? cell.emoji : ''}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            {comboFx && (
              <Animated.View
                pointerEvents="none"
                style={[styles.fxOverlay, { borderColor: comboFx.color, transform: [{ scale: fxScale }] }]}
              >
                <Text style={styles.fxEmoji}>{comboFx.emoji}</Text>
                <Text style={[styles.fxTitle, { color: comboFx.color }]}>{comboFx.fxName}！</Text>
                <Text style={styles.fxSub}>連消 +{comboFx.count}</Text>
              </Animated.View>
            )}
          </View>

          <View style={styles.toolBar}>
            <TouchableOpacity
              style={[styles.toolBtn, activeTool === 'hammer' && styles.toolBtnActive]}
              onPress={() => tools.hammer > 0 && setActiveTool(activeTool === 'hammer' ? null : 'hammer')}
            >
              <Text style={styles.toolIcon}>🔨</Text>
              <Text style={styles.toolName}>敲碎({tools.hammer})</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toolBtn, activeTool === 'bomb' && styles.toolBtnActive]}
              onPress={() => tools.bomb > 0 && setActiveTool(activeTool === 'bomb' ? null : 'bomb')}
            >
              <Text style={styles.toolIcon}>💣</Text>
              <Text style={styles.toolName}>核爆({tools.bomb})</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toolBtn, activeTool === 'rainbow' && styles.toolBtnActive]}
              onPress={() => tools.rainbow > 0 && setActiveTool(activeTool === 'rainbow' ? null : 'rainbow')}
            >
              <Text style={styles.toolIcon}>🌈</Text>
              <Text style={styles.toolName}>同色({tools.rainbow})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quitBtn} onPress={() => setTab('map')}>
              <Text style={styles.quitText}>撤退</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {tab === 'shop' && (
        <ScrollView style={styles.shopBg} contentContainerStyle={{ paddingBottom: 95 }}>
          <View style={styles.holoStage}>
            <Animated.View style={[styles.holoRing, { borderColor: currentSkinObj.aura, transform: [{ rotate: spin }] }]} />
            <Animated.View
              style={[
                styles.holoCard,
                {
                  borderColor: currentSkinObj.frame,
                  shadowColor: currentSkinObj.aura,
                  transform: [{ perspective: 800 }, { rotateY: flipY }, { scale: breatheAnim }],
                },
              ]}
            >
              <Text style={[styles.holoRarity, { backgroundColor: currentPetObj.tagColor }]}>{currentPetObj.rarity}</Text>
              <Text style={styles.holoEmoji}>{currentSkinObj.emoji}</Text>
              <Text style={styles.holoPetName}>{currentPetObj.name}</Text>
              <Text style={[styles.holoSkinName, { color: currentSkinObj.aura }]}>{currentSkinObj.name}</Text>
            </Animated.View>
            <View style={[styles.holoBase, { shadowColor: currentSkinObj.aura }]} />
          </View>

          {PETS_DATA.map((pet) => (
            <View key={pet.id} style={styles.petSection}>
              <View style={styles.petHeaderRow}>
                <Text style={styles.petSectionTitle}>{pet.name}</Text>
                <Text style={[styles.rarityChip, { borderColor: pet.tagColor, color: pet.tagColor }]}>{pet.rarity}</Text>
              </View>
              <Text style={styles.petDesc}>{pet.desc}</Text>
              {pet.skins.map((skin) => {
                const isOwned = ownedSkins.includes(skin.id);
                const isEquipped = activeSkin === skin.id;
                return (
                  <TouchableOpacity
                    key={skin.id}
                    activeOpacity={0.85}
                    onPress={() => handleSelectOrBuySkin(pet, skin)}
                    style={[styles.skinCard, isEquipped && { borderColor: skin.aura, backgroundColor: '#162238' }]}
                  >
                    <Text style={styles.skinCardEmoji}>{skin.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.skinCardTitle}>{skin.name}</Text>
                      <Text style={styles.skinCardSub}>{isOwned ? '已擁有・點擊 3D 換裝' : `解鎖價格：🪙 ${skin.price}`}</Text>
                    </View>
                    <View style={[styles.skinActionBtn, isEquipped ? styles.btnEquipped : isOwned ? styles.btnEquip : styles.btnBuy]}>
                      <Text style={styles.skinActionText}>{isEquipped ? '穿戴中' : isOwned ? '換裝' : `🪙 ${skin.price}`}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'checkin' && (
        <ScrollView style={styles.checkinBg} contentContainerStyle={{ paddingBottom: 95 }}>
          <Text style={styles.pageTitle2D}>📅 每日星際補給簽到</Text>
          <Text style={styles.pageSub2D}>連續登入領取金幣與核能消除道具</Text>
          {CHECKIN_REWARDS.map((item) => {
            const claimed = item.day <= checkinDay;
            const canClaim = !checkedToday && item.day === checkinDay + 1;
            return (
              <View key={item.day} style={[styles.checkinRow, canClaim && styles.checkinRowActive]}>
                <Text style={styles.checkinIcon}>{item.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.checkinDay}>{item.label}</Text>
                  <Text style={styles.checkinReward}>{item.reward}</Text>
                </View>
                <TouchableOpacity
                  disabled={!canClaim}
                  onPress={() => handleClaimCheckin(item)}
                  style={[styles.checkinBtn, claimed ? styles.checkinClaimed : canClaim ? styles.checkinReady : styles.checkinLocked]}
                >
                  <Text style={styles.checkinBtnText}>{claimed ? '已領取' : canClaim ? '立即領取' : '未解鎖'}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      )}

      {tab === 'support' && (
        <ScrollView style={styles.supportBg} contentContainerStyle={{ paddingBottom: 95 }}>
          <Text style={styles.pageTitle2D}>🎧 玩家客服與玩法說明</Text>
          <View style={styles.infoCard2D}>
            <Text style={styles.infoHead}>⚡ 動物專屬科幻特效</Text>
            <Text style={styles.infoBody}>每次連線消除 3 個以上相同動物，都會觸發專屬聲效與屬性光波（星際喵、巨熊戰神、幻影妖狐、雷電銀狼、深淵青龍）。</Text>
          </View>
          <View style={styles.infoCard2D}>
            <Text style={styles.infoHead}>🛡️ 帳號與進度保存</Text>
            <Text style={styles.infoBody}>如遇異常或有任何建議，歡迎透過 Google Play 商店頁面聯絡開發團隊（winglok435）。</Text>
          </View>
        </ScrollView>
      )}

      {tab !== 'game' && (
        <View style={styles.bottomNav}>
          {[
            { key: 'map', icon: '🌌', label: '關卡' },
            { key: 'shop', icon: '🐉', label: '3D商店' },
            { key: 'checkin', icon: '📅', label: '簽到' },
            { key: 'support', icon: '🎧', label: '客服' },
          ].map((nav) => (
            <TouchableOpacity key={nav.key} style={styles.navItem} onPress={() => setTab(nav.key)}>
              <Text style={styles.navIcon}>{nav.icon}</Text>
              <Text style={[styles.navLabel, tab === nav.key && styles.navLabelActive]}>{nav.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Modal visible={!!showcaseItem} transparent animationType="fade">
        <View style={styles.gachaBackdrop}>
          <Animated.View style={[styles.gachaHalo, { transform: [{ rotate: spin }] }]} />
          {showcaseItem && (
            <Animated.View
              style={[
                styles.gachaCard,
                { borderColor: showcaseItem.skin.aura, transform: [{ scale: gachaScale }] },
              ]}
            >
              <Text style={styles.gachaBanner}>✨ 契約達成・神獸降臨 ✨</Text>
              <Text style={[styles.gachaRarity, { color: showcaseItem.pet.tagColor }]}>【{showcaseItem.pet.rarity}】{showcaseItem.pet.name}</Text>
              <Text style={styles.gachaBigEmoji}>{showcaseItem.skin.emoji}</Text>
              <Text style={styles.gachaSkinTitle}>{showcaseItem.skin.name}</Text>
              <Text style={styles.gachaDesc}>{showcaseItem.pet.desc}</Text>
              <TouchableOpacity style={styles.gachaConfirmBtn} onPress={() => setShowcaseItem(null)}>
                <Text style={styles.gachaConfirmText}>收下神獸夥伴</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </Modal>

      <Modal visible={winModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>🎉 試煉突破！</Text>
            <Text style={styles.resultSub}>獲得獎勵：🪙 +{currentLevelCfg.reward} 金幣</Text>
            <TouchableOpacity style={styles.resultBtn} onPress={() => startLevel(Math.min(LEVELS.length, currentLevel + 1))}>
              <Text style={styles.resultBtnText}>挑戰下一關</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resultBtnAlt} onPress={() => { setWinModal(false); setTab('map'); }}>
              <Text style={styles.resultBtnText}>返回星際地圖</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={loseModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.resultBox, { borderColor: '#FF5252' }]}>
            <Text style={styles.resultTitle}>💥 能量耗盡</Text>
            <Text style={styles.resultSub}>差一點就達成目標了！</Text>
            <TouchableOpacity style={styles.resultBtn} onPress={() => startLevel(currentLevel)}>
              <Text style={styles.resultBtnText}>重新挑戰</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resultBtnAlt} onPress={() => { setLoseModal(false); setTab('map'); }}>
              <Text style={styles.resultBtnText}>返回地圖</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090D16' },
  loadingScreen: { flex: 1, backgroundColor: '#060B19', alignItems: 'center', justifyContent: 'center', padding: 24 },
  islandHorizonGlow: { position: 'absolute', width: SW * 1.4, height: SW * 1.4, borderRadius: SW, backgroundColor: 'rgba(0,229,255,0.12)', top: SH * 0.15 },
  islandOcean: { position: 'absolute', bottom: 0, width: SW, height: SH * 0.28, backgroundColor: '#0A2540', borderTopWidth: 2, borderColor: '#00E5FF' },
  loadingPortal: { width: 170, height: 170, borderRadius: 85, borderWidth: 3, borderColor: '#00E5FF', borderStyle: 'dashed', position: 'absolute' },
  loadingIslandEmoji: { fontSize: 54, marginBottom: 16 },
  loadingTitle: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: 2, marginBottom: 8 },
  loadingSub: { fontSize: 14, color: '#80D8FF', marginBottom: 24 },
  progressTrack: { width: '78%', height: 12, backgroundColor: '#132238', borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: '#00E5FF' },
  progressFill: { height: '100%', backgroundColor: '#00E5FF' },
  progressText: { color: '#FFD700', fontWeight: 'bold', marginTop: 8, fontSize: 14 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#0D1424', borderBottomWidth: 1, borderColor: '#1E2D4A' },
  badge: { backgroundColor: '#1A2639', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16, borderWidth: 1, borderColor: '#FFD700' },
  badgeText: { color: '#FFD700', fontWeight: 'bold', fontSize: 14 },
  headerTitle: { color: '#E0F7FA', fontWeight: '900', fontSize: 16 },
  soundBtn: { backgroundColor: '#16243D', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1, borderColor: '#00E5FF' },
  soundBtnText: { color: '#00E5FF', fontSize: 12, fontWeight: 'bold' },

  mapBg: { flex: 1, backgroundColor: '#0A1122' },
  mapContent: { alignItems: 'center', paddingVertical: 20, paddingBottom: 100 },
  forestBanner: { width: SW - 32, backgroundColor: 'rgba(26,16,51,0.9)', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#E040FB', alignItems: 'center', marginBottom: 18 },
  forestBannerTitle: { color: '#EA80FC', fontSize: 18, fontWeight: '900' },
  forestBannerSub: { color: '#B39DDB', fontSize: 12, marginTop: 4 },
  mapNodeRow: { alignItems: 'center', marginVertical: 6 },
  energyLink: { width: 4, height: 22, backgroundColor: '#00E5FF', marginBottom: 4, borderRadius: 2 },
  levelNode: { width: 126, paddingVertical: 12, borderRadius: 22, alignItems: 'center', borderWidth: 2, elevation: 6 },
  levelNodeOpen: { backgroundColor: '#16284C', borderColor: '#00E5FF', shadowColor: '#00E5FF', shadowRadius: 10, shadowOpacity: 0.7 },
  levelNodeLocked: { backgroundColor: '#141923', borderColor: '#37474F', opacity: 0.65 },
  levelZoneTag: { color: '#80D8FF', fontSize: 10, fontWeight: 'bold' },
  levelNum: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginVertical: 2 },
  levelGoal: { color: '#FFD740', fontSize: 11 },

  gameContainer: { flex: 1, justifyContent: 'space-between', padding: 12, backgroundColor: '#080D1A' },
  missionBar: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  missionBox: { flex: 1, backgroundColor: '#111C33', padding: 10, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: '#283C63' },
  missionLabel: { color: '#82B1FF', fontSize: 11 },
  missionVal: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', marginTop: 3 },
  boardFrame: { alignSelf: 'center', backgroundColor: '#0F192E', padding: 6, borderRadius: 16, borderWidth: 2, borderColor: '#00E5FF' },
  boardRow: { flexDirection: 'row' },
  cell: { width: CELL_SIZE, height: CELL_SIZE, margin: 2, backgroundColor: '#162442', borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  cellSelected: { backgroundColor: '#2B3E6B', borderColor: '#FFD700', borderWidth: 2.5, transform: [{ scale: 1.08 }] },
  cellEmoji: { fontSize: Math.floor(CELL_SIZE * 0.62) },
  fxOverlay: { position: 'absolute', top: '28%', alignSelf: 'center', backgroundColor: 'rgba(10,16,32,0.92)', paddingHorizontal: 22, paddingVertical: 14, borderRadius: 20, borderWidth: 2, alignItems: 'center' },
  fxEmoji: { fontSize: 38 },
  fxTitle: { fontSize: 17, fontWeight: '900', marginTop: 4 },
  fxSub: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },

  toolBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  toolBtn: { flex: 1, backgroundColor: '#13203B', paddingVertical: 10, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#2E4A7D' },
  toolBtnActive: { borderColor: '#FFD700', backgroundColor: '#28395E' },
  toolIcon: { fontSize: 20 },
  toolName: { color: '#E0F7FA', fontSize: 11, fontWeight: 'bold', marginTop: 2 },
  quitBtn: { backgroundColor: '#3B1822', paddingHorizontal: 14, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: '#FF5252' },
  quitText: { color: '#FF8A80', fontWeight: 'bold', fontSize: 12 },

  shopBg: { flex: 1, backgroundColor: '#090E1C', padding: 14 },
  holoStage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 22, marginBottom: 14, backgroundColor: '#0E172E', borderRadius: 22, borderWidth: 1, borderColor: '#1F345E' },
  holoRing: { position: 'absolute', width: 210, height: 210, borderRadius: 105, borderWidth: 2.5, borderStyle: 'dashed' },
  holoCard: { width: 175, paddingVertical: 18, borderRadius: 20, backgroundColor: '#132240', borderWidth: 3, alignItems: 'center', shadowRadius: 16, shadowOpacity: 0.9, elevation: 10 },
  holoRarity: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10, color: '#000', fontWeight: '900', fontSize: 11, marginBottom: 6 },
  holoEmoji: { fontSize: 64, marginVertical: 4 },
  holoPetName: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  holoSkinName: { fontSize: 12, fontWeight: 'bold', marginTop: 3 },
  holoBase: { width: 150, height: 14, borderRadius: 75, backgroundColor: 'rgba(0,229,255,0.25)', marginTop: 12, shadowRadius: 12, shadowOpacity: 1 },

  petSection: { backgroundColor: '#101A30', borderRadius: 16, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#1F3154' },
  petHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  petSectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  rarityChip: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, fontSize: 11, fontWeight: 'bold' },
  petDesc: { color: '#90CAF9', fontSize: 12, marginTop: 4, marginBottom: 10 },
  skinCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B1324', padding: 10, borderRadius: 12, marginBottom: 8, borderWidth: 1.5, borderColor: '#1D2D4D', gap: 10 },
  skinCardEmoji: { fontSize: 34 },
  skinCardTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  skinCardSub: { color: '#80CBC4', fontSize: 11, marginTop: 2 },
  skinActionBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  btnEquipped: { backgroundColor: '#2E7D32' },
  btnEquip: { backgroundColor: '#0288D1' },
  btnBuy: { backgroundColor: '#F57C00' },
  skinActionText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },

  checkinBg: { flex: 1, backgroundColor: '#0D1322', padding: 16 },
  supportBg: { flex: 1, backgroundColor: '#0D1322', padding: 16 },
  pageTitle2D: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginBottom: 4 },
  pageSub2D: { color: '#90A4AE', fontSize: 13, marginBottom: 16 },
  checkinRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#162036', padding: 14, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: '#263554', gap: 12 },
  checkinRowActive: { borderColor: '#FFD700', backgroundColor: '#1E2B47' },
  checkinIcon: { fontSize: 30 },
  checkinDay: { color: '#80D8FF', fontSize: 12, fontWeight: 'bold' },
  checkinReward: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginTop: 2 },
  checkinBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  checkinReady: { backgroundColor: '#FFB300' },
  checkinClaimed: { backgroundColor: '#37474F' },
  checkinLocked: { backgroundColor: '#1C263B' },
  checkinBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  infoCard2D: { backgroundColor: '#162036', padding: 16, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: '#263554' },
  infoHead: { color: '#00E5FF', fontSize: 15, fontWeight: 'bold', marginBottom: 6 },
  infoBody: { color: '#CFD8DC', fontSize: 13, lineHeight: 20 },

  bottomNav: { position: 'absolute', bottom: 0, width: SW, flexDirection: 'row', backgroundColor: '#0B111E', borderTopWidth: 1, borderColor: '#1F3154', paddingVertical: 8 },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { fontSize: 20 },
  navLabel: { color: '#78909C', fontSize: 11, marginTop: 2, fontWeight: 'bold' },
  navLabelActive: { color: '#00E5FF' },

  gachaBackdrop: { flex: 1, backgroundColor: 'rgba(4,8,18,0.92)', alignItems: 'center', justifyContent: 'center' },
  gachaHalo: { position: 'absolute', width: 310, height: 310, borderRadius: 155, borderWidth: 6, borderColor: '#FFD700', borderStyle: 'dashed' },
  gachaCard: { width: SW * 0.8, backgroundColor: '#121E38', borderRadius: 24, borderWidth: 3, padding: 24, alignItems: 'center' },
  gachaBanner: { color: '#FFD700', fontSize: 16, fontWeight: '900', marginBottom: 8 },
  gachaRarity: { fontSize: 15, fontWeight: 'bold', marginBottom: 10 },
  gachaBigEmoji: { fontSize: 88, marginVertical: 10 },
  gachaSkinTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginBottom: 6 },
  gachaDesc: { color: '#B0BEC5', fontSize: 12, textAlign: 'center', marginBottom: 18 },
  gachaConfirmBtn: { backgroundColor: '#FFB300', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 20 },
  gachaConfirmText: { color: '#000000', fontWeight: '900', fontSize: 15 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', alignItems: 'center', justifyContent: 'center' },
  resultBox: { width: SW * 0.78, backgroundColor: '#111C33', borderRadius: 20, borderWidth: 2, borderColor: '#00E5FF', padding: 22, alignItems: 'center' },
  resultTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginBottom: 8 },
  resultSub: { color: '#FFD700', fontSize: 15, marginBottom: 18 },
  resultBtn: { width: '100%', backgroundColor: '#00B0FF', paddingVertical: 12, borderRadius: 14, alignItems: 'center', marginBottom: 10 },
  resultBtnAlt: { width: '100%', backgroundColor: '#263238', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  resultBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
});
