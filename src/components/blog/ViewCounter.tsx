"use client";

import { useEffect } from "react";

export default function ViewCounter({ id }: { id: string }) {
    useEffect(() => {
        if (typeof window === "undefined" || navigator.webdriver) {
            return;
        }

        const storageKey = `viewed_${id}`;
        try {
            if (window.sessionStorage.getItem(storageKey)) {
                return;
            }
        } catch {
            // Ignore storage access errors
        }

        // Delay briefly so quick bounces/automated snapshots don't trigger DB writes
        const timer = window.setTimeout(() => {
            try {
                window.sessionStorage.setItem(storageKey, "1");
            } catch {
                // Ignore storage access errors
            }
            fetch(`/api/blogs/view/${id}`, { method: "POST" }).catch((err) =>
                console.error("Failed to track view:", err)
            );
        }, 3000);

        return () => window.clearTimeout(timer);
    }, [id]);

    return null; // Invisible component
}
