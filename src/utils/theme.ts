import { ColorTheme, TimerMode } from '../types';

export interface ThemeConfig {
  primary: string;
  primaryHover: string;
  primaryLight: string;
  primaryRing: string;
  accent: string;
  badge: string;
  progressStroke: string;
}

export const themeConfigs: Record<ColorTheme, {
  pomodoro: ThemeConfig;
  shortBreak: ThemeConfig;
  longBreak: ThemeConfig;
}> = {
  tomato: {
    pomodoro: {
      primary: 'bg-[#FF6D5A] text-white',
      primaryHover: 'hover:bg-[#ff5640] active:bg-[#e64a35]',
      primaryLight: 'bg-[#FF6D5A]/10 text-[#FF6D5A] dark:bg-[#FF6D5A]/20 dark:text-[#ff8a7a]',
      primaryRing: 'ring-[#FF6D5A]/40',
      accent: 'text-[#FF6D5A] dark:text-[#ff8a7a]',
      badge: 'bg-[#FF6D5A]/15 text-[#e64a35] dark:bg-[#FF6D5A]/25 dark:text-[#ff9c8f] border border-[#FF6D5A]/30',
      progressStroke: '#FF6D5A',
    },
    shortBreak: {
      primary: 'bg-[#24C789] text-white',
      primaryHover: 'hover:bg-[#1fa975] active:bg-[#1a9063]',
      primaryLight: 'bg-[#24C789]/10 text-[#1a9063] dark:bg-[#24C789]/20 dark:text-[#45dfa4]',
      primaryRing: 'ring-[#24C789]/40',
      accent: 'text-[#24C789] dark:text-[#45dfa4]',
      badge: 'bg-[#24C789]/15 text-[#167853] dark:bg-[#24C789]/25 dark:text-[#65ebb8] border border-[#24C789]/30',
      progressStroke: '#24C789',
    },
    longBreak: {
      primary: 'bg-[#7E5BEF] text-white',
      primaryHover: 'hover:bg-[#6d46eb] active:bg-[#5b32e0]',
      primaryLight: 'bg-[#7E5BEF]/10 text-[#6d46eb] dark:bg-[#7E5BEF]/20 dark:text-[#a28af7]',
      primaryRing: 'ring-[#7E5BEF]/40',
      accent: 'text-[#7E5BEF] dark:text-[#a28af7]',
      badge: 'bg-[#7E5BEF]/15 text-[#5b32e0] dark:bg-[#7E5BEF]/25 dark:text-[#b8a4f9] border border-[#7E5BEF]/30',
      progressStroke: '#7E5BEF',
    },
  },
  forest: {
    pomodoro: {
      primary: 'bg-[#24C789] text-white',
      primaryHover: 'hover:bg-[#1fa975] active:bg-[#1a9063]',
      primaryLight: 'bg-[#24C789]/10 text-[#167853] dark:bg-[#24C789]/20 dark:text-[#45dfa4]',
      primaryRing: 'ring-[#24C789]/40',
      accent: 'text-[#24C789] dark:text-[#45dfa4]',
      badge: 'bg-[#24C789]/15 text-[#167853] dark:bg-[#24C789]/25 dark:text-[#65ebb8] border border-[#24C789]/30',
      progressStroke: '#24C789',
    },
    shortBreak: {
      primary: 'bg-[#00B4D8] text-white',
      primaryHover: 'hover:bg-[#0096c7] active:bg-[#0077b6]',
      primaryLight: 'bg-[#00B4D8]/10 text-[#0077b6] dark:bg-[#00B4D8]/20 dark:text-[#48cae4]',
      primaryRing: 'ring-[#00B4D8]/40',
      accent: 'text-[#00B4D8] dark:text-[#48cae4]',
      badge: 'bg-[#00B4D8]/15 text-[#0077b6] dark:bg-[#00B4D8]/25 dark:text-[#90e0ef] border border-[#00B4D8]/30',
      progressStroke: '#00B4D8',
    },
    longBreak: {
      primary: 'bg-[#FFB703] text-zinc-900',
      primaryHover: 'hover:bg-[#fb8500] active:bg-[#e07500]',
      primaryLight: 'bg-[#FFB703]/10 text-[#b35900] dark:bg-[#FFB703]/20 dark:text-[#ffd166]',
      primaryRing: 'ring-[#FFB703]/40',
      accent: 'text-[#fb8500] dark:text-[#ffd166]',
      badge: 'bg-[#FFB703]/15 text-[#b35900] dark:bg-[#FFB703]/25 dark:text-[#ffe082] border border-[#FFB703]/30',
      progressStroke: '#FFB703',
    },
  },
  twilight: {
    pomodoro: {
      primary: 'bg-[#7E5BEF] text-white',
      primaryHover: 'hover:bg-[#6d46eb] active:bg-[#5b32e0]',
      primaryLight: 'bg-[#7E5BEF]/10 text-[#6d46eb] dark:bg-[#7E5BEF]/20 dark:text-[#a28af7]',
      primaryRing: 'ring-[#7E5BEF]/40',
      accent: 'text-[#7E5BEF] dark:text-[#a28af7]',
      badge: 'bg-[#7E5BEF]/15 text-[#5b32e0] dark:bg-[#7E5BEF]/25 dark:text-[#b8a4f9] border border-[#7E5BEF]/30',
      progressStroke: '#7E5BEF',
    },
    shortBreak: {
      primary: 'bg-[#EA4B71] text-white',
      primaryHover: 'hover:bg-[#d9385f] active:bg-[#c2274d]',
      primaryLight: 'bg-[#EA4B71]/10 text-[#d9385f] dark:bg-[#EA4B71]/20 dark:text-[#f47895]',
      primaryRing: 'ring-[#EA4B71]/40',
      accent: 'text-[#EA4B71] dark:text-[#f47895]',
      badge: 'bg-[#EA4B71]/15 text-[#c2274d] dark:bg-[#EA4B71]/25 dark:text-[#f8a3b7] border border-[#EA4B71]/30',
      progressStroke: '#EA4B71',
    },
    longBreak: {
      primary: 'bg-[#3A86FF] text-white',
      primaryHover: 'hover:bg-[#2575fc] active:bg-[#1a65e8]',
      primaryLight: 'bg-[#3A86FF]/10 text-[#2575fc] dark:bg-[#3A86FF]/20 dark:text-[#70a7ff]',
      primaryRing: 'ring-[#3A86FF]/40',
      accent: 'text-[#3A86FF] dark:text-[#70a7ff]',
      badge: 'bg-[#3A86FF]/15 text-[#1a65e8] dark:bg-[#3A86FF]/25 dark:text-[#a3c7ff] border border-[#3A86FF]/30',
      progressStroke: '#3A86FF',
    },
  },
  ocean: {
    pomodoro: {
      primary: 'bg-[#00B4D8] text-white',
      primaryHover: 'hover:bg-[#0096c7] active:bg-[#0077b6]',
      primaryLight: 'bg-[#00B4D8]/10 text-[#0077b6] dark:bg-[#00B4D8]/20 dark:text-[#48cae4]',
      primaryRing: 'ring-[#00B4D8]/40',
      accent: 'text-[#00B4D8] dark:text-[#48cae4]',
      badge: 'bg-[#00B4D8]/15 text-[#0077b6] dark:bg-[#00B4D8]/25 dark:text-[#90e0ef] border border-[#00B4D8]/30',
      progressStroke: '#00B4D8',
    },
    shortBreak: {
      primary: 'bg-[#24C789] text-white',
      primaryHover: 'hover:bg-[#1fa975] active:bg-[#1a9063]',
      primaryLight: 'bg-[#24C789]/10 text-[#167853] dark:bg-[#24C789]/20 dark:text-[#45dfa4]',
      primaryRing: 'ring-[#24C789]/40',
      accent: 'text-[#24C789] dark:text-[#45dfa4]',
      badge: 'bg-[#24C789]/15 text-[#167853] dark:bg-[#24C789]/25 dark:text-[#65ebb8] border border-[#24C789]/30',
      progressStroke: '#24C789',
    },
    longBreak: {
      primary: 'bg-[#FF6D5A] text-white',
      primaryHover: 'hover:bg-[#ff5640] active:bg-[#e64a35]',
      primaryLight: 'bg-[#FF6D5A]/10 text-[#FF6D5A] dark:bg-[#FF6D5A]/20 dark:text-[#ff8a7a]',
      primaryRing: 'ring-[#FF6D5A]/40',
      accent: 'text-[#FF6D5A] dark:text-[#ff8a7a]',
      badge: 'bg-[#FF6D5A]/15 text-[#e64a35] dark:bg-[#FF6D5A]/25 dark:text-[#ff9c8f] border border-[#FF6D5A]/30',
      progressStroke: '#FF6D5A',
    },
  },
  minimal: {
    pomodoro: {
      primary: 'bg-[#181F32] text-white dark:bg-white dark:text-[#0C101C]',
      primaryHover: 'hover:bg-[#242D45] dark:hover:bg-slate-200 active:scale-[0.98]',
      primaryLight: 'bg-slate-100 text-slate-800 dark:bg-[#1A2238] dark:text-slate-200',
      primaryRing: 'ring-slate-400/30',
      accent: 'text-slate-900 dark:text-slate-100',
      badge: 'bg-slate-100 text-slate-800 dark:bg-[#1A2238] dark:text-slate-200 border border-slate-200 dark:border-slate-700',
      progressStroke: '#FF6D5A',
    },
    shortBreak: {
      primary: 'bg-[#242D45] text-white dark:bg-slate-300 dark:text-slate-900',
      primaryHover: 'hover:bg-[#2F3A57] dark:hover:bg-slate-400 active:scale-[0.98]',
      primaryLight: 'bg-slate-100 text-slate-700 dark:bg-[#1A2238] dark:text-slate-300',
      primaryRing: 'ring-slate-400/30',
      accent: 'text-slate-700 dark:text-slate-300',
      badge: 'bg-slate-100 text-slate-700 dark:bg-[#1A2238] dark:text-slate-300 border border-slate-200 dark:border-slate-700',
      progressStroke: '#24C789',
    },
    longBreak: {
      primary: 'bg-[#181F32] text-white dark:bg-slate-200 dark:text-slate-900',
      primaryHover: 'hover:bg-[#242D45] dark:hover:bg-slate-300 active:scale-[0.98]',
      primaryLight: 'bg-slate-100 text-slate-800 dark:bg-[#1A2238] dark:text-slate-200',
      primaryRing: 'ring-slate-400/30',
      accent: 'text-slate-800 dark:text-slate-200',
      badge: 'bg-slate-100 text-slate-800 dark:bg-[#1A2238] dark:text-slate-200 border border-slate-200 dark:border-slate-700',
      progressStroke: '#7E5BEF',
    },
  },
};

export const getThemeConfig = (theme: ColorTheme, mode: TimerMode): ThemeConfig => {
  const t = themeConfigs[theme] || themeConfigs.tomato;
  return t[mode] || t.pomodoro;
};
