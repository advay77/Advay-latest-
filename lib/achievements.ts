export type AchKey = 'shell' | 'first' | 'exterminator' | 'sudo' | 'neofetch' | 'matrix' | 'theme' | 'hire';

export const achievements: { k: AchKey; name: string; desc: string; hint: string }[] = [
  { k: 'shell', name: 'Shell access', desc: 'Opened the terminal', hint: 'There is a shell on this page…' },
  { k: 'first', name: 'First blood', desc: 'Squashed your first bug', hint: 'Something is crawling around…' },
  { k: 'exterminator', name: 'Exterminator', desc: 'Squashed all 8 bugs', hint: 'Leave none alive' },
  { k: 'sudo', name: 'Nice try', desc: 'Tried sudo in the terminal', hint: 'Admins only…' },
  { k: 'neofetch', name: 'Power user', desc: 'Ran neofetch', hint: 'Show me your specs' },
  { k: 'matrix', name: 'Red pill', desc: 'Entered the matrix', hint: 'Follow the white rabbit' },
  { k: 'theme', name: 'Day & night', desc: 'Switched the theme', hint: 'Lights on, lights off' },
  { k: 'hire', name: 'Talent scout', desc: 'Tried to hire Advay', hint: 'The best decision on this page' },
];
