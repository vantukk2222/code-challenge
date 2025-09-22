import { useMemo, useState } from 'react'
import styles from './TokenSelect.module.css'
import TokenIcon from '../TokenIcon/TokenIcon'
import type { PriceToken } from '../../services/prices'
import { fmt } from '../../utils/format'
import type { Balances } from '../../hooks/useBalances'

export default function TokenSelect({
  balances,
  tokens,
  onPick,
}: {
  balances: Balances
  tokens: PriceToken[]
  onPick: (t: PriceToken | null) => void
}) {
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return tokens

    return tokens.filter(token =>
      token.currency.toLowerCase().includes(query)
    )
  }, [tokens, q])

  return (
    <>
      <div className={styles.dropdownBackdrop} onClick={() => onPick(null)} />
      <div className={styles.dropdown}>
        <div className={styles.header}>
          <input
            autoFocus
            className={styles.search}
            placeholder="Search token"
            value={q}
            onChange={e => setQ(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className={styles.list}>
          {filtered.map((t, i) => (
            <div key={`${t.currency}-${i}`} className={styles.item} onClick={() => onPick(t)}>
              <TokenIcon symbol={t.currency} size={28} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{t.currency}</div>
                <div style={{ color: '#8b99b2', fontSize: '0.6875rem' }}>${t.price.toFixed(4)}</div>
              </div>
              <div className={styles.right}>{fmt(balances[t.currency] ?? 0, 6)}{' '}</div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className={styles.item} style={{ justifyContent: 'center', color: '#8b99b2', fontSize: '0.875rem' }}>No results</div>
          )}
        </div>
      </div>
    </>
  )
}