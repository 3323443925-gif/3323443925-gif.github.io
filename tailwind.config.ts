import type { Config } from 'tailwindcss';

const CJK_SANS = [
  '"PingFang SC"',
  '"HarmonyOS Sans SC"',
  '"Hiragino Sans GB"',
  '"Noto Sans SC"',
  '"Microsoft YaHei"',
  'system-ui',
  'sans-serif',
];

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FBFAF8',
        surface: '#FFFFFF',
        mist: '#F3F1EE',
        line: '#E6E2DC',
        ink: '#0E1525',
        'ink-soft': '#3A4458',
        muted: '#6B7487',
        'logo-gray': '#8A92A3',
        iris: '#5B4BFF',
        'iris-tint': '#EEEBFF',
        positive: '#12A26B',
        'positive-tint': '#E6F6EE',
        caution: '#D98B06',
        'caution-tint': '#FFF4DB',
        negative: '#E5484D',
        'negative-tint': '#FDECEC',
        'g-cream': '#FFF1E4',
        'g-apricot': '#FF9E7A',
        'g-lilac': '#B39DFF',
        'g-glacier': '#8FD3FF',
        'g-butter': '#FFE08A',
        'g-seafoam': '#9EECD0',
      },
      fontFamily: {
        display: ['"Instrument Sans Variable"', ...CJK_SANS],
        sans: ['"Inter Variable"', ...CJK_SANS],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        container: '1200px',
      },
      borderRadius: {
        panel: '20px',
        frame: '28px',
        cta: '32px',
      },
      boxShadow: {
        panel:
          '0 1px 2px rgba(14,21,37,0.05), 0 12px 28px -8px rgba(14,21,37,0.12), 0 28px 60px -22px rgba(76,56,160,0.14)',
        lift: '0 2px 6px rgba(14,21,37,0.04), 0 18px 36px -12px rgba(14,21,37,0.13)',
        card: '0 1px 2px rgba(14,21,37,0.03), 0 6px 20px -10px rgba(14,21,37,0.08)',
        obsidian:
          'inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 2px rgba(14,21,37,0.16), 0 8px 20px -6px rgba(14,21,37,0.24)',
      },
    },
  },
  plugins: [],
} satisfies Config;
