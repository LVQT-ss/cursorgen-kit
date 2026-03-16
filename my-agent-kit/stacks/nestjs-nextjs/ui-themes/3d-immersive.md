# 3D Immersive Theme

Depth-rich UI with perspective transforms, parallax layers, and interactive tilt effects. Reference: Stripe.com, Linear.app 3D sections.

## Design Tokens

### Colors
| Token | Value | Tailwind |
|-------|-------|----------|
| Background | `#0A0A0F` | `bg-[#0A0A0F]` |
| Surface | `#16161D` | `bg-[#16161D]` |
| Border | `#2A2A35` | `border-[#2A2A35]` |
| Text Primary | `#F0F0F5` | `text-[#F0F0F5]` |
| Text Secondary | `#8888A0` | `text-[#8888A0]` |
| Accent | `#635BFF` | `text-[#635BFF]` (Stripe purple) |

### Typography
- Font: `font-sans` (Inter). Weight: `font-medium` to `font-semibold`. Headings: `text-2xl font-semibold text-[#F0F0F5]`. Body: `text-sm text-[#8888A0]`.

### Spacing & Radius
- Padding: `p-6` cards, `px-5 py-2.5` buttons. Border-radius: `rounded-xl`.

### Shadows
- Directional: `shadow-[0_20px_50px_rgba(0,0,0,0.5)]`. Accent glow: `shadow-[0_0_40px_rgba(99,91,255,0.15)]`.

## Component Patterns

| Component | Classes |
|-----------|---------|
| Card | `bg-[#16161D] border border-[#2A2A35] rounded-xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] [transform:perspective(1000px)] hover:[transform:perspective(1000px)_rotateX(2deg)_rotateY(-2deg)] transition-transform duration-300` |
| Button | `bg-[#635BFF] rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,91,255,0.3)] border-b-2 border-[#4A42E0] active:border-b-0 active:translate-y-[2px] transition-all` |
| Input | `bg-[#0A0A0F] border border-[#2A2A35] rounded-xl px-4 py-2.5 text-sm text-[#F0F0F5] focus:outline-none focus:border-[#635BFF] focus:shadow-[0_0_12px_rgba(99,91,255,0.2)]` |
| Badge | `bg-[#635BFF]/15 border border-[#635BFF]/30 rounded-full px-3 py-0.5 text-xs font-medium text-[#635BFF]` |
| Table row | `border-b border-[#2A2A35] text-sm text-[#8888A0] py-3` |

## Example Card

```tsx
export function ImmersiveCard({ title, description }: { title: string; description: string }) {
  return (
    <div
      className="bg-[#16161D] border border-[#2A2A35] rounded-xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-transform duration-300"
      style={{ transformStyle: "preserve-3d", perspective: "1000px" }}
    >
      <h3 className="text-lg font-semibold text-[#F0F0F5]">{title}</h3>
      <p className="mt-2 text-sm text-[#8888A0]">{description}</p>
      <button className="mt-4 bg-[#635BFF] rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,91,255,0.3)] border-b-2 border-[#4A42E0] active:border-b-0 active:translate-y-[2px] transition-all">
        Launch
      </button>
    </div>
  );
}
```

## DO
1. Use `perspective(1000px)` and `rotateX/Y` for depth on cards and hero sections.
2. Apply long directional shadows (`0_20px_50px`) to sell layered depth.
3. Add accent glow on buttons and focused inputs (`shadow-[0_0_Xpx_rgba(...)]`).
4. Use dark backgrounds (`#0A0A0F`) — 3D effects pop more on dark.
5. Animate with `transition-transform duration-300` or `framer-motion` spring physics.

## DON'T
1. Over-rotate — keep tilt subtle (max ±4 degrees).
2. Use flat white backgrounds — depth illusion requires dark surfaces.
3. Skip `transform-style: preserve-3d` when nesting 3D layers.
4. Add tilt effects on small elements (badges, tags) — only cards and hero panels.
5. Combine with heavy border-based design — 3D relies on shadow and transform, not borders.
