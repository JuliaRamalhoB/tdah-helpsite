// =========================================================
// time.js — funções pequenas para lidar com horas e datas.
// Estão separadas porque quase todos os outros módulos precisam delas.
// =========================================================

// A ordem segue o Date.getDay() do JavaScript: 0 = domingo, 1 = segunda...
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

// Ordem "humana" para mostrar na interface (a semana começa na segunda).
export const ORDEM_DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];

export const NOMES_DIAS = {
  seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta',
  sex: 'Sexta', sab: 'Sábado', dom: 'Domingo',
};

import { locale } from './i18n.js';

export function pad2(n) {
  return String(n).padStart(2, '0');
}

// "14:05" → 845 (minutos desde a meia-noite). Devolve null se for inválido.
// Trabalhar com números facilita muito comparar horários ("é antes de?").
export function toMinutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm ?? '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

// 845 → "14:05"
export function fromMinutes(total) {
  return `${pad2(Math.floor(total / 60))}:${pad2(Math.floor(total % 60))}`;
}

// Segundos desde a meia-noite → "14:05" (para mostrar "próxima pausa às...")
export function segundosParaHora(seg) {
  return fromMinutes(Math.floor(seg / 60));
}

// Data → "2026-11-29". Uso a hora LOCAL de propósito: toISOString() usaria
// UTC e, à noite no Brasil, já daria o dia seguinte.
export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// "2026-11-29" → Date (meia-noite local), ou null se a data não existir
// (ex.: 2026-02-30). Confirmo refazendo a chave e comparando.
export function parseDateKey(chave) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(chave ?? '').trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return dateKey(d) === chave.trim() ? d : null;
}

export function weekdayKey(d = new Date()) {
  return DIAS_SEMANA[d.getDay()];
}

export function nowSeconds(d = new Date()) {
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
}

// 1505 segundos → "25:05"; 4000 → "1:06:40"
export function formatCountdown(segundos) {
  const s = Math.max(0, Math.ceil(segundos));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(r)}` : `${pad2(m)}:${pad2(r)}`;
}

// 1505 segundos → "25 min"; 4000 → "1h 7min" (para textos pequenos)
export function formatDuracao(segundos) {
  const min = Math.max(0, Math.ceil(segundos / 60));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h}h ${r}min` : `${h}h`;
}

// Data → "domingo, 29 de novembro" (o Intl já sabe português do Brasil)
export function formatDataLonga(d = new Date()) {
  return new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
}

// "2026-12-01" → "01/12/2026"
export function formatDataCurta(chave) {
  const [a, m, d] = chave.split('-');
  return `${d}/${m}/${a}`;
}
