// The Aven mark, from public/favicon.svg — the same file as the browser
// tab icon, so there is one copy of the artwork. Decorative: the
// surrounding link or heading carries the name.
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}favicon.svg`}
      width={size}
      height={size}
      alt=""
      draggable={false}
      style={{ display: "block" }}
    />
  );
}
