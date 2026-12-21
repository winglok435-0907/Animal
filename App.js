import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, Modal, Alert, ScrollView, Dimensions } from 'react-native';

const N = 7;
const PETS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊'];
const BOMB = '💣';
const CELL = Math.floor((Dimensions.get('window').width - 44) / N);
const rand = () => PETS[Math.floor(Math.random() * PETS.length)];

const SHOP_PACKS = [
  { id: 'p18', title: '🌱 新手體驗包', price: 18, hammer: 2, bomb: 1, rainbow: 1, desc: '🔨小鎚×2 + 💣炸彈×1 + 🌈彩虹球×1' },
  { id: 'p38', title: '⭐ 超值冒險包', price: 38, hammer: 5, bomb: 3, rainbow: 2, desc: '🔨小鎚×5 + 💣炸彈×3 + 🌈彩虹球×2' },
  { id: 'p68', title: '🔥 豪華大師包', price: 68, hammer: 10, bomb: 6, rainbow: 5, desc: '🔨小鎚×10 + 💣炸彈×6 + 🌈彩虹球×5' },
  { id: 'p108', title: '👑 至尊傳說包 (最超值)', price: 108, hammer: 20, bomb: 12, rainbow: 10, desc: '🔨小鎚×20 + 💣炸彈×12 + 🌈彩虹球×10' },
];

const DAILY_REWARDS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  if (day === 30) return { day, icon: '👑', label: '終極大禮', hammer: 5, bomb: 3, rainbow: 3, big: true };
  if (day % 7 === 0) return { day, icon: '🎁', label: '週大禮包', hammer: 2, bomb: 2, rainbow: 1, big: true };
  if (day % 3 === 0) return { day, icon: '🌈', label: '彩虹球×1', hammer: 0, bomb: 0, rainbow: 1, big: false };
  if (day % 2 === 0) return { day, icon: '💣', label: '炸彈×1', hammer: 0, bomb: 1, rainbow: 0, big: false };
  return { day, icon: '🔨', label: '小鎚×1', hammer: 1, bomb: 0, rainbow: 0, big: false };
});

const makeBoard = (bombCount = 0) => {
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
  let placed = 0;
  while (placed < bombCount) {
    const rr = Math.floor(Math.random() * N);
    const cc = Math.floor(Math.random() * N);
    if (b[rr][cc] !== BOMB) { b[rr][cc] = BOMB; placed++; }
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
      if (!val || val === BOMB) { c++; continue; }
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
      if (!val || val === BOMB) { r++; continue; }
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

const dropPets = (b, coords, spawnBombAt = null) => {
  const next = b.map((row) => [...row]);
  coords.forEach(([r, c]) => { next[r][c] = null; });
  if (spawnBombAt) next[spawnBombAt[0]][spawnBombAt[1]] = BOMB;
  for (let c = 0; c < N; c++) {
    let empty = N - 1;
    for (let r = N - 1; r >= 0; r--) {
      if (next[r][c] !== null) {
        next[empty][c] = next[r][c];
        if (empty !== r) next[r][c] = null;
        empty--;
      }
    }
    for (let r = empty; r >= 0; r--) next[r][c] = rand();
  }
  return next;
};

export default function App() {
  const [board, setBoard] = useState(() => makeBoard(0));
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(20);
  const [combo, setCombo] = useState(0);
  const [busy, setBusy] = useState(false);

  const [items, setItems] = useState({ hammer: 1, bomb: 1, rainbow: 1 });
  const [activeTool, setActiveTool] = useState(null);

  // 30 天簽到狀態
  const [claimedDays, setClaimedDays] = useState([]);
  const [lastClaimDate, setLastClaimDate] = useState('');
  const [checkinModal, setCheckinModal] = useState(false);

  // 其他彈窗狀態
  const [preGameModal, setPreGameModal] = useState(true);
  const [reviveModal, setReviveModal] = useState(false);
  const [winModal, setWinModal] = useState(false);
  const [shopModal, setShopModal] = useState(false);
  const [adState, setAdState] = useState({ visible: false, sec: 3, rewardType: null });

  const todayStr = new Date().toDateString();
  const canClaimToday = lastClaimDate !== todayStr;
  const nextSignDay = (claimedDays.length % 30) + 1;
  const goal = level * 1000;

  useEffect(() => {
    const { coords, spawnBombAt } = getMatches(board);
    if (coords.length > 0) {
      setBusy(true);
      const t = setTimeout(() => {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setScore((s) => s + coords.length * 35 * nextCombo);
        setBoard((prev) => dropPets(prev, coords, spawnBombAt));
      }, 260);
      return () => clearTimeout(t);
    } else {
      setBusy(false);
      setCombo(0);
    }
  }, [board]);

  useEffect(() => {
    if (busy || preGameModal || adState.visible || shopModal || checkinModal) return;
    if (score >= goal) setWinModal(true);
    else if (moves <= 0) setReviveModal(true);
  }, [score, moves, busy, preGameModal, adState.visible, shopModal, checkinModal]);

  useEffect(() => {
    if (!adState.visible) return;
    if (adState.sec <= 0) {
      const rType = adState.rewardType;
      setAdState({ visible: false, sec: 3, rewardType: null });
      if (rType === 'pre_moves') { setMoves(23); setBoard(makeBoard(0)); setPreGameModal(false); }
      else if (rType === 'pre_bombs') { setMoves(20); setBoard(makeBoard(2)); setPreGameModal(false); }
      else if (rType === 'pre_rainbow') { setItems((p) => ({ ...p, rainbow: p.rainbow + 1 })); setMoves(20); setBoard(makeBoard(0)); setPreGameModal(false); }
      else if (rType === 'revive') { setReviveModal(false); setMoves(5); }
      return;
    }
    const timer = setTimeout(() => setAdState((p) => ({ ...p, sec: p.sec - 1 })), 1000);
    return () => clearTimeout(timer);
  }, [adState]);

  const watchAd = (rewardType) => setAdState({ visible: true, sec: 3, rewardType });

  const claimDailyReward = () => {
    if (!canClaimToday) return Alert.alert('今日已簽到', '明天再回來領取下一天的獎勵喔！');
    const reward = DAILY_REWARDS[nextSignDay - 1];
    setItems((prev) => ({
      hammer: prev.hammer + reward.hammer,
      bomb: prev.bomb + reward.bomb,
      rainbow: prev.rainbow + reward.rainbow,
    }));
    const updated = claimedDays.length >= 30 ? [1] : [...claimedDays, nextSignDay];
    setClaimedDays(updated);
    setLastClaimDate(todayStr);
    Alert.alert(
      `📅 第 ${nextSignDay} 天簽到成功！`,
      `獲得獎勵：🔨小鎚×${reward.hammer}、💣炸彈×${reward.bomb}、🌈彩虹球×${reward.rainbow}`
    );
  };

  const buyPack = (pack) => {
    Alert.alert(`購買 ${pack.title}`, `價格：HK$${pack.price}\n內容：${pack.desc}\n\n確認立即購買並領取道具？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '確認購買',
        onPress: () => {
          setItems((p) => ({ hammer: p.hammer + pack.hammer, bomb: p.bomb + pack.bomb, rainbow: p.rainbow + pack.rainbow }));
          setShopModal(false);
          Alert.alert('購買成功 🎉', `已獲得 ${pack.desc}！`);
        },
      },
    ]);
  };

  const triggerBombAt = (br, bc, consumeStep = true) => {
    const blast = [];
    for (let r = Math.max(0, br - 1); r <= Math.min(N - 1, br + 1); r++) {
      for (let c = Math.max(0, bc - 1); c <= Math.min(N - 1, bc + 1); c++) blast.push([r, c]);
    }
    setScore((s) => s + blast.length * 50);
    if (consumeStep) setMoves((m) => Math.max(0, m - 1));
    setBoard((prev) => dropPets(prev, blast, null));
    setSel(null);
  };

  const selectTool = (toolKey) => {
    if (activeTool === toolKey) return setActiveTool(null);
    if (items[toolKey] <= 0) {
      return Alert.alert('道具數量不足', '目前該道具已用完，可透過天天簽到免費領取或前往商店選購！', [
        { text: '📅 天天簽到', onPress: () => setCheckinModal(true) },
        { text: '🛒 道具商店', onPress: () => setShopModal(true) },
      ]);
    }
    setActiveTool(toolKey);
    setSel(null);
  };

  const tap = (r, c) => {
    if (busy || moves <= 0) return;
    if (activeTool) {
      const targetPet = board[r][c];
      if (activeTool === 'hammer') {
        setItems((p) => ({ ...p, hammer: p.hammer - 1 }));
        setScore((s) => s + 60);
        setBoard((prev) => dropPets(prev, [[r, c]], null));
      } else if (activeTool === 'bomb') {
        setItems((p) => ({ ...p, bomb: p.bomb - 1 }));
        triggerBombAt(r, c, false);
      } else if (activeTool === 'rainbow') {
        const sameCoords = [];
        for (let rr = 0; rr < N; rr++) {
          for (let cc = 0; cc < N; cc++) if (board[rr][cc] === targetPet) sameCoords.push([rr, cc]);
        }
        setItems((p) => ({ ...p, rainbow: p.rainbow - 1 }));
        setScore((s) => s + sameCoords.length * 70);
        setBoard((prev) => dropPets(prev, sameCoords, null));
      }
      setActiveTool(null);
      return;
    }

    if (board[r][c] === BOMB) return triggerBombAt(r, c, true);
    if (!sel) return setSel([r, c]);
    const [sr, sc] = sel;
    if (sr === r && sc === c) return setSel(null);
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) return setSel([r, c]);

    const copy = board.map((row) => [...row]);
    [copy[sr][sc], copy[r][c]] = [copy[r][c], copy[sr][sc]];
    if (getMatches(copy).coords.length > 0) { setBoard(copy); setMoves((m) => m - 1); }
    setSel(null);
  };

  return (
    <SafeAreaView style={s.box}>
      <View style={s.topRow}>
        <View>
          <Text style={s.title}>🐾 碰碰消</Text>
          <Text style={s.sub}>四連生成炸彈 · 道具不扣步數</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <TouchableOpacity style={s.checkinBtn} onPress={() => setCheckinModal(true)}>
  <Text style={{ fontWeight: 'bold', color: '#B7791F', fontSize: 13 }}>📅 簽到</Text>
            {canClaimToday && <View style={s.redDot} />}
          </TouchableOpacity>
          <TouchableOpacity style={s.shopBtn} onPress={() => setShopModal(true)}>
            <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 13 }}>🛒 商店</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.bar}>
        <View style={s.stat}><Text style={s.lbl}>關卡</Text><Text style={s.val}>第 {level} 關</Text></View>
        <View style={s.stat}><Text style={s.lbl}>積分 / 目標</Text><Text style={s.val}>{score} / {goal}</Text></View>
        <View style={s.stat}><Text style={s.lbl}>剩餘步數</Text><Text style={[s.val, { color: moves <= 5 ? '#E53E3E' : '#FF7A59' }]}>{moves}</Text></View>
      </View>

      {activeTool && (
        <Text style={s.toolTip}>
          ✨ 已啟用【{activeTool === 'hammer' ? '🔨魔法小鎚' : activeTool === 'bomb' ? '💣超級炸彈' : '🌈彩虹魔法球'}】，請點擊目標！
        </Text>
      )}
      {combo > 1 && !activeTool && <Text style={s.combo}>🔥 {combo} 連擊 COMBO！</Text>}

      <View style={s.board}>
        {board.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((pet, c) => {
              const active = sel && sel[0] === r && sel[1] === c;
              const isBomb = pet === BOMB;
              return (
                <TouchableOpacity key={`${r}-${c}`} style={[s.cell, active && s.active, isBomb && s.bombCell]} onPress={() => tap(r, c)}>
                  <Text style={{ fontSize: CELL * 0.62 }}>{pet}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <View style={s.toolBar}>
        <TouchableOpacity style={[s.toolBtn, activeTool === 'hammer' && s.toolBtnActive]} onPress={() => selectTool('hammer')}>
          <Text style={s.toolIcon}>🔨</Text>
          <Text style={s.toolName}>小鎚 ({items.hammer})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.toolBtn, activeTool === 'bomb' && s.toolBtnActive]} onPress={() => selectTool('bomb')}>
          <Text style={s.toolIcon}>💣</Text>
          <Text style={s.toolName}>炸彈 ({items.bomb})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.toolBtn, activeTool === 'rainbow' && s.toolBtnActive]} onPress={() => selectTool('rainbow')}>
          <Text style={s.toolIcon}>🌈</Text>
          <Text style={s.toolName}>彩虹球 ({items.rainbow})</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={checkinModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modalCard, { maxHeight: '82%' }]}>
            <Text style={s.modalTitle}>📅 30 天天天簽到獎勵</Text>
            <Text style={s.modalDesc}>已累積簽到 {claimedDays.length} / 30 天 · 每逢第 7/14/21/30 天享豪華大禮包！</Text>
            <ScrollView style={{ width: '100%', marginBottom: 12 }}>
              <View style={s.gridWrap}>
                {DAILY_REWARDS.map((item) => {
                  const isDone = claimedDays.includes(item.day);
                  const isCurrent = item.day === nextSignDay && canClaimToday;
                  return (
                    <View key={item.day} style={[s.dayCell, item.big && s.dayCellBig, isCurrent && s.dayCellCurrent, isDone && s.dayCellDone]}>
                      <Text style={{ fontSize: 10, color: '#888', fontWeight: 'bold' }}>第{item.day}天</Text>
                      <Text style={{ fontSize: 16, marginVertical: 2 }}>{isDone ? '✅' : item.icon}</Text>
                      <Text style={{ fontSize: 9, color: '#555', fontWeight: 'bold' }}>{item.label}</Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
            <TouchableOpacity style={[s.rewardBtn, { backgroundColor: canClaimToday ? '#FF7A59' : '#CCC' }]} onPress={claimDailyReward}>
              <Text style={s.rewardTxt}>{canClaimToday ? `🎁 立即簽到領取第 ${nextSignDay} 天獎勵` : '✅ 今日已完成簽到'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.skipBtn} onPress={() => setCheckinModal(false)}>
              <Text style={{ color: '#888' }}>關閉</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={preGameModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>🎁 第 {level} 關 · 開局前領獎</Text>
            <Text style={s.modalDesc}>觀看廣告免費領取開局強化，輕鬆突破目標！</Text>
            <TouchableOpacity style={s.rewardBtn} onPress={() => watchAd('pre_bombs')}>
              <Text style={s.rewardTxt}>🎬 看廣告領【開局 2 顆 💣 炸彈】</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.rewardBtn} onPress={() => watchAd('pre_rainbow')}>
              <Text style={s.rewardTxt}>🎬 看廣告領【🌈 彩虹魔法球 ×1】</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.rewardBtn} onPress={() => watchAd('pre_moves')}>
              <Text style={s.rewardTxt}>🎬 看廣告領【開局步數 +3 步】</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.skipBtn} onPress={() => { setMoves(20); setBoard(makeBoard(0)); setPreGameModal(false); }}>
              <Text style={{ color: '#888', fontWeight: 'bold' }}>不領取，直接開始遊戲 →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={shopModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>🛒 碰碰消 · 道具補給站</Text>
            <Text style={s.modalDesc}>購買超值禮包，關鍵時刻逆轉過關！</Text>
            {SHOP_PACKS.map((pack) => (
              <TouchableOpacity key={pack.id} style={s.packRow} onPress={() => buyPack(pack)}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 15, color: '#333' }}>{pack.title}</Text>
                  <Text style={{ fontSize: 11, color: '#666', marginTop: 2 }}>{pack.desc}</Text>
                </View>
                <View style={s.priceTag}>
                  <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 15 }}>HK${pack.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={s.skipBtn} onPress={() => setShopModal(false)}>
              <Text style={{ color: '#888' }}>返回遊戲</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={reviveModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>😢 步數用完啦！</Text>
            <Text style={s.modalDesc}>目前積分 {score} / {goal}，觀看廣告復活繼續挑戰！</Text>
            <TouchableOpacity style={[s.rewardBtn, { backgroundColor: '#38A169' }]} onPress={() => watchAd('revive')}>
              <Text style={s.rewardTxt}>🎬 觀看廣告立即復活 (+5 步)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.skipBtn} onPress={() => { setReviveModal(false); setScore(0); setLevel(1); setPreGameModal(true); }}>
              <Text style={{ color: '#888' }}>放棄並從第 1 關重新開始</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={winModal} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>🎉 第 {level} 關挑戰成功！</Text>
            <Text style={s.modalDesc}>目前累積積分：{score} 分</Text>
            <TouchableOpacity style={s.rewardBtn} onPress={() => { setWinModal(false); setLevel((l) => l + 1); setPreGameModal(true); }}>
              <Text style={s.rewardTxt}>挑戰第 {level + 1} 關 →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={adState.visible} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modalCard, { backgroundColor: '#222' }]}>
            <Text style={{ color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>📺 贊助商廣告播放中...</Text>
            <Text style={{ color: '#FFD700', fontSize: 15 }}>請稍候 {adState.sec} 秒即可領取獎勵</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  box: { flex: 1, backgroundColor: '#FFF9F2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  topRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FF7A59' },
  sub: { fontSize: 11, color: '#9C7A65' },
  checkinBtn: { backgroundColor: '#FEFCBF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#F6E05E', position: 'relative' },
  redDot: { position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: 5, backgroundColor: '#E53E3E' },
  shopBtn: { backgroundColor: '#FF7A59', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  bar: { flexDirection: 'row', width: '100%', backgroundColor: '#FFF', padding: 10, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#FFE4D6' },
  stat: { alignItems: 'center', flex: 1 },
  lbl: { fontSize: 11, color: '#888', marginBottom: 2 },
  val: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  toolTip: { fontSize: 12, fontWeight: 'bold', color: '#D9480F', marginBottom: 6 },
  combo: { fontSize: 16, fontWeight: 'bold', color: '#FF8C00', marginBottom: 6 },
  board: { backgroundColor: '#FFE8D6', padding: 6, borderRadius: 18, borderWidth: 2, borderColor: '#FFCCA8' },
  cell: { width: CELL, height: CELL, margin: 2, backgroundColor: '#FFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: '#FFF0E5', borderWidth: 2.5, borderColor: '#FF7A59', transform: [{ scale: 1.08 }] },
  });
  
