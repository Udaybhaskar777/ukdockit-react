export function jpegBytes(data) {
  const base = data.slice(data.indexOf(",") + 1);
  return (
    (base.length * 3) / 4 -
    (base.endsWith("==") ? 2 : base.endsWith("=") ? 1 : 0)
  );
}
