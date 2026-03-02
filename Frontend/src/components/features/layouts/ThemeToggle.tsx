'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useCallback } from 'react';

export function ThemeToggle() {
    const { theme, setTheme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleThemeChange = useCallback(() => {
        if (isAnimating) return;

        const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

        // Create overlay container
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: 9999;
            pointer-events: none;
            transform: translateY(-100%);
            transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            background-color: ${newTheme === 'dark' ? '#09090B' : '#FFFFFF'};
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        // Create shield icon container
        const iconContainer = document.createElement('div');
        iconContainer.style.cssText = `
            width: 80px;
            height: 80px;
            opacity: 0;
            transform: scale(0.5) rotate(-180deg);
            transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        `;

        // Shield SVG icon
        iconContainer.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="${newTheme === 'dark' ? '#0EA5E9' : '#E11D48'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>
                <path d="m9 12 2 2 4-4"/>
            </svg>
        `;

        overlay.appendChild(iconContainer);
        document.body.appendChild(overlay);
        setIsAnimating(true);

        // Trigger overlay animation
        requestAnimationFrame(() => {
            overlay.style.transform = 'translateY(0)';
        });

        // Show and animate icon
        setTimeout(() => {
            iconContainer.style.opacity = '1';
            iconContainer.style.transform = 'scale(1) rotate(0deg)';
        }, 200);

        // Change theme when overlay covers the screen
        setTimeout(() => {
            setTheme(newTheme);
        }, 350);

        // Start hiding icon
        setTimeout(() => {
            iconContainer.style.opacity = '0';
            iconContainer.style.transform = 'scale(1.2) rotate(15deg)';
        }, 500);

        // Slide overlay down and remove
        setTimeout(() => {
            overlay.style.transform = 'translateY(100%)';
        }, 550);

        // Clean up
        setTimeout(() => {
            overlay.remove();
            setIsAnimating(false);
        }, 1050);
    }, [resolvedTheme, setTheme, isAnimating]);

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="h-9 w-9">
                <Sun className="h-4 w-4" />
            </Button>
        );
    }

    return (
        <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={handleThemeChange}
            disabled={isAnimating}
            title={resolvedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
            {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-yellow-500 transition-transform hover:rotate-12" />
            ) : (
                <Moon className="h-4 w-4 transition-transform hover:-rotate-12" />
            )}
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
