(() => {
  const { presets, visualStyles, resolvePreset, resolveAppearance, appearanceURL } = PrismTheme;
  const id = name => document.getElementById(name);
  const params = new URLSearchParams(location.search);
  const keys = Object.keys(presets);
  const scenes = {
    dashboard: ['监控仪表盘', '../index.html'],
    data: ['服务目录', '../examples/frameworks/react/index.html#data'],
    detail: ['服务详情', '../examples/frameworks/react/index.html#detail/api-gateway'],
    workspace: ['团队工作区', '../examples/frameworks/vue/index.html#workspace'],
    settings: ['工作区设置', '../examples/frameworks/vue/index.html#settings'],
    account: ['账户登录', '../examples/frameworks/vue/index.html#authentication'],
    event: ['实验室开放日', '../examples/open-day/index.html']
  };
  // The fourth swatch can be a decorative ink rather than a control color.
  const collection = {
    standard: ['dashboard', '#101826 #35405a #aaa4f4 #73d3cf', '原版 CloudOps。圆角卡片、细分隔线与三色曲线，深浅模式共用同一布局。'],
    cobalt: ['data', '#f9fafc #171b20 #194ad2 #ceddfa', '用钴蓝数字和粗细不同的横线组织信息。点击健康状态即可筛选服务。'],
    dusk: ['account', '#161a32 #544875 #c1a8de #eba69c', '层叠山影和落日烘托斜体标题，表单集中在一块安静的阅读区。'],
    fern: ['workspace', '#f2efe2 #a5b38a #46623f #ac8652', '标本叶片、米色纸张与手记横线。成员列表与新增表单分栏排列。'],
    slate: ['dashboard', '#121a29 #334154 #93a4f4 #92e1b3', '顶部导航、紧凑的纵向指标列与横向资源带。切换环境可以比较两组数据。'],
    ivory: ['settings', '#fff9eb #ccd8e7 #17395b #b99d6d', '象牙纸底、双线和中轴对称构图，让标题与主要操作上下呼应。'],
    gilt: ['detail', '#101a14 #0a5037 #cfab5f #ffebad', '用放射扇纹和阶梯式金属边框组织标题，让关键读数保留独立空间。'],
    clay: ['settings', '#f4eadb #ceb798 #9a4b31 #43362c', '以陶土印记、留白和错位排版组织内容，输入框聚焦时强调底线。'],
    signal: ['workspace', '#f5efda #194cbb #e5351e #ffc523', '圆形代表所有者，方形代表编辑者，扇形代表查看者。切换权限即可看到变化。'],
    spectrum: ['dashboard', '#160f25 #ae8dff #61dfee #ff749a', '光谱线条、等宽读数和刻度。聚焦趋势图后，用左右方向键逐点查看数据。'],
    iris: ['detail', '#072f2b #30846c #f5ce8b #e59173', '鸢尾花、弧线和杏金色点缀墨绿底面，按钮与边框沿用花瓣的曲线。']
  };
  // Layout, composition, type, materials, graphics, interaction and data.
  const rules = {
    standard: ['固定侧栏，手机抽屉','四项概览，主图在左','系统无衬线','圆角与细边框','线性图标','悬停读数，单击固定','三色曲线，共用时间轴'],
    cobalt: ['编号索引，侧栏筛选','粗横线分区，蓝色大数字','DM Sans 粗体','平面色块','十进制序号','选中项反白或加底线','直线连接，突出端点'],
    dusk: ['横幅与浮层，手机保留山景','景深从标题延伸至内容','Cormorant Garamond 斜体','半透明叠层','远山与暮光','弹窗邀请，柔和过渡','平滑曲线与渐隐填充'],
    fern: ['侧注与正文，手机清单','左侧读数，右侧主图','Lora 与等宽注释','纸色与手记横线','叶片标本与刻度','底线强调焦点','横线与取样点'],
    slate: ['顶部导航，纵列指标','反白核心读数，紧凑分区','Jost 与系统字体','平面灰阶','矩形模块','行内修改权限','独立刻度，三轨折线'],
    ivory: ['中轴式名册，单列邀请','居中标题与对称留白','EB Garamond 小型大写','象牙底与双线','盾徽与罗马序号','弹窗邀请，Esc 返回','节点曲线与水平分区'],
    gilt: ['标题分层，独立容量栏','数字居中，阶梯边框','Jost 大写与衬线数字','深绿与金属描边','放射扇纹','悬停金色投影','菱形刻度点与分段计量'],
    clay: ['错位留白，移动端缩进','疏密交替，表单靠下','明朝体与 Lora','陶土与浅纸纹','不规则印记','聚焦时突出底线','点状横线，取消面积填充'],
    signal: ['成员墙，手机单列','红黄蓝色块划分功能','Archivo Black','硬边与实色投影','以几何形状标记角色','按压反馈，角色联动','请求量柱状图叠加两条折线'],
    spectrum: ['横向工具带，手机先看图','多通道读数与共享游标','Space Mono','暗底与发光色带','波形与细刻度','方向键逐点读取，回车锁定','三轨曲线与联动读数'],
    iris: ['顶部导航，拱形档案','曲线边界与叶形角','Baskervville 斜体','墨绿与杏金描边','花瓣与藤蔓','弧形悬停，弹窗邀请','平滑曲线与渐变色面']
  };
  const hints = {
    dashboard: '聚焦趋势图后可用左右方向键读数，单击可固定读数，按 Esc 清除。',
    data: '输入 Messaging 查找服务，再选 Watching 查看筛选结果。',
    detail: '点 Watch service 关注服务，再点一次取消。',
    workspace: '添加一位成员，再用角色菜单切换编辑和查看权限。',
    settings: '修改时区，保存更改或撤回尚未保存的编辑。',
    account: '使用页面上的演示码登录，或试用本地注册流程。',
    event: '选择一个参观场次，再切换预设查看同一份日程的不同排版。'
  };
  const pick = id('choices'), scene = id('scene'), other = id('other'), size = id('size');
  const panes = [...document.querySelectorAll('article')];
  let active = resolvePreset(params.get('preset'));
  let alternate = resolvePreset(params.get('compare'), active === 'standard' ? 'spectrum' : 'standard');
  let paired = params.has('compare') && active !== alternate && Object.hasOwn(presets, params.get('compare'));
  if (active === alternate) alternate = active === 'standard' ? 'spectrum' : 'standard';
  let mode = ['light', 'dark'].includes(params.get('mode')) ? params.get('mode') : 'auto';
  let gray = params.get('gray') === '1';
  scene.add(new Option('各风格推荐页', 'auto'));
  for (const [key, [title]] of Object.entries(scenes)) scene.add(new Option(title, key));
  if (Object.hasOwn(scenes, params.get('page'))) scene.value = params.get('page');
  if (['phone', 'tablet', 'desktop'].includes(params.get('size'))) size.value = params.get('size');
  let full = params.get('zoom') === '100';
  let focused = params.get('focus') === '1';
  function presentGallery() {
    id('viewer').hidden = id('browse').hidden = id('compare').hidden = true;
    id('gallery').hidden = id('resume').hidden = false;
    id('resume').href = '?preset=' + active + '&size=desktop';
    const switcher = document.querySelector('.switcher');
    function list(sample) {
      for (const btn of switcher.children) btn.setAttribute('aria-pressed', btn.dataset.sample === sample);
      id('sheets').replaceChildren();
      for (const [i,key] of keys.entries()) {
        const page = sample === 'auto' ? collection[key][0] : sample;
        const alt = active !== key ? active : key === 'standard' ? 'spectrum' : 'standard';
        const url = '?preset=' + key + '&page=' + page + '&size=' + (innerWidth < 700 ? 'phone' : innerWidth <= 960 ? 'tablet' : 'desktop');
        const item = document.createElement('section');
        const scheme = visualStyles[presets[key].style].zh;
        item.innerHTML = `<a class="cover" href="${url}"><img width="720" height="500" alt="${key} · ${scenes[page][0]}" src="./sheets/${key}-${page}.png"><div><small>${String(i+1).padStart(2,'0')}</small><b>${key}</b><span>${scheme}</span></div></a>
          <a class="pair" href="${url}&compare=${alt}&focus=1" aria-label="${key} 与 ${alt} 并排对比" title="与 ${alt} 并排对比">对比 ↗</a>`;
        id('sheets').append(item);
      }
    }
    switcher.addEventListener('click', e => {
      if (!e.target.dataset.sample) return;
      const sample = e.target.dataset.sample;
      list(sample);
      if (location.protocol !== 'file:') history.replaceState(null, '', '?view=gallery&preset=' + active + '&page=' + sample);
    });
    list(['dashboard','workspace'].includes(scene.value) ? scene.value : 'auto');
  }
  if (params.get('view') === 'gallery') { presentGallery(); return; }
  id('count').textContent = keys.length;
  PrismTheme.fillPresetOptions(other);
  for (const key of keys) {
    const btn = document.createElement('button');
    const [example, inks] = collection[key];
    btn.dataset.key = key;
    btn.innerHTML = '<i aria-hidden="true"></i><b></b><span></span>';
    btn.querySelector('i').style.background = 'linear-gradient(122deg,' +
      inks.split(' ').map((ink,i) => ink + ' ' + i*25 + '% ' + (i+1)*25 + '%').join(',') + ')';
    btn.querySelector('b').textContent = key;
    btn.querySelector('span').textContent = visualStyles[presets[key].style].zh;
    btn.title = scenes[example][0];
    btn.addEventListener('click', () => {
      if (key === alternate) alternate = active;
      active = key;
      render();
      if (innerWidth <= 960) pick.scrollLeft = btn.offsetLeft - pick.offsetLeft - 6;
    });
    pick.append(btn);
  }
  function resize(pane) {
    if (pane.hidden) return;
    const canvas = pane.querySelector('.canvas'), frame = pane.querySelector('iframe');
    const available = canvas.clientWidth;
    if (!available) return;
    const width = ({desktop:1440, tablet:768, phone:390})[size.value] ||
      (paired && innerWidth > 960 ? 1440 : Math.max(320, available));
    const scale = full ? 1 : Math.min(1, available / width);
    pane.querySelector('output').textContent = width + 'px · ' + Math.round(scale * 100) + '%';
    frame.style.width = width + 'px';
    frame.style.height = Math.ceil(canvas.clientHeight / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    frame.style.marginLeft = Math.max(0, (available - width) / 2) + 'px';
  }
  function appearance(key) {
    return resolveAppearance({ preset: key, mode });
  }
  function sync(frame) {
    const origin = location.protocol === 'file:' ? '*' : location.origin;
    frame.contentWindow.postMessage({ type: 'lv:preview', ...appearance(frame.dataset.key) }, origin);
  }
  for (const pane of panes) {
    const frame = pane.querySelector('iframe');
    frame.addEventListener('load', () => { if (frame.dataset.key) sync(frame); });
    new ResizeObserver(() => resize(pane)).observe(pane.querySelector('.canvas'));
  }
  function show(pane, key, current) {
    const frame = pane.querySelector('iframe');
    const url = appearanceURL(new URL(scenes[current][1], location.href), appearance(key));
    pane.querySelector('a').href = url.href;
    pane.querySelector('p').textContent = collection[key][0] === current && mode === 'auto'
      ? collection[key][2] : visualStyles[presets[key].style].zh + ' · ' + hints[current];
    frame.dataset.key = key;
    resize(pane);
    if (frame.dataset.scene !== current) {
      frame.dataset.scene = current;
      url.searchParams.set('embed', 'collection');
      url.searchParams.set('slot', pane === panes[0] ? 'a' : 'b');
      frame.src = url.href;
    } else sync(frame);
  }
  function render() {
    id('viewer').classList.toggle('focused', focused);
    id('focus').setAttribute('aria-pressed', focused);
    id('focus').textContent = focused ? '显示侧栏' : '隐藏侧栏';
    id('zoom').setAttribute('aria-pressed', full);
    id('panes').classList.toggle('native', full);
    id('notes').replaceChildren();
    for (const key of paired ? [active, alternate] : [active]) {
      const note = document.createElement('section');
      const labels = ['布局','构图','字体','材质','图形','交互','图表'];
      note.innerHTML = '<b>' + key + '</b><dl>' + rules[key].map((v,i) => '<dt>' + labels[i] + '</dt><dd>' + v + '</dd>').join('') + '</dl>';
      id('notes').append(note);
    }
    id('browse').href = '?view=gallery&preset=' + active + '&page=' + scene.value;
    for (const button of pick.children) button.setAttribute('aria-pressed', button.dataset.key === active);
    for (const button of id('modes').children) button.setAttribute('aria-pressed', button.dataset.mode === mode);
    for (const option of other.options) option.disabled = option.value === active;
    id('compare').setAttribute('aria-pressed', paired);
    id('gray').setAttribute('aria-pressed', gray);
    id('panes').classList.toggle('grayscale', gray);
    id('panes').classList.toggle('paired', paired);
    other.value = alternate;
    panes[1].hidden = !paired;
    const current = scene.value === 'auto' ? collection[active][0] : scene.value;
    id('primary').textContent = active + ' · ' + visualStyles[presets[active].style].zh + '  /  ' + scenes[current][0];
    show(panes[0], active, current);
    if (paired) show(panes[1], alternate, current);
    id('studio').href = appearanceURL(new URL('./index.html#templates', location.href), appearance(active));
    const state = new URL(location.href);
    state.search = new URLSearchParams({ preset: active, page: scene.value, mode, size: size.value });
    if (paired) state.searchParams.set('compare', alternate);
    if (gray) state.searchParams.set('gray', '1');
    if (full) state.searchParams.set('zoom', '100');
    if (focused) state.searchParams.set('focus', '1');
    try { history.replaceState(null, '', state); } catch { /* File previews can restrict history. */ }
  }
  id('zoom').addEventListener('click', () => { full = !full; render(); });
  id('focus').addEventListener('click', () => { focused = !focused; render(); });
  id('guide').addEventListener('click', () => {
    id('notes').hidden = !id('notes').hidden;
    id('guide').setAttribute('aria-expanded', !id('notes').hidden);
  });
  id('compare').addEventListener('click', () => { paired = !paired; render(); });
  id('gray').addEventListener('click', () => { gray = !gray; render(); });
  other.addEventListener('change', () => { alternate = other.value; render(); });
  id('modes').addEventListener('click', e => { if (e.target.dataset.mode) { mode = e.target.dataset.mode; render(); } });
  scene.addEventListener('change', render);
  size.addEventListener('change', render);
  render();
  if (innerWidth <= 960) pick.scrollLeft = pick.querySelector('[aria-pressed=true]').offsetLeft - pick.offsetLeft - 6;
})();
