import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Animated,
  Dimensions,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const { width: SCREEN_W } = Dimensions.get('window');
const ITEM_W = 60;
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const EN_MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

const START_YEAR = 2018;
const END_YEAR = 2035;
const MONTHS = [];
for (let y = START_YEAR; y <= END_YEAR; y++) {
  for (let m = 0; m < 12; m++) {
    MONTHS.push({ year: y, month: m });
  }
}

const today = new Date();
const INIT_INDEX = MONTHS.findIndex(
  (x) => x.year === today.getFullYear() && x.month === today.getMonth()
);

function daysGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= count; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function DialItem({ index, scrollX, onSelect }) {
  const item = MONTHS[index];
  const centerX = index * ITEM_W + ITEM_W / 2 - SCREEN_W / 2;
  const scale = scrollX.interpolate({
    inputRange: [centerX - ITEM_W * 2, centerX - ITEM_W, centerX, centerX + ITEM_W, centerX + ITEM_W * 2],
    outputRange: [0.72, 0.86, 1.2, 0.86, 0.72],
    extrapolate: 'clamp',
  });
  const opacity = scrollX.interpolate({
    inputRange: [centerX - ITEM_W * 2, centerX - ITEM_W, centerX, centerX + ITEM_W, centerX + ITEM_W * 2],
    outputRange: [0.22, 0.5, 1, 0.5, 0.22],
    extrapolate: 'clamp',
  });
  const isYearStart = item.month === 0;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onSelect(index)}
      style={styles.dialItem}
    >
      <Animated.View style={{ alignItems: 'center', transform: [{ scale }], opacity }}>
        <View style={[styles.tick, isYearStart && styles.tickMajor]} />
        <Text style={[styles.dialNum, isYearStart && styles.dialNumYear]}>
          {item.month + 1}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(INIT_INDEX);
  const [selectedDay, setSelectedDay] = useState(null);
  const scrollX = useRef(new Animated.Value(INIT_INDEX * ITEM_W)).current;
  const dialRef = useRef(null);
  const didInit = useRef(false);

  const centerX = (i) => i * ITEM_W + ITEM_W / 2 - SCREEN_W / 2;
  const current = MONTHS[activeIndex];
  const cells = useMemo(() => daysGrid(current.year, current.month), [current.year, current.month]);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    const id = setTimeout(() => {
      dialRef.current?.scrollTo({ x: centerX(INIT_INDEX), animated: false });
      scrollX.setValue(centerX(INIT_INDEX));
    }, 60);
    return () => clearTimeout(id);
  }, []);

  const scrollToIndex = (i) => {
    const clamped = Math.max(0, Math.min(MONTHS.length - 1, i));
    dialRef.current?.scrollTo({ x: centerX(clamped), animated: true });
  };

  const onMomentumEnd = (e) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.max(0, Math.min(MONTHS.length - 1, Math.round((x + SCREEN_W / 2 - ITEM_W / 2) / ITEM_W)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
      setSelectedDay(null);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.brand}>日历</Text>
          <Text style={styles.enMonth}>{EN_MONTHS[current.month]}</Text>
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.bigMonth}>{current.month + 1}</Text>
          <View style={styles.titleSide}>
            <Text style={styles.monthUnit}>月</Text>
            <Text style={styles.year}>{current.year}</Text>
          </View>
        </View>
      </View>

      <View style={styles.weekBar}>
        {WEEKDAYS.map((w) => (
          <Text key={w} style={styles.weekLabel}>{w}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (d === null) return <View key={i} style={styles.cell} />;
          const isToday =
            d === today.getDate() &&
            current.month === today.getMonth() &&
            current.year === today.getFullYear();
          const isSelected = selectedDay === d && !isToday;
          return (
            <TouchableOpacity
              key={i}
              style={styles.cell}
              onPress={() => setSelectedDay(d)}
              activeOpacity={0.6}
            >
              <View style={[styles.dayWrap, isToday && styles.todayWrap, isSelected && styles.selWrap]}>
                <Text style={[styles.dayNum, isToday && styles.todayNum, isSelected && styles.selNum]}>
                  {d}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.dialSection}>
        <View style={styles.centerPointer} />
        <ScrollView
          ref={dialRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM_W}
          decelerationRate="fast"
          contentContainerStyle={{
            paddingHorizontal: SCREEN_W / 2 - ITEM_W / 2,
          }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true }
          )}
          onMomentumScrollEnd={onMomentumEnd}
          onScrollEndDrag={onMomentumEnd}
          scrollEventThrottle={16}
        >
          {MONTHS.map((_, i) => (
            <DialItem key={i} index={i} scrollX={scrollX} onSelect={scrollToIndex} />
          ))}
        </ScrollView>
        <View style={styles.dialHint}>
          <Text style={styles.hintText}>左右滑动切换月份</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 28,
    paddingTop: 14,
    paddingBottom: 18,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 15,
    color: '#111111',
    letterSpacing: 2,
    fontWeight: '500',
  },
  enMonth: {
    fontSize: 11,
    color: '#A0A0A0',
    letterSpacing: 2.5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 28,
  },
  bigMonth: {
    fontSize: 84,
    lineHeight: 88,
    color: '#111111',
    fontWeight: '200',
    letterSpacing: -3,
  },
  titleSide: {
    marginLeft: 10,
    marginBottom: 12,
  },
  monthUnit: {
    fontSize: 22,
    color: '#111111',
    fontWeight: '300',
  },
  year: {
    fontSize: 15,
    color: '#9A9A9A',
    marginTop: 2,
    letterSpacing: 1,
  },
  weekBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EBEBEB',
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: '#A0A0A0',
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  cell: {
    width: (SCREEN_W - 40) / 7,
    height: (SCREEN_W - 40) / 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayWrap: {
    backgroundColor: '#111111',
  },
  selWrap: {
    backgroundColor: '#F0F0F0',
  },
  dayNum: {
    fontSize: 18,
    color: '#111111',
    fontWeight: '300',
  },
  todayNum: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  selNum: {
    color: '#111111',
    fontWeight: '500',
  },
  dialSection: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 28,
  },
  centerPointer: {
    position: 'absolute',
    left: SCREEN_W / 2,
    bottom: 96,
    width: 1,
    height: 44,
    backgroundColor: '#111111',
    zIndex: 2,
  },
  dialItem: {
    width: ITEM_W,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    width: 1,
    height: 10,
    backgroundColor: '#111111',
    marginBottom: 10,
  },
  tickMajor: {
    height: 18,
  },
  dialNum: {
    fontSize: 15,
    color: '#111111',
    fontWeight: '400',
  },
  dialNumYear: {
    fontWeight: '600',
  },
  dialHint: {
    alignItems: 'center',
    marginTop: 6,
  },
  hintText: {
    fontSize: 11,
    color: '#B5B5B5',
    letterSpacing: 1,
  },
});
