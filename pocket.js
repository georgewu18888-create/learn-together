/* 主动留下的课内词。独立于原星标和固定七天测验，照片及查词来源不进入这里。 */
'use strict';
window.Pocket=({C,V,$,view,top,btn,tell,bind,home,mix,esc,art,icon,log})=>{
  const key='read-together-pocket-1',steps=[1,7,30];
  // 永久词号。每行从首列起顺次编号，只能在新号段追加；停用时用 - 占位。
  // 逐词批准，不能因词库扩充而自动把病情、金额、个人消息或安全提示加入。
  const approved=[
    [100,'拍照 相册 录音 放大 缩小 旋转 重拍 使用照片 分享 保存图片 删除图片 发送图片 取消 确认删除 继续选择 返回 刷新 关闭广告 查看详情 撤销输入 重新发送 重试 删除文件'],
    [130,'使用时允许 始终允许 不允许 仅选中的照片 所有照片 稍后提醒 立即更新 不再提醒 仅本次允许 每次都允许 字体大小 屏幕亮度 铃声音量 媒体音量 闹钟音量 声音大小 手电筒 计算器 闹钟 搜索 收藏夹 购物车 商品分类 下载记录 更多 下一条'],
    [160,'确定 确认 完成 同意 拒绝 允许 仅允许这一次 以后再说 打开 关闭 添加 语音 语音输入 长按 截图 截屏 屏幕截图 相机 照片图库 打开相册 选取照片 使用相机 选择文件 识别文字 朗读 复制 粘贴 全选 编辑 保存'],
    [200,'下一步 上一步 跳过 重置 设置 通知 权限 网络 未连接 已连接 离线 安装 添加到主屏幕 电量不足 正在充电 存储空间不足 未 已 中 待 没 不 仅 用 开 关 停 再 请 看 听 读 拍 照 字 图 图片 图库'],
    [240,'选择照片 拍摄照片 允许一次 拒绝访问 允许访问 访问相机 使用期间 重新拍摄 重新选择 加载中 正在识别 识别失败 识别结果 无法连接 已连接网络 无网络 下载 下载中 下载失败 下载完成 已保存 保存成功 保存到相册 保存失败 重试一次 开启 静音模式 音量 亮度 放大镜'],
    [280,'返回首页 退出 正在安装 安装完成 主屏幕 添加至主屏幕 选择 选中 清空 移除 取消操作 办理中 已完成 失败 系统设置 麦克风 扫描 文件 以后 下一页 上一页 无法发送 未发送 未保存 未开启 未安装 无权限 无法访问 连接失败 网络异常'],
    [320,'网络连接失败 请检查网络 重新连接 请稍后再试 操作成功 操作失败 保存到手机 存储空间 清理空间 撤销 恢复 仅限本次 稍后再说 暂不允许 始终不允许 已关闭 已开启 通话失败 无人接听 正在输入 对方已挂断 未收到 暂时无法接听'],
    [400,'保质期 生产日期 净含量 配料表 产地 退换货 试衣间 一斤 一公斤 一千克 贮存条件 储存方法 服务台 问询处 售后服务 总 每 斤 公斤 克 份 件 盒 把 袋 条 双 个 一把 一份 一盒 一袋 一双 一条 数量 重量 退货 换货'],
    [450,'包装日期 生产商 阴凉干燥处 散装 袋装 盒装 整箱 零售 批发 称重 称重处 单品 净重 毛重 生鲜 蔬菜 水果 青菜 白菜 土豆 西红柿 番茄 苹果 香蕉 大米 面粉 食用油 食盐 猪肉 鱼肉 鸡蛋 牛奶 酸奶 鲜牛奶 面包 饮用水 纯牛奶'],
    [500,'售罄 已售完 暂时缺货 补货中 限购 非卖品 不单卖 营养成分表 储存条件 冷藏保存 冷冻保存 开封后 配送中 正在配送 未送达 已取件'],
    [550,'接听 挂断 发短信 拒接 免提 静音 发送 删除 保存草稿 按住说话 拍一张 打字 视频通话 语音通话 转文字 转发 照片 拍摄 来电 挂断电话 正在通话 新消息 语音消息 对方正在输入 发送失败 已发送 未读 已读 群聊'],
    [590,'今天 明天 昨天 上午 下午 前天 后天 星期日 稍后 发 收 来 去 到 早 晚 今 明 天 日 月 年 时 分 星期 周一 周二 周三 周四 周五 周六 周日 周末 下周 今晚 明早 上午好 下午好 早上 中午 晚上 稍等 留言 回复 电话 打电话 未接听 通话中 通话结束 对方忙 请留言 已送达 撤回 语音转文字 取消发送'],
    [700,'入口 出口 售票处 问讯处 上车口 下车口 出站口 下车门 上车门 换乘 出站 进站 下一站 本站 终点站 三号站台 二号站台 三号出口 起点站 向左转 向右转 直行 直梯 楼梯 地铁 公交车 车站 候车室 检票口 进站口 车次 站台 站点 始发站 终点 发车时间 到达 晚点 无障碍通道 电梯 卫生间 洗手间 女厕 男厕 寄存处 失物招领 停车场 人行道'],
    [760,'出 入 进 口 门 站 上 下 前 后 左 右 男 女 楼 层 出入口 正门 侧门 入口处 出口处 上行 下行 扶梯 楼层索引 一楼 二楼 三楼 厕所 公共厕所 无障碍卫生间 出口方向 售票厅 退票 改签 检票 停止检票 始发 上一站 到站 即将到站 首班车 末班车 下一班 临时停运 开往 正点 通道'],
    [850,'开机 关机 定时 开门 关门 暂停 结束 预约 继续 停止 回充 摇头 风速 煮饭 保温 煮粥 冷藏 冷冻 常温 脱水 浸泡 取件 寄件 查询物流 可回收物 厨余垃圾 快递 待取件 取件口 送达 服务中心 物业服务 维修 洗涤 漂洗 快洗 烘干 启动 制冷 温度'],
    [900,'上下楼 推 拉 轻推 按铃 营业时间 暂停营业 暂停服务 维修中 请排队 门铃 上楼 下楼 垃圾分类 其他垃圾 生活垃圾 快递柜 代收点 待领取 请关门 节能 自动 手动 剩余时间 清洗 保持清洁 请随手关门 暂停使用 停止使用 正常营业 今日休息 营业中 开放时间 服务时间 截止时间 咨询台'],
    [1000,'社区 居民 儿童 亲子 少儿 老年人 学生 职工 公共 便民 自助 临时 图书 报刊 书报 阅读 行李 包裹 物品 馆 阅览室 阅读区 图书馆 休息室 休息区 活动室 活动中心 服务点 寄存柜 储物柜 存放处 存放区 架 柜 箱 篮 摊 店 区 市场'],
    [1050,'花卉 鲜花 早餐 糕点 粮油 熟食 饮料 日用品 文具 玩具 书 鞋 服装 毛巾 纸巾 餐具 工具 衣物 杂物 厨房 浴室 家用 塑料 玻璃 陶瓷 木制 金属 便携 透明 小型 用品 储物 收纳 储物箱 收纳盒 收纳箱 收纳柜 工具箱 置物架 衣架 书架'],
    [1100,'水杯 水壶 饭盒 脸盆 垃圾桶 花盆 花瓶 碗 文件袋 茶杯 衣柜 鞋架 纸巾盒 自习室 公园 超市 商场 游客 自行车 停放处 手推车 婴儿车 雨伞 停放区 亭']
  ];
  function definition(word){
    const item=C.signs?.parts?.[word];
    return C.words[word]||(item&&{...item,explain:item.say});
  }
  const held=(C.test||[]).flatMap(t=>t.labels);
  const ids=new Map(),words=new Map();
  for(const [start,list] of approved)list.split(' ').forEach((word,i)=>{
    const t=definition(word);
    if(word==='-'||!t?.gloss||!t.explain||!t.read||held.some(w=>word.includes(w)||t.gloss.includes(w)))return;
    const id=String(start+i);
    ids.set(word,id);words.set(id,word);
  });
  const allowed=word=>ids.has(word);
  const date=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const today=()=>date(new Date());
  function after(day,n){
    const d=new Date(day+'T12:00:00');
    d.setDate(d.getDate()+n);
    return date(d);
  }
  const dated=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&after(d,0)===d;
  const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
  function valid([id,t]){
    if(!words.has(id)||!object(t)||Object.keys(t).length!==2||!dated(t.day)||!object(t.rounds))return false;
    return Object.entries(t.rounds).every(([slot,r])=>
      ['1','7','30'].includes(slot)&&object(r)&&Object.keys(r).length===5&&
      dated(r.day)&&r.day>=after(t.day,Number(slot))&&
      [null,false,true].includes(r.self)&&[false,'asked',true].includes(r.listen)&&typeof r.help==='boolean'&&
      [null,'word','solo','guided','miss','senseSolo','senseGuided','senseMiss'].includes(r.result)&&
      (!r.result||r.self!==null)&&(!['solo','senseSolo'].includes(r.result)||
        ((r.self||r.result==='senseSolo'&&slot==='7'||r.result==='solo'&&slot==='30'&&sceneFor(words.get(id)))&&!r.help&&!r.listen)));
  }
  let failed=false;
  // 写入临时失败时，只在本页保留已收藏词的轮次，避免看过释义再算成独立作答。
  const pendingHints=new Map();
  function read(){
    try{
      const store=window.localStorage,raw=store.getItem(key);
      const entries=raw===null?{}:JSON.parse(raw);
      if(object(entries)&&Object.entries(entries).every(valid))return {store,raw,entries};
    }catch{}
    return null;
  }
  // 保留其他页对其它词的更新。目标词变化或已移除时拒绝旧页面提交。
  function write(id,before,after){
    const s=read();
    if(!s||JSON.stringify(id?s.entries[id]:s.entries)!==JSON.stringify(before))return false;
    if(!id)s.entries={};
    else if(after)s.entries[id]=after;
    else delete s.entries[id];
    try{
      if(s.store.getItem(key)!==s.raw)return false;
      if(Object.keys(s.entries).length)s.store.setItem(key,JSON.stringify(s.entries));
      else s.store.removeItem(key);
      if(!after){if(id)pendingHints.delete(id);else pendingHints.clear()}
      failed=false;
      return true;
    }catch{failed=true;return false}
  }
  const has=word=>allowed(word)&&!!read()?.entries[ids.get(word)];
  function save(word){
    if(!allowed(word))return false;
    const s=read(),id=ids.get(word);
    if(!s)return false;
    return !!s.entries[id]||write(id,undefined,{day:today(),rounds:{}});
  }
  // 复习日固定从留下那天算。一次只做最近已到的轮次，不把漏掉的轮次补成准时。
  function list(onlyId){
    const s=read(),now=today(),items=[];
    const out={saved:!!s&&!failed,total:0,due:0,rounds:0,onTime:0,late:0,
      recalled:0,listened:0,helped:0,attempted:0,firstCorrect:0,senseAttempts:0,senseCorrect:0};
    if(s)for(const [id,prior] of pendingHints){
      if(s.entries[id]?.day!==prior.day)pendingHints.delete(id);
    }
    for(const [id,t] of Object.entries(s?.entries||{})){
      if(onlyId&&id!==onlyId)continue;
      let slot=0,next='';
      for(const n of steps){
        const due=after(t.day,n),r=t.rounds[n];
        if(due<=now)slot=n;
        else if(!next)next=due;
        if(!r?.result)continue;
        out.rounds++;
        if(r.day!==due){out.late++;continue}
        out.onTime++;
        if(r.self)out.recalled++;
        if(r.listen===true)out.listened++;
        if(r.help)out.helped++;
        if(r.result.startsWith('sense')){
          out.senseAttempts++;
          if(r.result==='senseSolo')out.senseCorrect++;
        }else if(r.result!=='word'){
          out.attempted++;
          if(r.result==='solo')out.firstCorrect++;
        }
      }
      const pending=!!slot&&!t.rounds[slot]?.result;
      const late=pending&&after(t.day,slot)<now;
      const item={id,t,word:words.get(id),now,slot,pending,late,next};
      const prior=pendingHints.get(id);
      if(prior){
        if(pending&&prior.slot===slot)markHint(item);
        else pendingHints.delete(id);
      }
      items.push(item);
      out.total++;
      if(pending)out.due++;
    }
    items.sort((a,b)=>b.pending-a.pending||a.late-b.late||a.t.day.localeCompare(b.t.day));
    out.saved=!!s&&!failed&&!pendingHints.size;
    return {out,items};
  }
  const summary=()=>list().out;
  const due=()=>summary().due;
  // 已经看到释义的到期词只做有提示练习。沿用已有草稿，不记录原文、来源或未收藏的词。
  function markHint(item){
    if(!item?.pending||item.now!==today())return false;
    const {id,t,now,slot}=item,prior=t.rounds[slot];
    if(prior?.help){pendingHints.delete(id);return true}
    const row={self:null,listen:false,result:null,...prior,day:now,help:true};
    const next={day:t.day,rounds:{...t.rounds,[slot]:row}};
    if(!write(id,t,next)){pendingHints.set(id,{day:t.day,slot});return false}
    pendingHints.delete(id);
    item.t=next;
    return true;
  }
  const itemFor=word=>allowed(word)?list(ids.get(word)).items[0]:null;
  const exposed=word=>markHint(itemFor(word));

  const gold=(id,k,label)=>btn(id,k,label,'action gold');
  const calm=(id,k,label)=>btn(id,k,label,'action calm');
  const flag=(id,label)=>btn(id,'flag',label,'action pkFlag');
  const face=word=>'<h2 class="pkWord">'+esc(word)+'</h2>';
  function screen(title,body,back,guide,gloss){
    let live=true;
    const day=today();
    function visible(){
      if(live&&!document.hidden&&day!==today()){rollover();open(home)}
    }
    // 看着旧词卡跨过午夜，重听、离开或恢复时按新一天核对。
    function rollover(){
      if(!gloss||gloss.now===today())return;
      const current=itemFor(gloss.word);
      const same=JSON.stringify(current?.t)===JSON.stringify(gloss.t);
      if(markHint(current)&&same)gloss.t=current.t;
    }
    // 另一页忘掉词时同步收起旧页，不能在旧卡片上继续答或恢复已删除的词。
    function changed(e){if(live&&(e.key===key||e.key===null))message(home,'pkChanged')}
    function restored(e){if(live&&e.persisted){rollover();open(home)}}
    view('paper pk',top(title,true)+'<section class="pad">'+body+'</section>',()=>{rollover();back()},()=>{
      live=false;window.removeEventListener?.('storage',changed);
      window.removeEventListener?.('pageshow',restored);
      globalThis.document?.removeEventListener?.('visibilitychange',visible);
      if(gloss)window.removeEventListener?.('pagehide',rollover);
    });
    window.addEventListener?.('storage',changed);
    window.addEventListener?.('pageshow',restored);
    globalThis.document?.addEventListener?.('visibilitychange',visible);
    if(gloss)window.addEventListener?.('pagehide',rollover);
    const on=(id,fn)=>bind(id,()=>{if(live){rollover();return fn()}});
    on.live=()=>live;
    if(guide){
      on('repeat',()=>V.say(guide,$('repeat'),true));
      $('repeat').click();
    }
    return on;
  }
  function message(back,kind){
    const labels={pkChanged:'这里变了，回去看看',pkUnavailable:'这次没存好，稍后再试',
      pkBlocked:'这个内容不能留下',noStar:'已取消以前的星星',pkGone:'已经忘掉了',pkSaved:'留下了，明天再想一想'};
    const on=screen('我留下的词',tell(labels[kind])+gold('pkDone','back','回去'),back,kind);
    on('pkDone',back);
  }
  const issue=back=>message(back,failed||!read()?'pkUnavailable':'pkChanged');
  function offer(word,back=home){
    if(!allowed(word))return message(back,'pkBlocked');
    const s=read();
    if(!s)return message(back,'pkUnavailable');
    const id=ids.get(word),t=s.entries[id];
    if(t){
      const item=itemFor(word);
      if(item?.pending&&!markHint(item))return issue(back);
      return card(item,back);
    }
    const on=screen('想留下吗？',face(word)+
      tell('只留课里的词和练习情况，不留照片')+
      '<small>只在这里保存。共用这台设备的人也能看到。随时可以忘掉。</small>'+
      gold('pkSave','mark','留下这个词')+calm('pkCancel','back','先不留'),back,'pkPrivacy');
    on('pkSave',()=>save(word)?message(back,'pkSaved'):issue(back));
    on('pkCancel',back);
  }
  // 原来的收藏可以单独管理。点一下旧星星，只打开确认页。
  function earlier(id,word,back){
    const before=log.summary();
    if(!before.stars.includes(id))return message(back,'pkChanged');
    const on=screen('以前留下的词',face(word)+tell('继续留着吗？')+
      gold('pkKeep','back','继续留着')+flag('pkConfirmForget','取消以前的星星'),back,'pkEarlier');
    on('pkKeep',back);
    on('pkConfirmForget',()=>{
      const now=log.summary();
      if(!now.stars.includes(id)||now.starDays?.[id]!==before.starDays?.[id])return message(back,'pkChanged');
      log.star(id);
      const after=log.summary();
      message(back,after.saved&&!after.stars.includes(id)?'noStar':'pkUnavailable');
    });
  }
  function forget(item,back,all){
    if(hiddenWord(item)&&!markHint(item))return issue(back);
    const on=screen('要忘掉吗？',(item?face(item.word):'')+
      tell(item?'连同练习记录一起忘掉？':'这里的词和练习记录全忘掉？')+
      gold('pkKeep','back','继续留着')+flag('pkConfirmForget',item?'忘掉这个词':'全部忘掉'),
      back,item?'pkForget':'pkClear');
    on('pkKeep',back);
    on('pkConfirmForget',()=>{
      if(!write(item?.id,item?.t||all,null))return issue(back);
      message(back,'pkGone');
    });
  }
  const note=item=>item.pending?(item.late?'可以补练':'今天练'):
    item.next?(item.next===after(item.now,1)?'明天再来':Number(item.next.slice(5,7))+' 月 '+Number(item.next.slice(8))+' 日再来'):'想听就点';
  function card(item,back){
    if(!item||item.now!==today())return issue(back);
    if(item.pending)return practice(item,back);
    const entry=definition(item.word);
    const retry=['miss','senseMiss'].includes(item.t.rounds[item.slot]?.result)&&scenario(item.word,item.slot);
    const on=screen('留下的词',face(item.word)+tell(entry.gloss)+
      '<small>'+note(item)+' · 随时能再听</small>'+gold('pkDone','back','回去')+
      (retry?calm('pkAgain','try','再试一次'):'')+
      flag('pkForget','忘掉这个词'),back,[entry.explain,retry?'pkReview':'pkCard'],item);
    if(retry)on('pkAgain',()=>practice(item,back,true));
    on('pkForget',()=>forget(item,back));
    on('pkDone',back);
  }
  // A reverse question must not give its answer away on the shelf.
  // When the target itself is an answer option, keep it off the shelf and
  // out of the spoken choices until the first response.
  function sceneFor(word){
    const q=C.later?.[word];
    return q?.labels[0]===word&&q.labels.every(allowed)?q:null;
  }
  const hiddenWord=item=>!!item?.pending&&(
    item.slot===7&&!!C.senses?.[item.word]||item.slot===30&&!!sceneFor(item.word)&&!!C.decisions?.[item.word]);
  function open(back=home){
    const {out,items}=list(),again=()=>open(back);
    if(!out.total&&!out.saved)return message(back,'pkUnavailable');
    const title=out.due?'今天可以练 '+out.due+' 个':out.total?'留下了 '+out.total+' 个词':'还没留下词';
    const on=screen('我留下的词',tell(title)+
      (out.due?gold('pkStart','next','想一想'):!out.total?gold('pkDone','back','回去'):'')+
      (out.total?'<small>点词卡看一看。点小旗子，可以忘掉。</small>':'<small>在课程里点星星，选“留下这个词”。</small>')+
      items.map((item,i)=>'<div class="pkRow"><button class="strip" id="pkWord'+i+'">'+
        icon(item.pending?'calendar':'mark')+'<span><strong>'+(hiddenWord(item)?'听一听，找一找':esc(item.word))+'</strong><small>'+note(item)+'</small></span></button>'+
        btn('pkForget'+i,'flag','','round',hiddenWord(item)?'忘掉这个词':'忘掉'+item.word)+'</div>').join('')+
      (items.length>1?flag('pkClear','全部忘掉'):''),back,out.due?'pkDue':out.total?'pkShelf':'pkEmpty');
    if(out.due)on('pkStart',()=>practice(items[0],again));
    if(!out.total)on('pkDone',back);
    items.forEach((item,i)=>{
      on('pkWord'+i,()=>card(item,again));
      on('pkForget'+i,()=>forget(item,again));
    });
    if(items.length>1)on('pkClear',()=>forget(null,again,Object.fromEntries(items.map(i=>[i.id,i.t]))));
  }

  function scenario(word,slot){
    // 只从核定词组里取不同含义的例子。认词和理解词义单列，不能算独立办事。
    const item=C.senses?.[word];
    if(item){
      const [label,clip,others]=item;
      const names=[word,...(slot===1?others.slice(0,1):slot===7?others.slice(-2):others.slice(-1))];
      if(!names.every(w=>allowed(w)&&C.senses[w]))return null;
      const find=slot===7,month=slot===30,part=month?3:0;
      return {sense:true,find,title:find?'听意思，找词':month?'放到生活里':'看词，想意思',
        question:find?label:month?'和哪件事对得上？':'哪个意思对得上？',
        say:find?['pkFind',clip]:[month?'pkMonth':'pkMeaning'],
        choices:find?names:names.map(w=>C.senses[w][part]),
        listen:find?names.map(w=>definition(w).read):names.map(w=>C.senses[w][part+1])};
    }
    // 先用换情境的题。第三回可在另一个场景中找词，不在题面展示目标词。
    if(slot===30){
      const q=sceneFor(word);
      if(q)return {...q,find:true,choices:q.labels,listen:q.labels.map(w=>C.words[w].read)};
    }
    const q=(slot===7?C.weekly:slot===30?C.monthly:C.revisits)?.[word];
    return q&&!held.some(w=>[q.title,q.question,...q.choices].some(s=>s.includes(w)))?q:null;
  }
  function practice(item,back,repeatMiss=false){
    if(!repeatMiss&&pendingHints.has(item.id)&&!markHint(item))return issue(back);
    let {id,t,word,now,slot,late}=item;
    const entry=definition(word),q=scenario(word,slot);
    const title=late?'补练':'第 '+slot+' 天';
    let row=t.rounds[slot]||{day:now,self:null,listen:false,help:false,result:null};
    if(today()!==now||JSON.stringify(read()?.entries[id])!==JSON.stringify(t))return issue(back);
    function record(change){
      const r={...row,...change,day:now},next={day:t.day,rounds:{...t.rounds,[slot]:r}};
      if(today()!==now||!write(id,t,next)){issue(back);return false}
      row=r;t=next;
      return true;
    }
    function think(){
      const on=screen(title,face(word)+tell('自己念一念，说说意思')+
        gold('pkRecall','ok','我想起来了')+calm('pkHelp','ear','帮我想想')+
        '<div class="duo">'+btn('pkRead','hear','听读音','pill')+btn('pkForget','flag','忘掉词','pill')+'</div>'+
        '<small>不用录音，只是自己想一想。</small>',back,late?['pkLate','pkThink']:'pkThink');
      on('pkRead',async()=>{
        // 未听完不计重听；已经请求过提示的轮次也不能因中途退出变成独立首选。
        if(!row.listen&&!record({listen:'asked'}))return;
        if(await V.say(entry.read,$('pkRead'))&&on.live()&&!document.hidden){
          if(row.listen===true||record({listen:true}))V.say('pkHeard',$('pkRead'));
        }
      });
      on('pkRecall',()=>start(false));
      on('pkHelp',()=>start(true));
      on('pkForget',()=>forget({id,t,word},back));
    }
    function start(help){
      const assisted=help||row.help;
      if(!record({self:!assisted&&!row.listen,help:assisted,result:q?null:'word'}))return;
      if(!q)return feedback();
      if(help)return explain();
      quiz();
    }
    function explain(){
      const on=screen(title,face(word)+tell(entry.gloss)+gold('pkTry','next',q.sense?'再试试':'换件事试试')+
        calm('pkWait','back','先歇歇'),back,[entry.explain,'pkTry'],{id,t,word,now});
      on('pkTry',quiz);on('pkWait',back);
    }
    function quiz(rehearse=false){
      const order=mix(q.choices.map((_,i)=>i)),clips=[...(rehearse?['pkRehearse']:[]),q.say].flat();
      let selected=null,heard=false;
      const buttons=order.map((i,n)=>{
        if(!q.find)clips.push(['pkOne','pkTwo','pkThree'][n],q.listen[i]);
        return btn('pkChoice'+n,q.find?'ok':'hear',(n+1)+'　'+esc(q.choices[i]),'action answerTile'+(q.find?' pkMatch':''));
      });
      clips.push('pkChoose');
      const scene=q.sense?(q.find?'':face(word)):
        '<div class="decisionScene"><img alt="" src="'+art(q.bg)+'"><div><small>'+esc(q.title)+'</small>'+
        (q.labels?'':'<h2>'+esc(word)+'</h2>')+'</div></div>';
      const on=screen(rehearse?'再试一次':q.sense?q.title:'换件事试试',
        scene+tell(q.question)+'<div class="decisionList">'+buttons.join('')+'</div>'+
        gold('pkConfirm','ok','选好了')+calm('pkHelp','ear','听词义'),back);
      function paint(){
        order.forEach((v,n)=>$('pkChoice'+n).setAttribute('aria-pressed',String(selected===v)));
        $('pkConfirm').disabled=selected===null;
      }
      on('repeat',async()=>{
        if(await V.say(clips,$('repeat'),true)&&on.live()&&!document.hidden)heard=true;
      });
      order.forEach((i,n)=>on('pkChoice'+n,()=>{
        selected=i;paint();
        V.say(q.find?'pkConfirm':[q.listen[i],'pkConfirm'],$('pkChoice'+n));
      }));
      on('pkHelp',()=>{
        if(rehearse){V.say(entry.explain,$('pkHelp'));return}
        if(record({help:true,...(q.find?{self:false}:{})}))explain();
      });
      on('pkConfirm',()=>{
        if(selected===null)return;
        if(rehearse){feedback(selected===0);return}
        const solo=heard&&(q.find||row.self)&&!row.help&&!row.listen;
        const result=q.sense?(selected!==0?'senseMiss':solo?'senseSolo':'senseGuided'):
          selected!==0?'miss':solo?'solo':'guided';
        if(record({result,...(q.find?{self:false}:{})}))feedback();
      });
      paint();$('repeat').click();
    }
    function feedback(tried=null){
      const next=list().items.find(item=>item.pending);
      const shown={id,t,word,now};
      const missed=tried===null?['miss','senseMiss'].includes(row.result):!tried;
      const guide=q?[missed?'pkGuide':'pkRight',q.listen[0]]:[row.help?'pkGuide':'pkCheck'];
      const on=screen(late?'这次补练':q?'一起对一对':'自己回想',face(word)+
        (q&&!q.find?'<h2>'+esc(q.choices[0])+'</h2>':'')+
        tell(entry.gloss)+gold('pkDone','next',next?'想下一个':'回去')+
        (missed?calm('pkAgain','try','再试一次'):'')+
        flag('pkForget','忘掉这个词'),back,[...guide,entry.explain,...(missed?['pkReview']:[]),next?'pkNext':'pkDone'],shown);
      if(missed)on('pkAgain',()=>quiz(true));
      on('pkDone',next?()=>practice(next,back):back);
      on('pkForget',()=>forget(shown,back));
    }
    if(repeatMiss&&q)return quiz(true);
    if(q?.find){if(row.help)explain();else quiz()}
    else if(row.self===null)think();
    else if(!q)start(row.help);
    else if(row.help)explain();
    else quiz();
  }
  return Object.freeze({save,allowed,has,due,open,offer,earlier,exposed,summary});
};
