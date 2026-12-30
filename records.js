// 仅保存编号、日期和练习结果。入门课的进度由原来的页面独立管理。
(() => {
  'use strict';
  const KEY = 'read-together-life100-1';
  const kinds = ['camera', 'album', 'demo', 'manual', 'heard', 'meaning', 'retry', 'practice'];
  const order = Array.from({length: 100}, (_, i) => (i % 20) * 5 + Math.floor(i / 20));
  const valid = (n, size) => Number.isInteger(n) && n >= 0 && n < size;
  const copy = value => JSON.parse(JSON.stringify(value));
  const counters = () => Object.fromEntries(kinds.map(k => [k, 0]));
  const dateKey = date => [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');
  function after(date, n) {
    // 以本地日历换日，避免时区和夏令时改变日期。
    return dateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate()+n, 12));
  }
  function notePreview(item, day) {
    // 只记首答后到第七天之前有没有再看过原题。第七天当天的先练另行判断。
    if (item.first==='solo' && day>=item.firstDay && day<after(new Date(item.firstDay+'T12:00:00'),7)) {
      item.practicedBeforeDue=true;
    }
  }
  let state = {tasks:{}, test:{}, days:{}, stars:[], starDays:{}, look:counters(), drafts:{}, current:null, turn:0};
  let storage, saved = false, baseline = null, selected = null, conflict = false;
  function decode(raw) {
    const s = JSON.parse(raw);
    const record = v => v && typeof v === 'object' && !Array.isArray(v);
    const first = v => ['solo','help','miss','early','skip'].includes(v);
    const dated = d => typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && dateKey(new Date(d+'T12:00:00'))===d;
    const totals = v => record(v) && kinds.every(k => Number.isInteger(v[k]) && v[k]>=0);
    const result = row => record(row) && first(row.first) && dated(row.firstDay) && typeof row.done==='boolean';
    if (!record(s) || ![s.tasks,s.test,s.days,s.look,s.drafts].every(record) || !Array.isArray(s.stars) ||
        !Number.isInteger(s.turn) || !s.stars.every(n => valid(n,2000)) || !totals(s.look) ||
        ![s.tasks,s.test].every(table => Object.entries(table).every(([id,t]) =>
          String(Number(id))===id && valid(Number(id),table===s.test?10:100) && result(t) &&
          (t.review===undefined || result(t.review)) && (t.due==null || dated(t.due)))) ||
        !Object.entries(s.days).every(([d,row]) => dated(d) && totals(row?.byKind)) ||
        !Object.entries(s.drafts).every(([k,a]) => record(a) && ['task','test','review'].includes(a.mode) &&
          valid(a.id,a.mode==='test'?10:100) && k===a.mode+a.id && (a.first===null||first(a.first)) &&
          (a.answerDay===undefined||dated(a.answerDay))) ||
        (s.current !== null && (typeof s.current!=='string'||!Object.prototype.hasOwnProperty.call(s.drafts,s.current)))) throw Error('invalid record');
    // 旧版只留下末次日期。有重看证据才补记，否则保留未知。
    for (const t of Object.values(s.test)) {
      if (t.practicedBeforeDue!==undefined && typeof t.practicedBeforeDue!=='boolean') throw Error('invalid preview');
      if (dated(t.viewedOn)) notePreview(t,t.viewedOn);
      if (dated(t.practicedOn) && t.practicedOn>t.firstDay) notePreview(t,t.practicedOn);
      if (dated(t.lastDay) && t.rounds>1) notePreview(t,t.lastDay);
    }
    // 旧收藏缺少日期，不猜测曾在哪天练过。
    if (s.starDays===undefined) s.starDays={};
    if (!record(s.starDays) || !Object.entries(s.starDays).every(([id,d]) =>
      String(Number(id))===id && s.stars.includes(Number(id)) && dated(d))) throw Error('invalid star dates');
    return s;
  }
  // 页面只操作自己打开的题。其他页面改过这道题时须重新进入，不能把点击记给别的题。
  function fingerprint(s) {
    const a = s.drafts[selected];
    return a && JSON.stringify([a,(a.mode==='test'?s.test:s.tasks)[a.id]]);
  }
  function refresh() {
    if (!storage) return false;
    try {
      const raw = storage.getItem(KEY);
      if (raw===baseline) return false;
      const fresh = decode(raw);
      if (selected && fingerprint(fresh)!==fingerprint(state)) {
        selected = null;
        conflict = true;
      }
      state = fresh;
      baseline = raw;
      saved = true;
      return true;
    } catch {
      // 记录被清除、损坏或存储被禁用，保留本页内存，不再写回。
      storage = null;
      saved = false;
      return false;
    }
  }
  function save() {
    // 提交前再核对，拒绝从已过期的快照覆盖整份进度。
    if (refresh()) {
      selected = null;
      conflict = true;
      return false;
    }
    if (!storage) return true;
    try {
      const raw = JSON.stringify(state);
      storage.setItem(KEY, raw);
      baseline = raw;
      saved = true;
    } catch { saved = false; }
    return true;
  }
  try {
    const store = window.localStorage;
    const raw = store.getItem(KEY);
    if (raw !== null) {
      state = decode(raw);
      saved = true;
    }
    baseline = raw;
    storage = store;
    // 旧记录可能只在复习里记过答对。补上完成状态，保留当时的首选和次数。
    let changed = raw === null;
    for (const id of order) {
      const item = state.tasks[id];
      if (item?.review?.done !== true || item.done) continue;
      item.done = true;
      delete state.drafts['task'+id];
      if (state.current === 'task'+id) state.current = null;
      changed = true;
    }
    selected = state.current;
    if (changed) save();
  } catch { /* 访问被拒绝或记录损坏时，本次仍可练习，不覆盖原记录。 */ }

  const active = () => state.drafts[selected] || null;
  const closed = a => !a || a.done || a.skipped;
  function day(key) {
    return state.days[key] ??= {tries:0, correct:0, help:0, skips:0, look:0,
      task:0, review:0, test:0, advanced:0, byKind:counters()};
  }
  function leave() {
    const a = active();
    // 返回时保留这一轮。只有选对或主动放下才关掉草稿。
    if (a && closed(a)) delete state.drafts[selected];
    if (state.current===selected) state.current = null;
    selected = null;
    return a;
  }
  const validQuestion = (id,mode) => ['task','review','test'].includes(mode) &&
    valid(id,mode==='test'?10:100) && (mode!=='review'||!!state.tasks[id]);
  function enter(id, mode='task') {
    refresh();
    if (!validQuestion(id,mode)) return null;
    conflict = false;
    if(mode==='test' && state.test[id]){
      state.test[id].viewedOn=dateKey(new Date());
      notePreview(state.test[id],state.test[id].viewedOn);
    }
    const key = mode + id;
    if (selected !== key || state.current !== key || closed(active())) {
      leave();
      selected = state.current = key;
      // 草稿键带模式前缀，按进入顺序保存。重新打开时移到最后。
      const draft = state.drafts[key];
      delete state.drafts[key];
      state.drafts[key] = closed(draft) ?
        {id,mode,first:null,help:false,done:false,skipped:false,tries:0} : draft;
    }
    return save() ? copy(active()) : null;
  }
  function resume(mode='task') {
    refresh();
    // 只在“接着练”时查找草稿。“下一件”仍由 next() 选择。
    for (const key of [state.current, ...Object.keys(state.drafts).reverse()]) {
      const a = state.drafts[key];
      if (!closed(a) && a.mode===mode && validQuestion(a.id,mode) && key===mode+a.id) return a.id;
    }
    return null;
  }
  function help() {
    refresh();
    const a = active();
    if (closed(a)) return copy(a);
    const today = dateKey(new Date());
    if (a.helpDay===today) return copy(a);
    const prior = (a.mode==='test' ? state.test : state.tasks)[a.id];
    if (prior) prior.practicedOn = today;
    day(today).help++;
    a.help = true;
    a.helpDay = today;
    return save() ? copy(a) : null;
  }
  function firstChoice(a, rec, result, now, today) {
    a.first = result;
    if (!rec.first) {
      rec.first = result;
      rec.firstDay = today;
      rec.firstHelp = a.help;
      if (a.mode==='test' && result==='solo') rec.practicedBeforeDue=false;
    }
    rec.last = result;
    rec.lastDay = today;
    rec.rounds++;
    if (a.help) rec.help++;
    if (a.mode==='test') return;
    const task = state.tasks[a.id];
    if (a.mode==='task') {
      task.turn = ++state.turn;
      if (!task.due && (task.level<3 || result!=='solo')) task.due = after(now,1);
      if (result!=='solo') task.weak = true;
      return;
    }
    // 复习只按第一下计分。未到期、当日重练和刚看过答案均不能晋级。
    const due = task.due && task.due<=today;
    const eligible = !!due && task.practicedOn!==today && !a.help;
    rec.eligible = a.eligible = eligible;
    rec.advanced = a.advanced = eligible && result==='solo' && task.level<3;
    if (a.advanced) { task.level++; day(today).advanced++; }
    if (result!=='solo') {
      task.weak = true;
      if (!task.due) task.due = after(now,1);
    }
    if (!due) return;
    if (eligible && result==='solo') {
      task.weak = false;
      task.due = task.level===3 ? null : after(now, task.level===1?2:4);
    } else {
      task.due = after(now,1);
    }
  }
  function answer(ok, heard, skip) {
    refresh();
    const a = active();
    if (closed(a) || typeof ok!=='boolean') return copy(a);
    const now = new Date(), today = dateKey(now), row = day(today);
    const table = a.mode==='test' ? state.test : state.tasks;
    const common = () => ({first:null,done:false,tries:0,correct:0,rounds:0,help:0,skips:0});
    const item = table[a.id] ??= {...common(),level:0,due:null,weak:false};
    const rec = a.mode==='review' ? (item.review ??= common()) : item;
    if (!a.first) {
      const result = skip?'skip':!ok?'miss':a.help?'help':heard===true?'solo':'early';
      firstChoice(a,rec,result,now,today);
      row[a.mode]++;
    } else if ((a.answerDay??rec.lastDay)!==today) {
      // 旧草稿用这一轮最初的作答日。跨日续答只记今天练过，不改首选或晋级。
      row[a.mode]++;
      if (a.mode!=='test' && item.due && item.due<=today) item.due=after(now,1);
    }
    a.answerDay=today;
    // 续答的旧题可能原本排在队首。改对或放下时移到末尾，不重复计一轮。
    const resolved = a.mode==='review' && ok && (!item.done || state.drafts['task'+a.id]);
    if ((resolved || (a.mode==='task' && (ok || skip))) && item.turn!==state.turn) {
      item.turn = ++state.turn;
    }
    // 昨天答错，今天回来改对，不能立刻再做一遍就算作无提示回想。
    item.practicedOn = today;
    if (skip) {
      a.skipped = true; rec.skips++; row.skips++;
    } else {
      a.tries++; rec.tries++; row.tries++;
      if (ok) {
        a.done = rec.done = item.done = true;
        rec.correct++; row.correct++;
        if (a.mode==='review') {
          delete state.drafts['task'+a.id];
          if (state.current==='task'+a.id) state.current=null;
        }
      }
    }
    return save() ? copy(a) : null;
  }
  function look(kind) {
    if (!kinds.includes(kind)) return null;
    refresh();
    const row = day(dateKey(new Date()));
    row.look++; row.byKind[kind]++; state.look[kind]++;
    return save() ? state.look[kind] : null;
  }
  function star(key) {
    if (!valid(key,2000)) return false;
    refresh();
    const i = state.stars.indexOf(key);
    if (i===-1) {
      state.stars.unshift(key);
      state.starDays[key]=dateKey(new Date());
    } else {
      state.stars.splice(i,1);
      delete state.starDays[key];
    }
    return save() && i===-1;
  }
  function practicedStar(key) {
    if (!valid(key,2000)) return false;
    refresh();
    if (!state.stars.includes(key)) return false;
    state.starDays[key]=dateKey(new Date());
    return save();
  }
  function next() {
    refresh();
    const tasks = state.tasks;
    const unseen = order.find(id => !tasks[id]);
    if (unseen!==undefined) return unseen;
    const pending = order.filter(id=>!tasks[id].done);
    return (pending.length?pending:order).reduce((a,b) => tasks[a].turn<=tasks[b].turn ? a : b);
  }
  function summary() {
    refresh();
    const {tasks,test,days,look,stars,starDays} = state, today = dateKey(new Date());
    const weak = order.filter(id => tasks[id]?.weak);
    const due = order.filter(id => tasks[id]?.due && tasks[id].due<=today)
      .sort((a,b) => tasks[a].due.localeCompare(tasks[b].due));
    return copy({saved,conflict,active:active(),tasks,test,due,weak,days,look,stars,starDays});
  }
  window.LifeLog = Object.freeze({
    enter,help,pick:(ok,heard)=>answer(ok,heard,false),skip:()=>answer(false,false,true),
    finish(){ refresh(); const a=leave(); return a && save() ? copy(a) : null; },
    look,star,practicedStar,next,resume,summary
  });
})();
