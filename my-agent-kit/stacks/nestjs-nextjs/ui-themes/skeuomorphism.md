# Skeuomorphism Theme

Realistic depth and texture mimicking physical objects — embossed surfaces, inset shadows, subtle gradients. Reference: Early iOS (pre-iOS 7), classic Dribbble designs.

## Design Tokens

### Colors
| Token | Value | Tailwind |
|-------|-------|----------|
| Background | `#E8E0D8` | `bg-[#E8E0D8]` |
| Surface Top | `#FFFFFF` | gradient start |
| Surface Bottom | `#E5E5E5` | gradient end |
| Text Primary | `#3D3329` | `text-[#3D3329]` |
| Text Secondary | `#8C7E6F` | `text-[#8C7E6F]` |
| Accent | `#D97706` | `text-amber-600` |

### Typography
- Font: `font-sans`. Weight: `font-medium` to `font-semibold`. Headings: `text-xl font-semibold text-[#3D3329]`. Body: `text-sm text-[#8C7E6F]`.

### Spacing & Radius
- Padding: `p-5` cards, `px-5 py-2.5` buttons. Border-radius: `rounded-lg`.

### Shadows & Borders
- Card: `shadow-[0_2px_8px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]`. Border: `border border-[#C8BEB4]`.

## Component Patterns

| Component | Classes |
|-----------|---------|
| Card | `bg-gradient-to-b from-white to-[#F0EDE8] border border-[#C8BEB4] rounded-lg p-5 shadow-[0_2px_8px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]` |
| Button | `bg-gradient-to-b from-white to-[#E0DBD4] border border-[#B8AFA5] rounded-lg px-5 py-2.5 text-sm font-semibold text-[#3D3329] shadow-md active:shadow-sm active:translate-y-px transition-all` |
| Input | `bg-[#F5F2EE] border border-[#C8BEB4] rounded-lg px-4 py-2.5 text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)] focus:outline-none focus:border-amber-500` |
| Badge | `bg-gradient-to-b from-amber-100 to-amber-200 border border-amber-300 rounded-full px-3 py-0.5 text-xs font-semibold text-amber-800` |
| Table row | `border-b border-[#D5CEC6] text-sm text-[#8C7E6F] py-3` |

## Example Card

```tsx
export function SkeuCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-gradient-to-b from-white to-[#F0EDE8] border border-[#C8BEB4] rounded-lg p-5 shadow-[0_2px_8px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]">
      <h3 className="text-lg font-semibold text-[#3D3329]">{title}</h3>
      <p className="mt-2 text-sm text-[#8C7E6F]">{description}</p>
      <button className="mt-4 bg-gradient-to-b from-white to-[#E0DBD4] border border-[#B8AFA5] rounded-lg px-5 py-2.5 text-sm font-semibold text-[#3D3329] shadow-md active:shadow-sm active:translate-y-px transition-all">
        Open
      </button>
    </div>
  );
}
```

## DO
1. Use top-to-bottom gradients on surfaces (`from-white to-gray`).
2. Combine outer shadow + inset highlight on cards for embossed look.
3. Add `active:translate-y-px active:shadow-sm` on buttons for 3D press effect.
4. Use warm, natural colors — beiges, ambers, warm grays.
5. Apply subtle inset shadows on inputs (`shadow-[inset_0_2px_4px_...]`).

## DON'T
1. Use flat solid backgrounds without gradients — loses all depth.
2. Skip inset highlights — the top-light edge sells the realism.
3. Use neon or cold colors — skeuomorphism needs warm tones.
4. Apply `rounded-full` to cards — keep `rounded-lg`.
5. Flatten buttons — always include gradient + shadow + active state.
