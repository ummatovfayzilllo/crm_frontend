"use client"

import { useAllFetchedData } from '@/lib/ui.state';
import React, { useEffect } from 'react'

function Providers({ children }: { children: React.ReactNode }) {
    
    const { fetchAll } = useAllFetchedData()

    useEffect(() => {
        if (typeof window !== 'undefined') {
            // Lazy load - sahifa ochilib bo'lgach orqa fonda yuklaydi
            const timer = setTimeout(() => {
                fetchAll().catch(console.error);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [fetchAll]);
    
    return (
        <>
            {children}
        </>
    )
}

export default Providers