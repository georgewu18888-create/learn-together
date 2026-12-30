// Slow character-by-character fallback. No audio I/O, persistence or UI here.
(function (root) {
  'use strict';
  const digits = 'ling2 yi1 er4 san1 si4 wu3 liu4 qi1 ba1 jiu3'.split(' ');
  const options = {type: 'array', toneType: 'num', v: true};

  // Resolve known gaps in the bundled dictionary locally. Do not modify the
  // shared dictionary, or discard the context of the other characters.
  function correction(chars, i) {
    const prev = chars[i-1], next = chars[i+1], after = chars[i+2];
    switch (chars[i]) {
      case '重':
        if (!/[体严承负净毛轻加]/.test(prev) && /[拍试置连填输发扫录选启]/.test(next)) return 'chong2';
        break;
      case '还':
        if (prev === '归' || (prev === '投' && next === '图' && after === '书') || /[款钱债贷书车伞账]/.test(next) || (next === '信' && after === '用')) return 'huan2';
        break;
      case '没':
        if (next === '收' && /[到货款]/.test(after)) return 'mei2';
        break;
      case '得':
        if (prev === '还' && !/[到分奖病]/.test(next)) return 'dei3';
        break;
      case '行':
        if (prev === '单' && /[道线]/.test(next)) return 'xing2';
        if (prev === '银' || prev === '每') return 'hang2';
        break;
      case '长':
        if (prev === '行' && (chars[i-2] === '行' || chars.length === 2)) return 'zhang3';
        break;
      case '中':
        if (next === '暑' || (prev === '选' && !/[间国]/.test(next))) return 'zhong4';
        break;
      case '只':
        if (/[出进能]/.test(next) || (/[允给需收限读卖看]/.test(next) &&
            !/[几每各这那两一二三四五六七八九十百千万0-9]/.test(prev))) return 'zhi3';
        break;
      case '露':
        if (prev === '泄') return 'lu4';
        break;
      case '散':
        if (next === '卖' || next === '称' || next === '米' || (next === '着' && after === '卖')) return 'san3';
        break;
      case '为':
        if (/站为终|方为终|板为空/.test(chars.slice(i-1, i+2).join(''))) return 'wei2';
        break;
      case '供':
        if (next === '暖' || prev === '仅' || (next === '人' && after === '使')) return 'gong1';
        break;
      case '粘':
        if (next === '贴') return 'zhan1';
        break;
      case '传':
        if (prev === '外' && next !== '记') return 'chuan2';
        break;
      case '量':
        if (/[药用余]/.test(prev) && !/[体血]/.test(next)) return 'liang4';
        break;
      case '应':
        if (/[付收]/.test(next) && (chars.length === 2 || /[金额款价元\d]/.test(after))) return 'ying1';
        break;
      case '相':
        if (next === '片') return 'xiang4';
        break;
      case '簿':
        if (prev === '址' && chars[i-2] === '地') return 'bu4';
        break;
      case '夹':
        if (next === '手' || prev === '件' || prev === '藏') return 'jia1';
        break;
      case '发':
        if (prev === '洗' && next === '水') return 'fa4';
        if ((prev === '理' || prev === '头') && !/[送票货放布现行展动给]/.test(next)) return 'fa4';
        break;
      case '数':
        if ((/[一了]/.test(next) && after === '数') || (/[一了]/.test(prev) && chars[i-2] === '数') ||
            (next === '钱' && prev !== '总') || (chars[i-2] === '一' && prev === '起' && !next)) return 'shu3';
        break;
    }
  }

  // No genuine neutral-tone set in this recording. Prefer the character's
  // citation tone with the same syllable, otherwise use a level reading.
  function neutral(char, syllable, pinyin) {
    if (char === '们') return 'men2';
    const base = syllable.slice(0, -1);
    const own = pinyin(char, options)[0];
    return own && own.slice(0, -1) === base && /[1-4]$/.test(own) ? own : base + '1';
  }

  function segment(index, key) {
    if (!index || !/^[a-z]+[1-4]$/.test(key)) return null;
    if (key === 'ju4') key = 'jv4'; // The source spells this one syllable with an explicit ü.
    const item = index[key] || index['_' + key];
    if (!item) return null; // Never substitute an unrelated syllable or a different tone.
    const [pack, start, length] = item;
    return {file: 'audio/tones' + String(pack).padStart(2, '0') + '.bin', start, length};
  }

  function plan(text) {
    if (typeof text !== 'string' || !text.length) return [];
    // Normalize only single-code-point variants. One result per Array.from(text)
    // entry, including unknown characters, supplementary characters and spaces.
    const chars = Array.from(text, c => /[０-９．豈-﫿]/.test(c) ? c.normalize('NFKC') : c);
    const index = root.ToneIndex;
    const pinyin = root.pinyinPro && root.pinyinPro.pinyin;
    let keys = [];
    if (typeof pinyin === 'function') {
      try {
        keys = pinyin(chars.join(''), options);
        if (keys.length !== chars.length) keys = chars.map(c => pinyin(c, options)[0]);
      } catch (_) {
        keys = []; // Incomplete engine load must not shift audio onto the wrong character.
      }
    }
    return chars.map((c, i) => {
      if (/^[0-9]$/.test(c)) return segment(index, digits[Number(c)]);
      if (c === '.' && (!i || /[\d\s￥¥]/.test(chars[i-1])) && /\d/.test(chars[i+1])) return segment(index, 'dian3');
      if (/[-−－]/.test(c) && (!i || /\s/.test(chars[i-1])) && /\d/.test(chars[i+1])) return segment(index, 'fu4');
      if (/[。！？.!?\r\n]/.test(c)) return {gap: 300};
      if (/[\s，、,:：;；]/.test(c)) return {gap: 140};
      if (!keys[i]) return null;
      let key = correction(chars, i) || keys[i];
      if (/^[a-z]+0$/.test(key)) key = neutral(c, key, pinyin);
      return segment(index, key);
    });
  }

  root.Tones = Object.freeze({plan});
})(window);
