import { useEffect, useState } from 'react'
import { fetchPrices, type PriceToken } from '../services/prices'


export function usePrices() {
    const [tokens, setTokens] = useState<PriceToken[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string>('')


    useEffect(() => {
        let cancelled = false
            ; (async () => {
                try {
                    setLoading(true)
                    const list = await fetchPrices()
                    if (!cancelled) setTokens(list)
                } catch (e: unknown) {
                    if (!cancelled) setError(e instanceof Error ? e.message : 'Error loading prices')
                } finally {
                    if (!cancelled) setLoading(false)
                }
            })()
        return () => { cancelled = true }
    }, [])
    console.log("tokens from hook", tokens)


    return { tokens, loading, error }
}