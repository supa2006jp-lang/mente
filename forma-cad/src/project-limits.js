// One budget for plain files, expanded compressed files and generated projects.
// Keep this below the engine's maximum string size; never remove the decompression cap.
export const PROJECT_MAX_BYTES = 320_000_000;
export const PROJECT_MAX_MB = PROJECT_MAX_BYTES / 1_000_000;
const encoder = new TextEncoder();

// Count in chunks to avoid allocating another full-size copy of a large JSON file.
export function utf8ByteLength(text, stopAfter = Infinity) {
 let bytes = 0;
 for (let start = 0; start < text.length;) {
  let end = Math.min(text.length, start + 65536);
  const last = text.charCodeAt(end - 1);
  if (end < text.length && last >= 0xd800 && last <= 0xdbff) end++;
  bytes += encoder.encode(text.slice(start, end)).length;
  if (bytes > stopAfter) return bytes;
  start = end;
 }
 return bytes;
}
export function assertProjectBytes(bytes, label = '作業データ', maxBytes = PROJECT_MAX_BYTES) {
 if (bytes > maxBytes) {
  const error = Error(label + 'は' + (maxBytes / 1_000_000) + 'MB以下にしてください。元のモデルは変更していません。');
  error.code = 'PROJECT_SIZE_LIMIT';
  throw error;
 }
}
export function projectByteLimit(value = PROJECT_MAX_BYTES) {
 if (!Number.isSafeInteger(value) || value <= 0 || value > PROJECT_MAX_BYTES) throw Error('作業データの容量設定が不正です。');
 return value;
}
