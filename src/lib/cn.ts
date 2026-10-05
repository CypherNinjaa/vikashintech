import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge has no way to know about this project's custom font-size
 * tokens, so out of the box it classifies `text-label` / `text-tag` /
 * `text-display-xl` as *colours* — and then drops them as conflicting the
 * moment a real colour like `text-ink-muted` appears in the same call.
 *
 * That failure is silent: the class simply vanishes from the output, and every
 * <Label> and <TagList> renders at inherited body size with no tracking.
 *
 * Registering the tokens as font-sizes fixes it. Keep this list in sync with
 * the `--text-*` entries in `globals.css`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["display-xl", "display-l", "display-m", "lede", "label", "tag"],
        },
      ],
    },
  },
});

/** Merge class names, with later Tailwind utilities winning over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
