import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#F9FAFB',
        surface: '#FFFFFF',
        accent: '#3B82F6',
        accentMuted: '#93C5FD',
        border: '#E5E7EB',
        textPrimary: '#111827',
        textSecondary: '#4B5563',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.10)'
      }
    }
  },
  plugins: []
}

export default config
