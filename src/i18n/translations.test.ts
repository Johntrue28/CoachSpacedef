import { en } from './en';
import { es } from './es';
import { nl } from './nl';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((all, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? { ...all, [path]: value } : { ...all, ...flatten(value, path) };
  }, {});
}

const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort();

const source = flatten(en as unknown as Tree);

describe.each([
  ['es', es],
  ['nl', nl],
])('%s translation', (_name, translation) => {
  const target = flatten(translation as unknown as Tree);

  it('has exactly the keys of English', () => {
    expect(Object.keys(target).sort()).toEqual(Object.keys(source).sort());
  });

  it('keeps the same placeholders in every text', () => {
    for (const key of Object.keys(source)) {
      expect({ key, placeholders: placeholders(target[key]) }).toEqual({ key, placeholders: placeholders(source[key]) });
    }
  });

  it('leaves no text empty', () => {
    for (const [key, text] of Object.entries(target)) {
      expect({ key, empty: text.trim() === '' }).toEqual({ key, empty: false });
    }
  });
});
