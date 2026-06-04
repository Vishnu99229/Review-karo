// Client-only helper — dynamic import prevents SSR breakage.
export async function generateQRDataUrl(url: string): Promise<string> {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(url, { width: 400, margin: 2 });
}
