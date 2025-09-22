import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type Balances = Record<string, number>

const STORAGE_KEY = 'swap:balances:v1'

function readStorage(): Balances | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return null
        const obj = JSON.parse(raw)
        if (obj && typeof obj === 'object') return obj as Balances
    } catch { }
    return null
}

function writeStorage(balances: Balances) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(balances))
    } catch { }
}

function toAmount(n: unknown): number {
    const x = Number(n)
    return Number.isFinite(x) ? x : 0
}

export function useBalances(defaults: Partial<Balances> = {}) {
    // khởi tạo từ storage, fallback defaults
    const [balances, setBalances] = useState<Balances>(() => {
        const fromStore = readStorage()
        if (fromStore) return fromStore
        const init: Balances = {}
        for (const [k, v] of Object.entries(defaults)) {
            init[k] = toAmount(v)
        }
        writeStorage(init)
        return init
    })

    // tránh write vòng lặp khi cập nhật từ storage event
    const updatingFromStorage = useRef(false)

    // ghi xuống storage mỗi khi balances đổi
    useEffect(() => {
        if (updatingFromStorage.current) {
            updatingFromStorage.current = false
            return
        }
        writeStorage(balances)
    }, [balances])

    // lắng nghe thay đổi từ tab khác
    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key !== STORAGE_KEY || e.newValue == null) return
            try {
                const next = JSON.parse(e.newValue) as Balances
                updatingFromStorage.current = true
                setBalances(next)
            } catch { }
        }
        window.addEventListener('storage', onStorage)
        return () => window.removeEventListener('storage', onStorage)
    }, [])

    const get = useCallback((symbol: string) => toAmount(balances[symbol] ?? 0), [balances])

    const set = useCallback((symbol: string, amount: number) => {
        const amt = Math.max(0, toAmount(amount))
        setBalances(prev => ({ ...prev, [symbol]: amt }))
    }, [])

    const setMany = useCallback((entries: Partial<Balances>) => {
        setBalances(prev => {
            const next = { ...prev }
            for (const [k, v] of Object.entries(entries)) {
                next[k] = Math.max(0, toAmount(v))
            }
            return next
        })
    }, [])

    const adjust = useCallback((symbol: string, delta: number) => {
        const d = toAmount(delta)
        setBalances(prev => {
            const curr = toAmount(prev[symbol] ?? 0)
            const next = Math.max(0, curr + d)
            return { ...prev, [symbol]: next }
        })
    }, [])

    const transfer = useCallback((from: string, to: string, amountFrom: number, amountTo: number) => {
        const aFrom = Math.max(0, toAmount(amountFrom))
        const aTo = Math.max(0, toAmount(amountTo))
        setBalances(prev => {
            const currFrom = toAmount(prev[from] ?? 0)
            const currTo = toAmount(prev[to] ?? 0)
            return {
                ...prev,
                [from]: Math.max(0, currFrom - aFrom),
                [to]: currTo + aTo,
            }
        })
    }, [])

    const reset = useCallback(() => {
        const base: Balances = {}
        for (const [k, v] of Object.entries(defaults)) base[k] = Math.max(0, toAmount(v))
        setBalances(base)
    }, [defaults])

    return useMemo(() => ({
        balances,
        get,
        set,
        setMany,
        adjust,
        transfer,
        reset,
    }), [balances, get, set, setMany, adjust, transfer, reset])
}
