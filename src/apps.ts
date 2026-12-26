export const apps = {
  trackable: {
    name: 'Handy',
    href: 'https://handy.strykr.dev/',
    description: ['Practise Auslan', 'with your webcam.'],
    color: '#64e9be',
    background: 'linear-gradient(155deg, #203d38 0%, #091514 100%)',
  },
  stillwater: {
    name: 'Stillwater',
    description: ['Explore a 3D world', 'in your browser.'],
    color: '#83AAFF',
    background: 'linear-gradient(160deg, #566A9A 0%, #303748 52%, #141C32 100%)',
  },
  tempo: {
    name: 'Tempo',
    description: ['Time your focus', 'sessions and breaks.'],
    color: '#FF7847',
    background: 'linear-gradient(155deg,#FFA573,#D73929)',
  },
  folio: {
    name: 'Folio',
    description: ['Save links to', 'read later.'],
    color: '#53E8C7',
    background: 'linear-gradient(155deg,#8EE3CE,#0D806E)',
  },
} as const;

export function appHref(app: (typeof apps)[keyof typeof apps]) {
  return 'href' in app ? app.href : undefined;
}
