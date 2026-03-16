# Neo-Brutalism Theme

Bold, raw, high-contrast design with thick black borders, offset shadows, and loud colors. Reference: Gumroad.com, Figma community brutalist designs.

## Design Tokens

### Colors
| Token | Value | Tailwind |
|-------|-------|----------|
| Background | `#FFFFFF` | `bg-white` |
| Surface | `#FF6B6B` / `#4ECDC4` / `#FFE66D` | rotate per section |
| Border | `#000000` | `border-black` |
| Text Primary | `#000000` | `text-black` |
| Text Secondary | `#000000` | `text-black` (no gray) |
| Accent | `#FF6B6B` | `bg-[#FF6B6B]` |

### Typography
- Font: `font-mono` or heavy sans. Weight: `font-bold` to `font-black`. Headings: `text-2xl font-black uppercase tracking-wide`. Body: `text-sm font-bold`.

### Spacing & Radius
- Padding: `p-5` cards, `px-6 py-3` buttons. Border-radius: `rounded-none`.

### Shadows & Borders
- Border: `border-2 border-black` (minimum 2px). Shadow: `shadow-[4px_4px_0_#000]`.

## Component Patterns

| Component | Classes |
|-----------|---------|
| Card | `bg-[#FFE66D] border-2 border-black rounded-none p-5 shadow-[4px_4px_0_#000]` |
| Button | `bg-[#FF6B6B] border-2 border-black rounded-none px-6 py-3 text-sm font-black uppercase text-black shadow-[4px_4px_0_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all` |
| Input | `border-2 border-black rounded-none px-4 py-3 text-sm font-bold focus:outline-none focus:shadow-[2px_2px_0_#000]` |
| Badge | `bg-[#4ECDC4] border-2 border-black rounded-none px-3 py-1 text-xs font-black uppercase` |
| Table row | `border-b-2 border-black text-sm font-bold py-3` |

## Example Card

```tsx
export function BrutalCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-[#FFE66D] border-2 border-black p-5 shadow-[4px_4px_0_#000]">
      <h3 className="text-lg font-black uppercase text-black">{title}</h3>
      <p className="mt-2 text-sm font-bold text-black">{description}</p>
      <button className="mt-4 bg-[#FF6B6B] border-2 border-black px-6 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
        Click me
      </button>
    </div>
  );
}
```

## DO
1. Use `border-2 border-black` on everything — borders define this theme.
2. Apply offset solid shadows (`4px_4px_0_#000`) on all interactive elements.
3. Use bold/black font weight everywhere — no `font-light` or `font-normal`.
4. Pick 3-4 loud, contrasting fill colors and rotate them across sections.
5. On hover, shift shadow inward + translate element to simulate press.

## DON'T
1. Use `rounded-lg` or any soft radius — keep `rounded-none`.
2. Apply soft/blurred shadows (`shadow-md`, `shadow-lg`) — only hard offset.
3. Use gray or muted text — everything is `text-black`.
4. Add smooth `ease-in-out` transitions — keep movement abrupt or use `transition-all` with short duration.
5. Use gradients — all fills must be solid, flat colors.
