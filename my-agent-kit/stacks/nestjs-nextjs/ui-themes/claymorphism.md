# Claymorphism Theme

Soft, puffy, 3D clay-like elements with double shadows, large rounded corners, and pastel colors. Reference: Claymorphism.com examples.

## Design Tokens

### Colors
| Token | Value | Tailwind |
|-------|-------|----------|
| Background | `#F9F1F0` | `bg-[#F9F1F0]` |
| Surface | `#FFFFFF` | `bg-white` |
| Text Primary | `#2D2235` | `text-[#2D2235]` |
| Text Secondary | `#8E7E94` | `text-[#8E7E94]` |
| Accent | `#E07BE0` | `text-[#E07BE0]` |
| Pastel Blue | `#B8D4E3` | `bg-[#B8D4E3]` |
| Pastel Pink | `#F2C6DE` | `bg-[#F2C6DE]` |

### Typography
- Font: `font-sans` (Nunito or system rounded). Weight: `font-semibold` to `font-bold`. Headings: `text-xl font-bold text-[#2D2235]`. Body: `text-sm text-[#8E7E94]`.

### Spacing & Radius
- Padding: `p-6` cards, `px-6 py-3` buttons. Border-radius: `rounded-2xl` to `rounded-3xl`.

### Shadows
- Outer: `shadow-[0_8px_30px_rgba(0,0,0,0.08)]`. Inset highlight: `shadow-[inset_0_-3px_6px_rgba(0,0,0,0.06),inset_0_2px_4px_rgba(255,255,255,0.8)]`. Combined for clay effect.

## Component Patterns

| Component | Classes |
|-----------|---------|
| Card | `bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.08),inset_0_-3px_6px_rgba(0,0,0,0.06),inset_0_2px_4px_rgba(255,255,255,0.8)]` |
| Button | `bg-[#E07BE0] rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-[0_4px_14px_rgba(224,123,224,0.3),inset_0_-2px_4px_rgba(0,0,0,0.1),inset_0_2px_4px_rgba(255,255,255,0.3)] hover:scale-[1.02] transition-transform` |
| Input | `bg-[#F9F1F0] rounded-2xl px-4 py-3 text-sm shadow-[inset_0_2px_6px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-[#E07BE0]/30` |
| Badge | `bg-[#F2C6DE] rounded-full px-3 py-1 text-xs font-bold text-[#2D2235]` |
| Table row | `border-b border-[#F2C6DE]/50 text-sm text-[#8E7E94] py-3` |

## Example Card

```tsx
export function ClayCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.08),inset_0_-3px_6px_rgba(0,0,0,0.06),inset_0_2px_4px_rgba(255,255,255,0.8)]">
      <h3 className="text-lg font-bold text-[#2D2235]">{title}</h3>
      <p className="mt-2 text-sm text-[#8E7E94]">{description}</p>
      <button className="mt-4 bg-[#E07BE0] rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-[0_4px_14px_rgba(224,123,224,0.3),inset_0_-2px_4px_rgba(0,0,0,0.1),inset_0_2px_4px_rgba(255,255,255,0.3)] hover:scale-[1.02] transition-transform">
        Continue
      </button>
    </div>
  );
}
```

## DO
1. Always combine outer shadow + inset bottom shadow + inset top highlight.
2. Use `rounded-2xl` minimum — rounder is better for the clay look.
3. Stick to pastel/soft colors — pinks, light blues, lavenders, creams.
4. Add `hover:scale-[1.02] transition-transform` for a gentle lift on hover.
5. Keep backgrounds soft gradients (`from-[#F9F1F0] to-[#E8DFE8]`).

## DON'T
1. Use sharp corners (`rounded-none`, `rounded-sm`) — breaks the puffy aesthetic.
2. Use black or harsh borders — clay elements have no visible borders.
3. Apply hard offset shadows (`4px 4px 0`) — only soft, diffused shadows.
4. Use saturated/neon colors — keep everything pastel and warm.
5. Skip the inset shadow — without it, elements look flat, not clay-like.
