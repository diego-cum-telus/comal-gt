import { summarize } from './logic';
import React, { useState, useEffect } from 'react';
import { Pressable, View, Text, StyleSheet, StatusBar, ScrollView } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Path, Ellipse } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import menu from './seed.json';

const chili = '#872816',
  mango = '#ffbd41',
  ink = '#391e13',
  paper = '#fffbef',
  green = '#155942';
const key = 'comal-gt:orders-v1';
const hours = ['12:00', '12:30', '13:00', '13:30'];
function Dish({ i }) {
  return (
    <Svg width={62} height={62} viewBox="0 0 72 72">
      <Circle cx={36} cy={36} r={34} fill="#ead7ae" />
      <Circle cx={36} cy={36} r={31} fill={paper} />
      <Circle
        cx={36}
        cy={36}
        r={26}
        fill={['#c2541e', '#6f9339', '#f4c667', '#aa3261', '#d74c23', '#df7932'][i % 6]}
      />
      <Path fill="#fff4d0" d="M14 23Q22 7 44 12L40 17L43 21L37 24L34 31L29 30L26 35L15 32Z" />
      <Ellipse
        cx={42}
        cy={42}
        rx={15}
        ry={10}
        fill={i === 2 ? '#c86c23' : '#6d321d'}
        rotation={-35}
        origin="42,42"
      />
      <Path fill={mango} d="M26 46l10 5-6 8-9-7zM49 24l9 6-5 7-9-8z" />
      <Path fill={green} d="M36 39Q15 43 23 35Q15 22 35 33Q32 13 43 22Q47 29 36 39" />
    </Svg>
  );
}
function Tap({ id, label, children, onPress, style, disabled }) {
  return (
    <Pressable
      testID={id}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.tap, style, { opacity: disabled ? 0.45 : pressed ? 0.6 : 1 }]}
    >
      {children || <Text style={s.bold}>{label}</Text>}
    </Pressable>
  );
}
function Kitchen() {
  const [cart, set] = useState({}),
    [page, go] = useState('menu'),
    [hour, pick] = useState(0),
    [orders, load] = useState(null),
    [error, warn] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((v) => load(JSON.parse(v) || []))
      .catch(() => {
        warn(true);
        load([]);
      });
  }, []);
  const { rows, total, count } = summarize(menu, cart);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const date = tomorrow.getDate() + '/' + (tomorrow.getMonth() + 1) + '/' + tomorrow.getFullYear();
  function update(next) {
    load(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => warn(true));
  }
  function save() {
    if (!count || !orders) return;
    update([{ rows, total, time: date + ' · ' + hours[hour], id: Date.now() }, ...orders]);
    set({});
    go('receipt');
  }
  const browsing = page === 'menu',
    review = page === 'review';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: mango }}>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1, backgroundColor: paper }}>
        <View style={s.top}>
          <View style={s.row}>
            <Text style={s.brand}>Comal</Text>
            <Tap
              id="orders"
              label={browsing ? 'Mis pedidos' : 'Menú'}
              style={s.tab}
              onPress={() => go(browsing ? 'history' : 'menu')}
            />
          </View>
          <Text style={s.bold}>Cocina de barrio / Zona 10</Text>
        </View>
        <ScrollView key={page} contentContainerStyle={{ padding: 19, paddingBottom: 42, gap: 12 }}>
          {error && <Text style={s.note}>No se pudo acceder al almacenamiento local.</Text>}
          <Text style={s.title}>
            {browsing
              ? 'Almuerzos de mañana'
              : review
                ? 'Hora de retiro'
                : page === 'receipt'
                  ? 'Pedido guardado'
                  : 'Mis pedidos'}
          </Text>
          <Text style={s.note}>
            {browsing || review
              ? 'Retiro el ' + date + ' · Simulación local'
              : 'Solo en este dispositivo. No se envió a cocina.'}
          </Text>
          {review && (
            <View style={s.row}>
              {hours.map((t, i) => (
                <Tap
                  key={t}
                  id={i === 1 ? 'later' : 'time-' + i}
                  label={t}
                  style={[s.slot, hour === i && { backgroundColor: mango }]}
                  onPress={() => pick(i)}
                />
              ))}
            </View>
          )}
          {review || browsing ? (
            menu.map((p, i) => {
              let n = cart[i] || 0;
              if (review && !n) return null;
              return (
                <View style={[s.row, s.item]} key={i}>
                  {browsing && <Dish i={i} />}
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.bold}>{p.name}</Text>
                    {browsing && <Text style={s.note}>{p.detail}</Text>}
                    <Text style={{ color: chili, fontWeight: '900' }}>
                      Q{p.price * (review ? n : 1)}
                    </Text>
                  </View>
                  {n > 0 && (
                    <>
                      <Tap
                        id={'remove-' + i}
                        label={'Quitar ' + p.name}
                        onPress={() => set({ ...cart, [i]: n - 1 })}
                      >
                        <Feather name="minus" size={18} color={ink} />
                      </Tap>
                      <Text style={s.bold}>{n}</Text>
                    </>
                  )}
                  <Tap
                    id={'food-' + i}
                    label={'Agregar ' + p.name}
                    disabled={n >= 20}
                    style={s.plus}
                    onPress={() => set({ ...cart, [i]: n + 1 })}
                  >
                    <Feather name="plus" size={21} color={paper} />
                  </Tap>
                </View>
              );
            })
          ) : orders?.length ? (
            (page === 'receipt' ? orders.slice(0, 1) : orders).map((o) => (
              <View key={o.id} style={s.ticket}>
                <Text style={[s.bold, { color: green }]}>Retiro / {o.time}</Text>
                {o.rows.map((r) => (
                  <View key={r.i} style={s.row}>
                    <Text style={s.bold}>
                      {r.qty} × {r.name}
                    </Text>
                    <Text>Q{r.qty * r.price}</Text>
                  </View>
                ))}
                <View style={[s.row, s.rule]}>
                  <Text style={s.bold}>Total</Text>
                  <Text style={s.title}>Q{o.total}</Text>
                </View>
                <Tap
                  label="Eliminar pedido local"
                  onPress={() => {
                    update(orders.filter((a) => a.id !== o.id));
                    go('history');
                  }}
                />
              </View>
            ))
          ) : (
            <Text style={s.bold}>Todavía no hay pedidos.</Text>
          )}
        </ScrollView>
        {(browsing || review) && (
          <Tap
            id={review ? 'save' : 'checkout'}
            label={review ? 'Guardar pedido' : 'Revisar pedido'}
            disabled={!count || !orders}
            onPress={review ? save : () => go('review')}
            style={s.cta}
          >
            <Text style={s.light}>
              {review ? 'Guardar pedido' : 'Revisar pedido'} ({count})
            </Text>
            <Text style={s.light}>Q{total}</Text>
          </Tap>
        )}
      </View>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Kitchen />
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  top: { backgroundColor: mango, padding: 20, paddingTop: 9, gap: 3 },
  brand: { color: chili, fontSize: 43, fontWeight: '900', letterSpacing: -2.3 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  title: { color: ink, fontSize: 25, letterSpacing: -0.8, fontWeight: '900' },
  bold: { color: ink, fontSize: 16, fontWeight: '700' },
  note: { fontSize: 14, color: '#745140' },
  item: { borderBottomWidth: 1, borderColor: '#ecdbb9', paddingBottom: 12 },
  tap: { alignItems: 'center', justifyContent: 'center', minWidth: 40, minHeight: 44 },
  tab: { borderWidth: 1.4, borderColor: ink, paddingHorizontal: 14, borderRadius: 25 },
  slot: { backgroundColor: '#f5e6cd', borderRadius: 11, flex: 1 },
  plus: { backgroundColor: chili, borderRadius: 22, width: 44 },
  cta: {
    margin: 16,
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: green,
    padding: 19,
    borderRadius: 15,
  },
  light: { fontSize: 17, fontWeight: '800', color: paper },
  ticket: { padding: 18, gap: 20, backgroundColor: 'white', borderWidth: 1, borderColor: '#ead7ae' },
  rule: { borderTopWidth: 2, borderColor: '#ead7ae', borderStyle: 'dashed', paddingTop: 14 },
});
