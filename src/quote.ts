import { createHash } from 'node:crypto';
import sharp from 'sharp';
export const maxPhoto = 3 * 1024 * 1024;
export class IntakeError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function configured(env: NodeJS.ProcessEnv) {
  return Boolean(env['RESEND_API_KEY'] && env['QUOTE_FROM'] && env['QUOTE_TO']);
}
export async function sendQuote(
  form: FormData,
  env: NodeJS.ProcessEnv,
  deliver: typeof fetch = fetch,
) {
  if (!configured(env))
    throw new IntakeError(503, 'Prijem upita trenutno nije dostupan.');
  function field(name: string, limit: number) {
    const value = form.get(name) ?? '';
    if (typeof value !== 'string' || value.length > limit)
      throw new IntakeError(422, 'Proverite dužinu i sadržaj polja.');
    return value.trim();
  }
  if (field('website', 200)) throw new IntakeError(422, 'Upit nije prihvaćen.');
  const contact = field('contact', 160),
    fault = field('fault', 2400),
    type = field('type', 20),
    power = field('power', 12),
    name = field('name', 80);
  const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(contact);
  const phone =
    /^\+?[\d ()/-]+$/.test(contact) &&
    /^\d{6,15}$/.test(contact.replace(/\D/g, ''));
  if (!email && !phone)
    throw new IntakeError(422, 'Unesite ispravan telefon ili e-mail.');
  if (
    fault.length < 10 ||
    !['nepoznat', 'monofazni', 'trofazni'].includes(type) ||
    (power &&
      (!/^\d{1,6}([.,]\d{1,3})?$/.test(power) ||
        Number(power.replace(',', '.')) <= 0))
  )
    throw new IntakeError(422, 'Proverite opis kvara, tip i snagu motora.');
  const photo = form.get('photo');
  let attachments: { filename: string; content: string }[] | undefined;
  if (photo && typeof photo !== 'string' && photo.size) {
    if (photo.size > maxPhoto)
      throw new IntakeError(413, 'Fotografija može imati najviše 3 MB.');
    try {
      const source = Buffer.from(await photo.arrayBuffer());
      const raster =
        source.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ||
        source
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
        (source.toString('ascii', 0, 4) === 'RIFF' &&
          source.toString('ascii', 8, 12) === 'WEBP');
      if (!raster) throw new Error('format');
      const image = sharp(source, {
        limitInputPixels: 32_000_000,
        failOn: 'warning',
      });
      const meta = await image.metadata();
      if (
        !['jpeg', 'png', 'webp'].includes(meta.format ?? '') ||
        (meta.pages ?? 1) > 1
      )
        throw new Error('format');
      const buffer = await image
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality: 82 })
        .toBuffer();
      attachments = [
        { filename: 'plocica.jpg', content: buffer.toString('base64') },
      ];
    } catch {
      throw new IntakeError(
        422,
        'Izaberite čitljivu JPG, PNG ili WebP fotografiju do 32 megapiksela.',
      );
    }
  }
  const body = JSON.stringify({
    from: env['QUOTE_FROM'],
    to: [env['QUOTE_TO']],
    subject: 'Upit za servis elektromotora',
    text: [
      'Ime: ' + name,
      'Kontakt: ' + contact,
      'Tip: ' + type,
      'Snaga (kW): ' + power,
      'Opis:',
      fault,
    ].join('\n'),
    ...(email && { reply_to: contact }),
    attachments,
  });
  const key = field('key', 64);
  const retryKey = createHash('sha256')
    .update(key || new Date().toISOString().slice(0, 10))
    .update(body)
    .digest('hex');
  try {
    const response = await deliver('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env['RESEND_API_KEY'],
        'Content-Type': 'application/json',
        'Idempotency-Key': retryKey,
      },
      body,
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json();
    if (!response.ok || typeof result.id !== 'string' || !result.id)
      throw new Error('delivery');
  } catch {
    throw new IntakeError(
      502,
      'Slanje nije potvrđeno. Pokušajte ponovo ili se javite telefonom ako je broj dostupan.',
    );
  }
}
