export const linkAccents = [
  { value: "yellow", label: "Kuning", light: "#B8860B", dark: "#FFE600" },
  { value: "cyan", label: "Cyan", light: "#0089A0", dark: "#00E5FF" },
  { value: "pink", label: "Maroon", light: "#8B1A2B", dark: "#C8475A" },
  { value: "green", label: "Hijau", light: "#1F9D2E", dark: "#39FF14" },
];

export const isLinkAccentHex = (value) => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const hexToRgb = (value) => value.slice(1).match(/../g).map((channel) => parseInt(channel, 16));

const getReadableColor = (value, isLight, backgroundAccent) => {
  const original = hexToRgb(value);
  const tint = backgroundAccent && hexToRgb(backgroundAccent);
  const surface = isLight ? 255 : 20;
  const target = isLight ? 0 : 255;

  // Check contrast against the strongest tint in the button's gradient (#22 alpha).
  for (let step = 0; step <= 20; step += 1) {
    const color = original.map((channel) => Math.round(channel + (target - channel) * step / 20));
    const tintedSurface = (tint || color).map((channel) => surface + (channel - surface) * (34 / 255));
    const foreground = luminance(color);
    const background = luminance(tintedSurface);
    if ((Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05) >= 4.5) {
      return `#${color.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    }
  }
  return isLight ? "#000000" : "#ffffff";
};

export const getLinkAccentColor = (value, index, isLight) => {
  if (isLinkAccentHex(value)) return getReadableColor(value, isLight);

  const accent = linkAccents.find((option) => option.value === value) || linkAccents[index % linkAccents.length];
  return isLight ? accent.light : accent.dark;
};

export const getLinkSubtextColor = (value, isLight, buttonAccent) => {
  const preset = linkAccents.find((option) => option.value === value);
  const color = isLinkAccentHex(value) ? value : preset?.[isLight ? "light" : "dark"];
  return color
    ? getReadableColor(color, isLight, buttonAccent)
    : isLight ? "#8a7a6a" : "#888888";
};
