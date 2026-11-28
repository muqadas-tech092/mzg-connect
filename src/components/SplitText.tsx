import type { ElementType } from "react";

interface Props {
  as?: ElementType;
  text: string;
  /** Second clause, rendered greyed (italic) after the main text. */
  em?: string;
  className?: string;
  emClassName?: string;
  /** Force left-to-right order, e.g. for a Latin shop name inside an Urdu (right-to-left) page. */
  dir?: "ltr";
}

/** Headline that rises word by word when it enters the viewport (see RevealObserver / mz.css). */
export default function SplitText({ as: Tag = "h2", text, em, className = "", emClassName = "mz-dim", dir }: Props) {
  let n = 0;
  const words = (s: string) =>
    s.split(/\s+/).filter(Boolean).map((w, i) => (
      <span key={`${w}-${i}`}>
        <span className="mz-w">
          <i style={{ transitionDelay: `${n++ * 70}ms` }}>{w}</i>
        </span>{" "}
      </span>
    ));
  return (
    <Tag className={`mz-serif mz-split ${className}${dir ? " mz-ltr" : ""}`} dir={dir} aria-label={em ? `${text} ${em}` : text}>
      <span aria-hidden="true">
        {words(text)}
        {em && <em className={emClassName}>{words(em)}</em>}
      </span>
    </Tag>
  );
}
