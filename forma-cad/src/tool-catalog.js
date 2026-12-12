export const hingeCommandName='ヒンジ接合';
export const legacyHingeName='オフセットヒンジ';

// Only permanent command entry points, never transient dialog actions or proxies.
export function catalogButtons(document){
 return [...new Set(document.querySelectorAll('.command-toolbar button[id],.toolbar[aria-label="スケッチコマンド"] button[id],.navigation button[id],#workspace-support button[id]'))].filter(b=>b.textContent.trim()&&!b.closest('#favorite-commands'));
}
