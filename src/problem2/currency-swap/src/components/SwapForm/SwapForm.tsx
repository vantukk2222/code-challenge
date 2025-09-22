import { useEffect, useMemo, useState } from 'react'
import { usePrices } from '../../hooks/usePrices'
import { fmt } from '../../utils/format'
import TokenIcon from '../TokenIcon/TokenIcon'
import TokenSelect from '../TokenSelect/TokenSelect'
import styles from './SwapForm.module.css'
import { useBalances } from '../../hooks/useBalances'

export default function SwapForm() {
    const { tokens, loading, error } = usePrices()
    const sorted = useMemo(() => [...tokens].sort((a, b) => a.currency.localeCompare(b.currency)), [tokens])
    const map = useMemo(() => new Map(sorted.map(t => [t.currency, t])), [sorted])

    // Dùng default an toàn; đồng bộ lại khi prices load
    const [from, setFrom] = useState<string>('ETH')
    const [to, setTo] = useState<string>('USDC')
    const [amountIn, setAmountIn] = useState('')
    const [slippage, setSlippage] = useState(0.5)
    const [feeBps] = useState(20) // 0.20%
    const [isSwapping, setIsSwapping] = useState(false)

    // Sau khi có tokens, đảm bảo from/to hợp lệ & khác nhau
    useEffect(() => {
        if (sorted.length === 0) return
        if (!from || !map.has(from)) {
            setFrom(sorted[0].currency)
        }
        if (!to || !map.has(to) || to === from) {
            const next = sorted.find(t => t.currency !== (from || sorted[0].currency))?.currency || sorted[0].currency
            setTo(next)
        }
    }, [sorted, map, from, to])
    const { balances, transfer } = useBalances({
        ETH: 100, USDC: 100, USDT: 100,
      })

    const fromTok = map.get(from)
    const toTok = map.get(to)

    const rate = useMemo(() => (fromTok && toTok ? fromTok.price / toTok.price : null), [fromTok, toTok])

    const amountOut = useMemo(() => {
        const x = parseFloat(amountIn)
        if (!rate || !Number.isFinite(x)) return 0
        const fee = (feeBps / 10_000) * x
        return Math.max(x - fee, 0) * rate
    }, [amountIn, rate, feeBps])

    const minReceived = useMemo(() => amountOut * (1 - slippage / 100), [amountOut, slippage])

    // Validation
    const valErr = useMemo(() => {
        if (!fromTok || !toTok) return 'Select tokens with prices'
        if (from === to) return 'Choose two different tokens'
        if (amountIn === '') return 'Enter an amount'
        const x = Number(amountIn)
        if (!Number.isFinite(x) || x <= 0) return 'Amount must be a positive number'
        const bal = balances[from] ?? 0
        if (x > bal) return `Insufficient ${from} balance (have ${fmt(bal, 4)})`
        return ''
    }, [fromTok, toTok, from, to, amountIn, balances])

    // Token picker
    const [picker, setPicker] = useState<'from' | 'to' | null>(null)

    const reverse = () => { const f = from; setFrom(to); setTo(f) }
    const canSwap = !loading && !error && !valErr

    const handleSwap = async () => {
        if (!canSwap) return
        setIsSwapping(true)
        await new Promise(r => setTimeout(r, 1200))
        setIsSwapping(false)
    
        const x = Number(amountIn)
        transfer(from, to, x, amountOut)  // <-- lưu vào storage
        setAmountIn('')
        alert(`Swapped ${fmt(x, 6)} ${from} → ${fmt(amountOut, 6)} ${to}`)
      }

    return (
        <div className={styles.card}>
            <div className="flex items-center justify-between pb-3">
                <div className="font-bold tracking-wide text-base sm:text-lg">Currency Swap</div>
                <div className="flex items-center gap-2 text-muted text-xs sm:text-sm">
                    <span className="hidden sm:inline">Slippage</span>
                    <span className="inline-flex items-center gap-2 bg-card border border-white/10 rounded-full px-2 sm:px-3 py-1">
                        <input
                            type="number" min={0} max={5} step={0.1}
                            value={slippage}
                            onChange={e => setSlippage(Math.max(0, Math.min(5, Number(e.target.value))))}
                            className="w-10 sm:w-14 bg-transparent outline-none text-right font-semibold text-xs sm:text-sm"
                        />
                        <span className="text-muted">%</span>
                    </span>
                </div>
            </div>

            {/* FROM */}
            <div className={styles.panel}>
                <div className={`${styles.row} mb-2`}>
                    <button
                        className={styles.tokenBtn}
                        onClick={() => setPicker(picker === 'from' ? null : 'from')}
                    >
                        <TokenIcon symbol={from} size={24} />
                        <span className="font-bold text-sm sm:text-base">{from ?? '—'}</span>
                        <span className="text-muted">▼</span>
                        {picker === 'from' && (
                            <TokenSelect
                                balances={balances}
                                tokens={sorted}
                                onPick={(t) => { setPicker(null); if (t) { setFrom(t.currency); if (t.currency === to) reverse() } }}
                            />
                        )}
                    </button>
                    <div className="grow" />
                    <div className="text-muted text-xs sm:text-sm">
                        <span className="hidden sm:inline">Balance: </span>
                        {fmt(balances[from] ?? 0, 6)}{' '}
                        <span
                            className="text-blue-600 cursor-pointer"
                            onClick={() => setAmountIn(String(balances[from] ?? 0))}
                        >MAX</span>
                    </div>
                </div>
                <div className={styles.row}>
                    <input
                        className={styles.input}
                        inputMode="decimal"
                        placeholder="0.0"
                        value={amountIn}
                        onChange={e => setAmountIn(e.target.value.replace(/[^0-9.]/g, ''))}
                    />
                    <div className="text-muted text-xs sm:text-sm">≈ ${fmt((Number(amountIn) || 0) * (fromTok?.price || 0), 2)}</div>
                </div>
            </div>

            {/* Switch */}
            <div className="grid place-items-center my-2">
                <button className={styles.switchBtn} onClick={reverse} aria-label="Switch tokens">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="sm:w-5 sm:h-5">
                        <path d="M7 7h11M7 7l3-3M7 7l3 3" stroke="#90b8ff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M17 17H6m11 0-3-3m3 3-3 3" stroke="#90b8ff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>

            {/* TO */}
            <div className={styles.panel}>
                <div className={`${styles.row} mb-2`}>
                    <button
                        className={styles.tokenBtn}
                        onClick={() => setPicker(picker === 'to' ? null : 'to')}
                    >
                        <TokenIcon symbol={to} size={24} />
                        <span className="font-bold text-sm sm:text-base">{to ?? '—'}</span>
                        <span className="text-muted">▼</span>

                    </button>
                    {picker === 'to' && (
                        <TokenSelect
                            balances={balances}
                            tokens={sorted}
                            onPick={(t) => { setPicker(null); if (t) { setTo(t.currency); if (t.currency === from) reverse() } }}
                        />
                    )}
                    <div className="grow" />
                    <div className="text-muted text-xs sm:text-sm">
                        <span className="hidden sm:inline">Balance: </span>
                        {fmt(balances[to] ?? 0, 6)}
                    </div>
                </div>
                <div className={styles.row}>
                    <div className={styles.input} style={{ opacity: 0.85 }}>{fmt(amountOut, 6)}</div>
                    <div className="text-muted text-xs sm:text-sm">≈ ${fmt(amountOut * (toTok?.price || 0), 2)}</div>
                </div>
                <div className={styles.tip}>
                    <div className="text-muted">Rate</div>
                    <div className="text-sm sm:text-base">1 {from} ≈ {fmt(rate ?? 0, 6)} {to}</div>
                </div>
                <div className={styles.tip}>
                    <div className="text-muted">Minimum received (slippage {slippage}%)</div>
                    <div className="text-sm sm:text-base">{fmt(minReceived, 6)} {to}</div>
                </div>
                <div className={styles.tip}>
                    <div className="text-muted">Fee</div>
                    <div className="text-sm sm:text-base">{feeBps / 100}%</div>
                </div>
            </div>

            {/* Status */}
            {loading && <div className="text-muted mt-2 text-sm">Loading prices…</div>}
            {error && <div className={styles.err}>{error}</div>}
            {!error && valErr && <div className={styles.err}>{valErr}</div>}
            {!error && !valErr && amountIn && <div className={styles.ok}>You're good to swap.</div>}

            <button
                disabled={!(!loading && !error && !valErr) || isSwapping}
                onClick={handleSwap}
                className="w-full mt-3 py-3 sm:py-4 rounded-xl font-extrabold text-bg text-sm sm:text-base"
                style={{ background: 'linear-gradient(90deg, #6ea8fe, #22d3ee)' }}
            >
                {isSwapping ? 'Swapping…' : 'Swap'}
            </button>
        </div>
    )
}
