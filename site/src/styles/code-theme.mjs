export const comment = '#aaa69e';

const tone = (foreground, ...scope) => ({ scope, settings: { foreground } });

export const codeTheme = {
  name: 'wafer',
  type: 'dark',
  colors: {
    'editor.background': '#131315',
    'editor.foreground': '#e1ded9',
  },
  tokenColors: [
    tone('#ffa05d', 'keyword', 'storage'),
    tone('#e1ded9', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.unpacking'),
    tone('#ffda70', 'string', 'constant', 'punctuation.definition.string'),
    tone('#ffffff', 'entity.name.function', 'entity.name.type.class', 'support.function', 'support.type', 'meta.function-call.generic'),
    tone(comment, 'comment', 'punctuation.definition.comment'),
  ],
};
