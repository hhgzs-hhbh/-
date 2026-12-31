const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function makeZip(parts) {
  const enc = new TextEncoder(), files = parts.map(p => ({name:enc.encode(p.name), data:p.data}));
  const chunks = [], central = []; let offset = 0;
  const u16 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; };
  const u32 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; a[o + 2] = (v >>> 16) & 255; a[o + 3] = (v >>> 24) & 255; };
  for (const f of files) {
    const crc = crc32(f.data), h = new Uint8Array(30 + f.name.length);
    u32(h, 0, 0x04034b50); u16(h, 4, 20); u16(h, 6, 0x0800); u16(h, 8, 0); u32(h, 14, crc); u32(h, 18, f.data.length); u32(h, 22, f.data.length); u16(h, 26, f.name.length);
    h.set(f.name, 30); chunks.push(h, f.data);
    const c = new Uint8Array(46 + f.name.length);
    u32(c, 0, 0x02014b50); u16(c, 4, 20); u16(c, 6, 20); u16(c, 8, 0x0800); u16(c, 10, 0); u32(c, 16, crc); u32(c, 20, f.data.length); u32(c, 24, f.data.length); u16(c, 28, f.name.length); u32(c, 42, offset);
    c.set(f.name, 46); central.push(c); offset += h.length + f.data.length;
  }
  const cdSize = central.reduce((s, x) => s + x.length, 0), end = new Uint8Array(22);
  u32(end, 0, 0x06054b50); u16(end, 8, files.length); u16(end, 10, files.length); u32(end, 12, cdSize); u32(end, 16, offset);
  return new Blob([...chunks, ...central, end], {type:'application/zip'});
}
