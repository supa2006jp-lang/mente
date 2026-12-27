// The build stamps each standalone worker independently of the UI release.
// Unbundled/dev workers retain their normal version or opt-out behaviour.
export const calculationVersion=typeof __FORMA_COMPUTATION__==='string'
 ?__FORMA_COMPUTATION__:globalThis.location?.search;
