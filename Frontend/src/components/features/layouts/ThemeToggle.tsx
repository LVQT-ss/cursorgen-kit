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

        // Create Lottie animation container
        const iconContainer = document.createElement('div');
        iconContainer.style.cssText = `
            width: 120px;
            height: 120px;
            opacity: 0;
            transform: scale(0.5);
            transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        `;

        // Load Lottie animation dynamically
        import('lottie-web').then((lottie) => {
            lottie.default.loadAnimation({
                container: iconContainer,
                renderer: 'svg',
                loop: false,
                autoplay: true,
                path: '/Unlock.json',
            });
        });

        overlay.appendChild(iconContainer);
        document.body.appendChild(overlay);
        setIsAnimating(true);

        // Trigger overlay animation
        requestAnimationFrame(() => {
            overlay.style.transform = 'translateY(0)';
        });

        // Show Lottie animation
        setTimeout(() => {
            iconContainer.style.opacity = '1';
            iconContainer.style.transform = 'scale(1)';
        }, 200);

        // Change theme when overlay covers the screen
        setTimeout(() => {
            setTheme(newTheme);
        }, 350);

        // Start hiding icon
        setTimeout(() => {
            iconContainer.style.opacity = '0';
            iconContainer.style.transform = 'scale(1.2)';
        }, 700);

        // Slide overlay down and remove
        setTimeout(() => {
            overlay.style.transform = 'translateY(100%)';
        }, 750);

        // Clean up
        setTimeout(() => {
            overlay.remove();
            setIsAnimating(false);
        }, 1250);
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
