import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, Alert, Dimensions } from 'react-native';

const N = 7;
const PETS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊'];
const CELL = Math.floor((Dimensions.get('window').width - 44) / N);
const rand = () => PETS[Math.floor(Math.random() * PETS.length)];

const makeBoard = () => {
  const b = [];
  for (let r = 0; r < N; r++) {
    const row = [];
    for (let c = 0; c < N; c++) {
      let p = rand();
      while ((c >= 2 && row[c - 1] === p && row[c - 2] === p) || (r >= 2 && b[r - 1][c] === p && b[r - 2][c] === p)) {
        p = rand();
      }
      row.push(p);
    }
    b.push(row);
  }
  return b;
};

const getMatches = (b) => {
  const m = new Set();
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N - 2; c++) {
      if (b[r][c] && b[r][c] === b[r][c + 1] && b[r][c] === b[r][c + 2]) {
        m.add(`${r},${c}`); m.add(`${r},${c + 1}`); m.add(`${r},${c + 2}`);
      }
    }
  }
  for (let c = 0; c < N; c++) {
    for (let r = 0; r < N - 2; r++) {
      if (b[r][c] && b[r][c] === b[r + 1][c] && b[r][c] === b[r + 2][c]) {
        m.add(`${r},${c}`); m.add(`${r + 1},${c}`); m.add(`${r + 2},${c}`);
      }
    }
  }
  return Array.from(m).map((x) => x.split(',').map(Number));
};

const dropPets = (b, matches) => {
  const next = b.map((row) => [...row]);
  matches.forEach(([r, c]) => { next[r][c] = null; });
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
  const [board, setBoard] = useState(makeBoard);
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(20);
  const [combo, setCombo] = useState(0);
  const [busy, setBusy] = useState(false);

  const goal = level * 1000;

  useEffect(() => {
    const matches = getMatches(board);
    if (matches.length > 0) {
      setBusy(true);
      const t = setTimeout(() => {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setScore((s) => s + matches.length * 30 * nextCombo);
        setBoard((prev) => dropPets(prev, matches));
      }, 260);
      return () => clearTimeout(t);
    } else {
      setBusy(false);
      setCombo(0);
    }
  }, [board]);

  useEffect(() => {
    if (busy) return;
    if (score >= goal) {
      Alert.alert(`🎉 第 ${level} 關過關！`, `目前積分：${score} 分`, [
        { text: '下一關', onPress: () => { setLevel((l) => l + 1); setMoves(20); setBoard(makeBoard()); } },
      ]);
    } else if (moves <= 0) {
      Alert.alert('🐾 步數用完啦', `本局積分：${score} 分`, [
        { text: '重新挑戰', onPress: () => { setScore(0); setLevel(1); setMoves(20); setBoard(makeBoard()); } },
      ]);
    }
  }, [score, moves, busy]);

  const tap = (r, c) => {
    if (busy || moves <= 0) return;
    if (!sel) return setSel([r, c]);
    const [sr, sc] = sel;
    if (sr === r && sc === c) return setSel(null);
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) return setSel([r, c]);

    const copy = board.map((row) => [...row]);
    [copy[sr][sc], copy[r][c]] = [copy[r][c], copy[sr][sc]];
    if (getMatches(copy).length > 0) {
      setBoard(copy);
      setMoves((m) => m - 1);
    }
    setSel(null);
  };

  return (
    <SafeAreaView style={s.box}>
      <Text style={s.title}>🐾 碰碰消</Text>
      <Text style={s.sub}>可愛寵物三消派對</Text>

      <View style={s.bar}>
        <View style={s.stat}><Text style={s.lbl}>關卡</Text><Text style={s.val}>第 {level} 關</Text></View>
        <View style={s.stat}><Text style={s.lbl}>積分 / 目標</Text><Text style={s.val}>{score} / {goal}</Text></View>
        <View style={s.stat}><Text style={s.lbl}>剩餘步數</Text><Text style={[s.val, { color: moves <= 5 ? '#E53E3E' : '#FF7A59' }]}>{moves}</Text></View>
      </View>

      {combo > 1 && <Text style={s.combo}>🔥 {combo} 連擊 COMBO！</Text>}

      <View style={s.board}>
        {board.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((pet, c) => {
              const active = sel && sel[0] === r && sel[1] === c;
              return (
                <TouchableOpacity key={`${r}-${c}`} style={[s.cell, active && s.active]} onPress={() => tap(r, c)}>
                  <Text style={{ fontSize: CELL * 0.62 }}>{pet}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <TouchableOpacity style={s.btn} onPress={() => { setBoard(makeBoard()); setSel(null); }}>
        <Text style={s.btnTxt}>🔄 重新洗牌</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  box: { flex: 1, backgroundColor: '#FFF9F2', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#FF7A59' },
  sub: { fontSize: 13, color: '#9C7A65', marginBottom: 14 },
  bar: { flexDirection: 'row', width: '100%', backgroundColor: '#FFF', padding: 12, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#FFE4D6' },
  stat: { alignItems: 'center', flex: 1 },
  lbl: { fontSize: 12, color: '#888', marginBottom: 2 },
  val: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  combo: { fontSize: 18, fontWeight: 'bold', color: '#FF8C00', marginBottom: 8 },
  board: { backgroundColor: '#FFE8D6', padding: 6, borderRadius: 18, borderWidth: 2, borderColor: '#FFCCA8' },
  cell: { width: CELL, height: CELL, margin: 2, backgroundColor: '#FFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: '#FFF0E5', borderWidth: 2.5, borderColor: '#FF7A59', transform: [{ scale: 1.08 }] },
  btn: { marginTop: 20, backgroundColor: '#FF7A59', paddingHorizontal: 26, paddingVertical: 12, borderRadius: 24 },
  btnTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});
