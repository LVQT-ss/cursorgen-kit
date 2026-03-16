# Glassmorphism Theme

Frosted-glass UI with semi-transparent layers, backdrop blur, and vibrant gradient backgrounds. Reference: Apple Vision Pro UI, iOS Control Center.

## Design Tokens

### Colors
| Token | Value | Tailwind |
|-------|-------|----------|
| Glass BG | `rgba(255,255,255,0.1)` | `bg-white/10` |
| Glass Border | `rgba(255,255,255,0.2)` | `border-white/20` |
| Text Primary | `#FFFFFF` | `text-white` |
| Text Secondary | `rgba(255,255,255,0.7)` | `text-white/70` |
| Glow Accent | `#818CF8` | `text-indigo-400` |
| Page BG | gradient mesh | `bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800` |

### Typography
- Font: `font-sans` (Inter). Weight: `font-medium`. Headings: `text-xl font-semibold text-white`. Body: `text-sm text-white/70`.

### Spacing & Radius
- Padding: `p-6` cards, `px-5 py-2.5` buttons. Border-radius: `rounded-2xl`.

### Shadows
- No black shadows. Use colored glow: `shadow-[0_8px_32px_rgba(129,140,248,0.2)]`.

## Component Patterns

| Component | Classes |
|-----------|---------|
| Card | `backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 shadow-[0_8px_32px_rgba(129,140,248,0.2)]` |
| Button | `backdrop-blur-md bg-white/15 border border-white/20 rounded-xl px-5 py-2.5 text-sm text-white font-medium hover:bg-white/25 transition-all` |
| Input | `backdrop-blur-md bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-white/40` |
| Badge | `bg-white/10 border border-white/15 rounded-full px-3 py-0.5 text-xs text-white/80` |
| Table row | `border-b border-white/10 text-sm text-white/70 py-3` |

## Example Card

```tsx
export function GlassCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 shadow-[0_8px_32px_rgba(129,140,248,0.2)]">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-white/70">{description}</p>
      <button className="mt-4 backdrop-blur-md bg-white/15 border border-white/20 rounded-xl px-5 py-2.5 text-sm text-white font-medium hover:bg-white/25 transition-all">
        Explore
      </button>
    </div>
  );
}
```

## DO
1. Always set a vibrant gradient or image as the page background.
2. Use `backdrop-blur-xl` on every glass panel — blur is the core effect.
3. Keep glass bg opacity between 5-15% (`bg-white/5` to `bg-white/15`).
4. Use colored glow shadows (`rgba(indigo)`) instead of black.
5. Layer multiple glass panels at different opacities for depth.

## DON'T
1. Use glassmorphism without a colorful background — it looks invisible on white.
2. Use opaque backgrounds (`bg-white`, `bg-gray-100`) on glass components.
3. Add black `shadow-md` or `shadow-lg` — kills the glass illusion.
4. Stack too many blur layers — causes performance issues.
5. Use dark text on glass panels — always use `text-white` or `text-white/70`.
