import { useMemo, useState } from 'react'

const rawIcons = import.meta.glob('../../assets/tokens/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

// Tạo map: tên file (không phân biệt hoa/thường) -> URL
const localIcons: Record<string, string> = {};
for (const [path, url] of Object.entries(rawIcons)) {
  const file = path.split('/').pop()!;           // ETH.svg
  const name = file.replace(/\.svg$/i, '').toLowerCase(); // eth
  localIcons[name] = url;
}

function resolveLocal(symbol?: string) {
  if (!symbol) return undefined;
  return localIcons[symbol.toLowerCase()];
}

export default function TokenIcon({
  symbol,
  size = 24,
}: {
  symbol?: string;
  size?: number;
}) {
  const [broken, setBroken] = useState(false);
  const src = useMemo(() => resolveLocal(symbol), [symbol]);

  if (!symbol || !src || broken) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 999,
          background: '#1c2944',
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={symbol}
      width={size}
      height={size}
      onError={() => setBroken(true)}
      style={{ borderRadius: '50%' }}
    />
  );
}
