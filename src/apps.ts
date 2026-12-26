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
    href: 'https://stillwater.strykr.dev/',
    description: ['Explore a 3D world', 'in your browser.'],
    color: '#83AAFF',
    background: 'linear-gradient(160deg, #566A9A 0%, #303748 52%, #141C32 100%)',
  },
} as const;

export function appHref(app: (typeof apps)[keyof typeof apps]) {
  return 'href' in app ? app.href : undefined;
}
