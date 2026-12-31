import { schemas as S } from './dar/schemas.mjs';
import { sec } from './sections.mjs';
export const schemas = S.map((s) => ({ ...s, section: sec(s.section) }));
