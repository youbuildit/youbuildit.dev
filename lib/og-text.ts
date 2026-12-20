export type ShareImageType = 'home' | 'challenges' | 'challenge' | 'docs';

export const clipTitle = (title: string, max = 84) =>
  title.length <= max
    ? title
    : `${title
        .slice(0, max + 1)
        .replace(/[\s,]+\S*$/, '')
        .slice(0, max)}…`;

// The words one share picture carries, read from the /api/og query.
export function shareImageText(query: URLSearchParams) {
  const type = (query.get('type') ?? 'home') as ShareImageType;
  const title =
    type === 'home'
      ? 'Less watching. More building.'
      : clipTitle(query.get('title') ?? 'You Build It');
  const own = title.match(/^(build your own) (.{1,18})$/i);
  const [lead, rest] =
    type === 'home'
      ? ['Less watching.', 'More building.']
      : own
        ? [own[1], own[2]]
        : ['', title];
  // A long slug would push the command off the picture.
  const slug = (query.get('slug') ?? '').replace(/^build-your-own-/, '');
  const name = slug.length > 28 ? `${slug.slice(0, 28)}…` : slug;

  return {
    lead,
    rest,
    // A title that does not split wraps freely, and three lines at 116 would
    // push the address off the picture.
    size: title.length <= (lead ? 30 : 20) ? 116 : title.length <= 48 ? 92 : 76,
    // Past this a title can take four lines, which only fit set closer.
    tight: title.length > 64,
    level: type === 'challenge' ? query.get('difficulty') : null,
    command: {
      home: 'git init',
      challenges: 'ls challenges',
      challenge: `build ${name}`,
      docs: `read ${name}`,
    }[type],
    facts: {
      home: 'Free coding challenges',
      challenges: 'Beginner to advanced',
      challenge: [query.get('difficulty'), query.get('time')]
        .filter(Boolean)
        .join(', '),
      docs: 'Docs',
    }[type],
  };
}
