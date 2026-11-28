/**
 * The MZG Assistant mascot. The artwork lives in ONE file, so replacing the picture means replacing that file:
 * put the final image in /public/mascot/ and change MASCOT_SRC below if its name or type differs.
 */
export const MASCOT_SRC = "/mascot/mzg-assistant.png?v=2";

export default function Mascot({ size = 40, className = "" }: { size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`mz-mascot ${className}`} src={MASCOT_SRC} alt="" width={size} height={size} draggable={false} />;
}
