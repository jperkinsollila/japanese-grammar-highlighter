// Minimal stand-in for Node's "path" module, which kuromoji's loader imports.
export function join(...parts) {
  return parts.filter((p) => p !== '').join('/').replace(/\/+/g, '/');
}
export default { join };
