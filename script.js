const scenarios=[{id:'work',icon:'💻',title:'我在家工作',desc:'希望有舒適、專注的工作角落'},{id:'cook',icon:'🍳',title:'我想好好煮一餐',desc:'讓料理動線更順暢自在'},{id:'switch',icon:'🔄',title:'工作煮飯交替',desc:'一個空間，靈活切換多種模式'},{id:'relax',icon:'☕',title:'下班後放鬆',desc:'享受喝茶、聊天的療癒時光'}];
const painOptions=['油煙與通風','收納不足','工作與料理互相干擾','空間太小','噪音問題','照明不足'];
const plans=[{id:'flex',icon:'↕',art:'🪑',name:'彈性升降工作中島',subtitle:'一座中島，兩種生活節奏',description:'以可調高度的中島做為工作與料理切換核心，搭配獨立的電源及設備安全配置。',points:['辦公與料理檯面使用模式分明','以情境燈光輔助工作與放鬆','預留電器、座椅與動線所需空間']},{id:'zone',icon:'◫',art:'🏡',name:'雙區分流料理空間',subtitle:'讓油煙和專注各得其所',description:'將高油煙烹調區與較安靜的工作／交誼區分開，降低氣味與聲音互相干擾。',points:['料理區集中配置排煙設備','辦公區遠離熱源與水槽','保留家庭互動與彈性收納']},{id:'compact',icon:'▤',art:'🧺',name:'輕量模組收納廚房',subtitle:'小空間，也有從容餘裕',description:'以收納模組、可移動工作檯與分層照明，優先提升有限坪數的日常效率。',points:['垂直收納與隱藏式工作設備','可移動輔助桌面靈活調整','降低閒置檯面與雜物佔用']}];
const $=id=>document.getElementById(id);const state={step:1,selected:['work','switch'],pains:['收納不足'],plan:null,dailyScenes:[],dailyNone:false};const savedKey='space-for-living-plans';
function getSaved(){try{return JSON.parse(localStorage.getItem(savedKey)||'[]')}catch{return []}}function setSaved(items){try{localStorage.setItem(savedKey,JSON.stringify(items));return true}catch{return false}}
function drawScenarios(){const target=$('scenarioCards');target.innerHTML='';scenarios.forEach(item=>{const checked=state.selected.includes(item.id),rank=state.selected.indexOf(item.id);const card=document.createElement('article');card.className='scenario-card'+(checked?' selected':'');card.innerHTML=`<span class="check-indicator">${checked?'✓':''}</span><span class="symbol">${item.icon}</span><strong>${item.title}</strong><small>${item.desc}</small>`;card.addEventListener('click',()=>{state.selected=checked?state.selected.filter(x=>x!==item.id):[...state.selected,item.id];drawScenarios();saveDraft()});if(checked){const priority=document.createElement('div');priority.className='priority';priority.innerHTML=`優先 ${rank+1} <button aria-label="提高${item.title}優先順序" ${rank===0?'disabled':''}>↑</button><button aria-label="降低${item.title}優先順序" ${rank===state.selected.length-1?'disabled':''}>↓</button>`;const [up,down]=priority.querySelectorAll('button');up.addEventListener('click',e=>{e.stopPropagation();swap(rank,rank-1)});down.addEventListener('click',e=>{e.stopPropagation();swap(rank,rank+1)});card.appendChild(priority)}target.appendChild(card)})}
function swap(i,j){[state.selected[i],state.selected[j]]=[state.selected[j],state.selected[i]];drawScenarios();saveDraft()}
function drawPains(){const box=$('painPoints');box.innerHTML='';painOptions.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='chip'+(state.pains.includes(s)?' selected':'');b.textContent=s;b.setAttribute('aria-pressed',state.pains.includes(s));b.addEventListener('click',()=>{state.pains=state.pains.includes(s)?state.pains.filter(x=>x!==s):[...state.pains,s];drawPains();saveDraft()});box.appendChild(b)})}
function data(){return {area:$('area').value,layout:$('layout').value,days:Number($('workDays').value),hours:Number($('kitchenHours').value),cooking:$('cooking').value,style:$('style').value,pains:[...state.pains],scenes:[...state.selected],dailyScenes:[...state.dailyScenes],dailyNone:state.dailyNone,dailyCustomNeeds:$('dailyCustomNeeds').value,dailyNeeds:selectedDailyNeeds(state.dailyScenes)}}
const draftKey = 'space-for-living-draft';
const questionnaireFields = {
  area: 'area', layout: 'layout', days: 'workDays', hours: 'kitchenHours',
  cooking: 'cooking', style: 'style'
};

function saveDraft() {
  try {
    sessionStorage.setItem(draftKey, JSON.stringify({ ...data(), step: state.step, stepVersion: 2, plan: state.plan }));
  } catch {
    // The planner can still be used when browser storage is unavailable.
  }
}

function restoreAnswers(snapshot) {
  for (const [key, id] of Object.entries(questionnaireFields)) {
    const field = $(id);
    if (snapshot[key] == null) continue;
    const value = String(snapshot[key]);
    if (field.type === 'range' || Array.from(field.options).some(option => option.value === value)) {
      field.value = value;
    }
  }
  if (Array.isArray(snapshot.scenes)) {
    state.selected = [...new Set(snapshot.scenes.filter(id => scenarios.some(scene => scene.id === id)))];
  }
  if (Array.isArray(snapshot.pains)) {
    state.pains = [...new Set(snapshot.pains.filter(pain => painOptions.includes(pain)))];
  }
  const dailyIds = Array.isArray(snapshot.dailyScenes) ? snapshot.dailyScenes : [];
  state.dailyScenes = [...new Set(dailyIds.filter(id => dailyScenarios.some(scene => scene.id === id)))];
  state.dailyNone = snapshot.dailyNone === true && state.dailyScenes.length === 0;
  $('dailyCustomNeeds').value = typeof snapshot.dailyCustomNeeds === 'string' ? snapshot.dailyCustomNeeds : '';
  updateDailyScenarios();
  const plan = plans.find(item => item.id === snapshot.plan || item.name === snapshot.name);
  state.plan = plan?.id ?? null;
  $('workDaysValue').textContent = $('workDays').value + ' 天';
  $('kitchenHoursValue').textContent = $('kitchenHours').value + ' 小時';
  drawScenarios();
  drawPains();
}

const dailyScenarios = [
  {id: 'meeting', title: '會議前的五分鐘',
    description: '線上會議即將開始，但桌面還放著早餐與餐具，需要快速整理並進入工作狀態。',
    needs: ['快速切換', '獨立設備收納'], icon: 'M4 5h16v12H4z M2 20h20 M9 9h6'},
  {id: 'lunch', title: '午休的三十分鐘',
    description: '希望在有限的午休時間內完成料理、用餐及清潔。',
    needs: ['動線最佳化', '集中式家電'], icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2'},
  {id: 'after-work', title: '下班後的轉換',
    description: '結束居家辦公後，需要將工作空間恢復為料理與生活空間。',
    needs: ['彈性檯面', '獨立設備收納'], icon: 'M3 8h17l-4-4 M21 16H4l4 4'},
  {id: 'visitor', title: '突如其來的訪客',
    description: '朋友突然到訪，希望快速整理廚房，維持居家空間的整潔。',
    needs: ['隱藏式收納', '空間整潔'], icon: 'M5 21h14 M7 21V4h10v17 M13 12h1'},
  {id: 'conflict', title: '兩人的空間衝突',
    description: '一人在家工作，另一人正在料理，容易受到油煙、噪音及活動動線的干擾。',
    needs: ['乾濕分離', '噪音控制', '動線分流'], icon: 'M12 21v-7L5 7 M5 12V7h5 M12 14l7-7 M14 7h5v5'},
  {id: 'meal-prep', title: '週末大量備餐',
    description: '一次準備整週的餐點，需要比平常更大的料理及食材處理空間。',
    needs: ['彈性檯面', '食材收納'], icon: 'M3 8h18v12H3z M2 5h20v3H2z M9 12h6'},
  {id: 'late-night', title: '深夜的一碗麵',
    description: '深夜想準備簡單餐點，但不希望打擾正在休息的家人。',
    needs: ['局部照明', '低噪音設備'], icon: 'M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z'},
  {id: 'appliances', title: '家電無處安放',
    description: '咖啡機、氣炸鍋、微波爐等小家電占據大量檯面空間。',
    needs: ['家電整合', '垂直收納', '電源配置'], icon: 'M4 3h16v15H4z M4 8h16 M8 12h8 M7 18v3 M17 18v3'},
  {id: 'solo', title: '一個人的晚餐',
    description: '平時多為獨自用餐，不需要大型餐桌，希望保留更多活動空間。',
    needs: ['彈性餐桌', '空間利用最佳化'], icon: 'M4 8h16 M6 8v12 M18 8v12 M8 4h8'},
  {id: 'coffee', title: '工作中的咖啡時光',
    description: '居家辦公時經常沖泡咖啡或準備飲品，希望減少不必要的移動。',
    needs: ['獨立飲品區', '工作動線最佳化'], icon: 'M4 9h12v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z M16 10h2a2 2 0 0 1 0 4h-2 M3 21h17 M8 3v3 M12 3v3'},
  {id: 'family-change', title: '家庭成員的變化',
    description: '未來可能因結婚、生育或家庭成員增加，需要重新調整空間配置。',
    needs: ['模組化設計', '空間擴充性'], icon: 'M3 11l9-7 9 7 M6 10v10h12V10 M10 20v-5h4v5'},
  {id: 'baking', title: '假日的烘焙時光',
    description: '平日較少料理，但假日烘焙時需要較大的操作檯面。',
    needs: ['彈性檯面', '器具分類收納'], icon: 'M3 12h18l-2 7H5z M8 12c0-4 4-4 4-8 0 3 4 4 4 8'}
];

const planDailyNeeds = {
  flex: ['快速切換', '獨立設備收納', '彈性檯面', '電源配置', '工作動線最佳化'],
  zone: ['動線最佳化', '乾濕分離', '噪音控制', '動線分流', '局部照明', '低噪音設備', '獨立飲品區'],
  compact: ['集中式家電', '隱藏式收納', '空間整潔', '食材收納', '家電整合', '垂直收納', '彈性餐桌', '空間利用最佳化', '模組化設計', '空間擴充性', '器具分類收納']
};

function selectedDailyNeeds(ids) {
  return [...new Set(ids.flatMap(id => dailyScenarios.find(scene => scene.id === id)?.needs ?? []))];
}

function renderTags(target, labels) {
  const group = document.createElement('div');
  group.className = 'chip-group tags';
  for (const label of labels) {
    const tag = document.createElement('span');
    tag.className = 'chip';
    tag.textContent = label;
    group.append(tag);
  }
  target.append(group);
}

function updateDailyScenarios() {
  for (const button of $('dailyScenarioCards').children) {
    button.setAttribute('aria-pressed', String(state.dailyScenes.includes(button.dataset.scene)));
  }
  $('dailyNone').setAttribute('aria-pressed', String(state.dailyNone));
  $('dailyCount').textContent = `已選取 ${state.dailyScenes.length} 個情境`;
  $('dailyClear').disabled = !state.dailyScenes.length && !state.dailyNone;
  const target = $('dailyNeeds');
  target.replaceChildren();
  const needs = selectedDailyNeeds(state.dailyScenes);
  if (needs.length) {
    renderTags(target, needs);
  } else {
    const message = document.createElement('p');
    message.textContent = state.dailyNone
      ? '已選擇以上情境皆不符合。'
      : '選擇符合你的日常情境，探索專屬於你的空間需求。';
    target.append(message);
  }
}

function initDailyScenarios() {
  $('dailyCustomNeeds').addEventListener('input', saveDraft);
  for (const scene of dailyScenarios) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'daily-card';
    button.dataset.scene = scene.id;
    button.setAttribute('aria-labelledby', `daily-title-${scene.id}`);
    button.setAttribute('aria-describedby', `daily-desc-${scene.id}`);
    button.innerHTML = `<span class="daily-card-top" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${scene.icon}"/></svg>
      <span class="daily-check"></span></span>
      <strong id="daily-title-${scene.id}">${scene.title}</strong>
      <small id="daily-desc-${scene.id}">${scene.description}</small>`;
    button.addEventListener('click', () => {
      state.dailyNone = false;
      state.dailyScenes = state.dailyScenes.includes(scene.id)
        ? state.dailyScenes.filter(id => id !== scene.id)
        : [...state.dailyScenes, scene.id];
      updateDailyScenarios();
      saveDraft();
    });
    $('dailyScenarioCards').append(button);
  }
  $('dailyNone').addEventListener('click', () => {
    state.dailyNone = !state.dailyNone;
    state.dailyScenes = [];
    updateDailyScenarios();
    saveDraft();
  });
  $('dailyClear').addEventListener('click', () => {
    state.dailyNone = false;
    state.dailyScenes = [];
    updateDailyScenarios();
    $('dailyScenarioCards').firstElementChild.focus();
    saveDraft();
  });
  updateDailyScenarios();
}

function renderFinalNeeds(answers, profile) {
  const target = $('finalNeedTags');
  const groups = [
    {title: '生活型態標籤', labels: profile.tags},
    {title: '日常情境需求標籤', labels: answers.dailyNeeds}
  ];
  target.replaceChildren();
  for (const {title, labels} of groups) {
    if (!labels.length) continue;
    const section = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = title;
    section.append(heading);
    renderTags(section, labels);
    target.append(section);
  }
  const customNeeds = answers.dailyCustomNeeds.trim();
  if (customNeeds) {
    const section = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = '你補充的空間需求';
    const text = document.createElement('p');
    text.className = 'daily-custom-summary';
    text.textContent = customNeeds;
    section.append(heading, text);
    target.append(section);
  }
}

const sceneLabels = {
  work: '居家辦公',
  cook: '料理動線優先',
  switch: '工作料理彈性切換',
  relax: '放鬆休憩'
};

const painLabels = {
  '油煙與通風': '重視排煙通風',
  '收納不足': '收納優先',
  '工作與料理互相干擾': '工作料理分區',
  '空間太小': '小空間利用',
  '噪音問題': '降低噪音干擾',
  '照明不足': '加強照明'
};

function profileLabels(answers, title) {
  const cookingLabel = {
    '簡單料理': '輕食快節奏',
    '經常開火': '高頻開火料理',
    '幾乎不開火': '少開火料理'
  };
  const labels = [
    title,
    ...answers.scenes.map(id => sceneLabels[id]),
    cookingLabel[answers.cooking],
    answers.style + '風格',
    ...answers.pains.map(pain => painLabels[pain])
  ];
  if (answers.days >= 4) labels.push('高頻居家辦公');
  if (answers.hours >= 3) labels.push('長時間使用廚房');
  if (answers.area === '20坪以下') labels.push('小空間利用');
  return [...new Set(labels.filter(Boolean))];
}

function lifestyle(d){const work=d.scenes.includes('work')||d.days>=4,heavy=d.cooking==='經常開火',cook=d.scenes.includes('cook')||heavy;let title=work&&cook?'工作料理平衡型':work?'專注工作型':cook?'熱愛料理型':'自在生活型';const tags=profileLabels(d,title);return {title,desc:`你的居家條件為 ${d.area}、${d.layout}廚房，每週在家工作 ${d.days} 天，每天約有 ${d.hours} 小時待在廚房。`,tags,insight:heavy||d.pains.includes('油煙與通風')?'高溫料理與長時間辦公建議分區處理，並先確認排煙、通風與水電配置，再考慮多功能中島。':d.scenes.includes('switch')?'你需要快速切換的工作與料理區域，但工作設備不能直接透過翻轉收進廚房操作檯；應保留乾燥、安全的獨立收納位置。':'建議優先考慮收納與使用動線，適度保留能因應未來生活變化的彈性檯面。'}}
function ranking(d) {
  const scores = {flex: 1, zone: 1, compact: 1};
  if (d.scenes.includes('switch')) scores.flex += 5;
  if (d.scenes.includes('work')) scores.flex += 2;
  if (d.scenes.includes('cook')) scores.zone += 2;
  if (d.cooking === '經常開火') scores.zone += 6;
  if (d.pains.includes('油煙與通風')) scores.zone += 5;
  if (d.pains.includes('噪音問題')) scores.zone += 3;
  if (d.pains.includes('收納不足')) scores.compact += 4;
  if (d.pains.includes('空間太小') || d.area === '20坪以下') scores.compact += 5;
  const scenePlans = {switch: 'flex', work: 'flex', cook: 'zone', relax: 'compact'};
  d.scenes.forEach((id, index) => {
    const plan = scenePlans[id];
    if (plan) scores[plan] += (d.scenes.length - index) * 2;
  });
  for (const plan of plans) {
    const matches = d.dailyNeeds.filter(need => planDailyNeeds[plan.id].includes(need));
    scores[plan.id] += Math.min(matches.length * 2, 8);
  }
  return [...plans].sort((a, b) => scores[b.id] - scores[a.id]);
}

function activePlanId(answers) {
  return state.plan ?? ranking(answers)[0].id;
}

function updateProfile(){const d=data(),l=lifestyle(d);$('profileTitle').textContent=l.title;$('profileText').textContent=l.desc;$('insightText').textContent=l.insight;$('profileTags').replaceChildren(...l.tags.map(t=>{let el=document.createElement('span');el.className='chip';el.textContent=t;return el}))}
const planComparison = {
  flex: ['需要在辦公與備餐間切換', '用一座升降中島兼顧兩種用途', '中島會占用中央空間，需要保留四周走道'],
  zone: ['常熱炒，或希望工作區遠離烹調干擾', '集中料理與排煙，讓辦公區遠離熱源', '兩個區域要各自留出可用空間'],
  compact: ['廚房較小，或希望增加收納', '沿牆收納，讓中央保有通行空間', '可移動檯面比固定中島小，使用時要先就位']
};

function planReason(id, d) {
  if (id === 'flex') {
    const priority = d.scenes.find(scene => scene === 'work' || scene === 'switch');
    if (priority) return `你選了「${scenarios.find(scene => scene.id === priority).title}」，中島可在工作與備餐之間切換。`;
  }
  if (id === 'zone') {
    if (d.cooking === '經常開火' || d.pains.includes('油煙與通風')) return '你常開火或重視通風，這個方案會把烹調集中在料理區。';
    if (d.pains.includes('噪音問題')) return '你希望改善噪音，分區能讓工作區遠離主要烹調位置。';
    if (d.scenes.includes('cook')) return '你選了「我想好好煮一餐」，這個方案為料理保留獨立作業區。';
  }
  if (id === 'compact') {
    if (d.area === '20坪以下' || d.pains.includes('空間太小')) return '你填寫的住家坪數較小，或希望改善空間不足。沿牆收納可釋出中央空間。';
    if (d.pains.includes('收納不足')) return '你希望解決收納不足，這個方案利用沿牆高櫃增加儲物空間。';
    if (d.scenes.includes('relax')) return '你希望下班後能在這裡放鬆，可移動檯面能在用完後挪開。';
  }
  return '';
}

function drawRecommendations() {
  const answers = data();
  const ranked = ranking(answers);
  const selectedPlan = state.plan ?? ranked[0].id;
  const choices = $('planChoices');
  const comparison = $('recommendations');

  choices.replaceChildren(...ranked.map(plan => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = plan.name;
    button.setAttribute('aria-controls', 'floorplan');
    button.setAttribute('aria-pressed', String(plan.id === selectedPlan));
    button.addEventListener('click', () => {
      state.plan = plan.id;
      saveDraft();
      for (const choice of choices.children) {
        choice.setAttribute('aria-pressed', String(choice === button));
      }
      comparison.querySelectorAll('.rec-card').forEach(card => {
        card.classList.toggle('active', card.dataset.plan === plan.id);
      });
      renderFloorplan('floorplan');
    });
    return button;
  }));

  comparison.replaceChildren(...ranked.map((plan, index) => {
    const card = document.createElement('article');
    const [audience, benefit, tradeoff] = planComparison[plan.id];
    const reason = planReason(plan.id, answers);
    const dailyMatches = answers.dailyNeeds.filter(need => planDailyNeeds[plan.id].includes(need));
    card.className = 'rec-card' + (plan.id === selectedPlan ? ' active' : '');
    card.dataset.plan = plan.id;
    card.innerHTML = `<div class="rec-body">
      ${index === 0 ? '<span class="rec-badge">優先推薦</span>' : ''}
      <h5>${plan.name}</h5>
      <dl><dt>適合誰</dt><dd>${audience}</dd><dt>改善什麼</dt><dd>${benefit}</dd><dt>需要取捨什麼</dt><dd>${tradeoff}</dd></dl>
      ${reason ? `<p class="plan-reason">${reason}</p>` : ''}
      ${dailyMatches.length ? `<p class="plan-reason">排序參考的情境需求　${dailyMatches.join('、')}</p>` : ''}
    </div>`;
    return card;
  }));
  renderFloorplan('floorplan');
}

function showFinal(){const d=data(),p=plans.find(x=>x.id===activePlanId(d)),l=lifestyle(d);$('finalPlan').innerHTML=`<div class="summary-card"><div class="summary-art">${p.art}</div><div><div class="profile-kicker">YOUR PERSONAL PLAN</div><h3>${p.name}</h3><p>${p.description}</p></div></div><ul class="summary-list"><li><b>生活型態</b>${l.title}</li><li><b>空間條件</b>${d.area} / ${d.layout}廚房</li><li><b>偏好風格</b>${d.style}</li><li><b>生活情境</b>${d.scenes.map(id=>scenarios.find(s=>s.id===id).title).join('、')||'未選擇預設情境'}</li><li><b>優先改善</b>${d.pains.join('、')||'尚未指定'}</li><li><b>配置重點</b>${p.points.join('；')}</li></ul>`;renderFinalNeeds(d,l);renderFloorplan('finalFloorplan');$('afterDescription').textContent=p.description;renderBefore()}
function go(step, scroll = true){if(step===2&&!state.selected.length&&!$('dailyCustomNeeds').value.trim()){alert('請選擇至少一個生活情境，或填寫你的空間需求。');return}state.step=step;for(let i=1;i<=6;i++){$('step'+i).classList.toggle('hidden',i!==step);const s=document.querySelector(`.step[data-step="${i}"]`);s.classList.toggle('active',i===step);s.classList.toggle('complete',i<step)}$('stepCurrent').textContent=String(step).padStart(2,'0');$('prevBtn').classList.toggle('hidden',step===1);$('nextBtn').classList.toggle('hidden',step===6);if(step>=3)updateProfile();if(step===4)updateDailyScenarios();if(step===5)drawRecommendations();if(step===6)showFinal();saveDraft();if(scroll)document.querySelector('.experience').scrollIntoView({behavior:'smooth'})}
$('prevBtn').addEventListener('click',()=>go(state.step-1));$('nextBtn').addEventListener('click',()=>go(state.step+1));$('workDays').addEventListener('input',e=>$('workDaysValue').textContent=e.target.value+' 天');$('kitchenHours').addEventListener('input',e=>$('kitchenHoursValue').textContent=e.target.value+' 小時');$('floorPlan').addEventListener('change',e=>$('fileName').textContent=e.target.files[0]?'已選擇：'+e.target.files[0].name+'（僅供展示，未上傳伺服器）':'支援 JPG、PNG、PDF');
for (const id of Object.values(questionnaireFields)) $(id).addEventListener('input', saveDraft);

function refreshSaved(){const list=getSaved();$('savedCount').textContent=list.length;const box=$('savedList');box.innerHTML='';if(!list.length){box.textContent='目前還沒有儲存的方案。';return}list.forEach(item=>{const div=document.createElement('div');div.className='saved-item';const content=document.createElement('div'),title=document.createElement('strong'),small=document.createElement('small');title.textContent=item.name;small.textContent=item.date+' · '+item.area+' · '+item.layout;content.append(title,small);const remove=document.createElement('button');remove.textContent='刪除';remove.addEventListener('click',()=>{setSaved(getSaved().filter(x=>x.id!==item.id));refreshSaved()});const actions = document.createElement('div');
    actions.className = 'saved-actions';
    const open = document.createElement('button');
    open.textContent = '開啟方案';
    open.addEventListener('click', () => {
      restoreAnswers(item);
      $('saveNotice').textContent = '';
      $('savedDialog').close();
      $('resetBefore').click();
      go(6);
    });
    actions.append(open, remove);
    div.append(content, actions);box.appendChild(div)})}
$('savePlan').addEventListener('click',()=>{const d=data(),p=plans.find(x=>x.id===activePlanId(d)),items=getSaved();items.unshift({id:Date.now(),date:new Date().toLocaleString('zh-TW'),name:p.name,plan:p.id,...d});if(setSaved(items)){$('saveNotice').textContent='✓ 已儲存於這台裝置的瀏覽器中。';refreshSaved()}else $('saveNotice').textContent='無法儲存，請確認瀏覽器是否允許本機儲存。'});$('exportPlan').addEventListener('click',()=>window.print());$('myPlansBtn').addEventListener('click',()=>{refreshSaved();$('savedDialog').showModal()});$('closeSaved').addEventListener('click',()=>$('savedDialog').close());$('bookStore').addEventListener('click',()=>$('bookingDialog').showModal());$('closeBooking').addEventListener('click',()=>$('bookingDialog').close());$('bookingDate').min=new Date().toLocaleDateString('en-CA');$('bookingForm').addEventListener('submit',e=>{e.preventDefault();$('bookingNotice').textContent='✓ 示範表單驗證完成。尚未連線門市預約系統，也未送出資料。'});

// Responsive vector plan visualizes proposed functional zoning, NOT measured architecture.
let planScale=1;
const palette={cooking:'#9e7952',work:'#6e8185',social:'#8b785d',storage:'#5d6864',walk:'#2b3335'};
function roomRect(x,y,w,h,fill,stroke='#b9ad91',r=8){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`}
function label(x,y,text,size=13,color='#eae5da'){return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}" font-family="Arial, Noto Sans TC, sans-serif" letter-spacing="1">${text}</text>`}
function buildFloorSvg(id){
 const base=`<rect width="840" height="590" fill="#101718"/><defs><pattern id="grid-${id}" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="#2b3638" stroke-width=".75"/></pattern><marker id="arrow-${id}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="none" stroke="#bda67e" stroke-width="1.5"/></marker></defs><rect width="840" height="590" fill="url(#grid-${id})"/><path d="M90 92 H750 V494 H90 Z" fill="#1a2324" stroke="#d2c09f" stroke-width="8"/><path d="M90 364 V422" stroke="#101718" stroke-width="10"/><path d="M90 364 A58 58 0 0 1 148 422" stroke="#d2c09f" stroke-width="1.5" fill="none" stroke-dasharray="5 5"/>${label(130,64,'CONCEPT PLAN  |  NOT TO SCALE',13,'#bda67e')}${label(420,535,'入口 / ENTRY  →',13,'#a9b5b0')}`;
 const cabinet=roomRect(120,116,600,65,'#514336')+roomRect(125,122,145,53,'#7a6653')+roomRect(286,124,110,49,'#77624f')+roomRect(411,124,140,49,'#77624f')+roomRect(567,124,143,49,'#77624f')+label(196,153,'洗滌槽')+label(341,153,'備餐區')+label(481,153,'爐具')+label(634,153,'收納櫃');
 let furniture='';let points=[];let heading='';let desc='';
 if(id==='flex'){
  heading='彈性升降工作中島';desc='中央工作中島與料理檯面保持分離，餐桌、收納與通行路徑各有定位。';
  furniture=roomRect(284,261,275,100,'#536669')+label(422,308,'升降工作中島',18)+label(422,333,'WORK / PREP',11,'#e2d1ab')+roomRect(595,256,118,162,'#554b3e')+label(655,323,'休憩 /',15)+label(655,347,'用餐區',15)+roomRect(125,251,105,142,'#3f504b')+label(177,318,'儲物櫃',15)+`<path d="M250 444 H566 V392" stroke="#bda67e" stroke-width="3" fill="none" stroke-dasharray="8 8" marker-end="url(#arrow-${id})"/>`;
  points=[['料理 / 清潔',palette.cooking],['工作中島',palette.work],['休憩用餐',palette.social],['垂直收納',palette.storage]];
 } else if(id==='zone'){
  heading='雙區分流料理空間';desc='集中熱炒、清潔與儲物機能，辦公和家庭交流區則安排於遠離主要熱源的位置。';
  furniture=roomRect(122,229,224,202,'#554435')+label(233,314,'料理作業區',17)+label(233,338,'HOT KITCHEN',11,'#e2d1ab')+roomRect(425,241,278,140,'#54676c')+label(565,308,'辦公 / 交流區',17)+roomRect(420,401,280,55,'#475a52')+label(560,436,'彈性收納與座位',14)+`<path d="M366 453 V219" stroke="#bda67e" stroke-width="3" fill="none" stroke-dasharray="9 7" marker-end="url(#arrow-${id})"/>`;
  points=[['烹調作業',palette.cooking],['辦公交流',palette.work],['收納座位',palette.storage],['分流動線',palette.social]];
 }else{
  heading='輕量模組收納廚房';desc='將儲物沿牆面整合，釋出中央流動空間，輔助桌面可依使用情境安排。';
  furniture=roomRect(121,222,115,222,'#465850')+label(177,314,'高櫃',17)+label(177,340,'收納',15)+roomRect(280,286,220,90,'#53666a')+label(391,326,'可移動工作檯',16)+label(391,351,'FLEX SPACE',11,'#e2d1ab')+roomRect(583,232,114,197,'#554738')+label(639,325,'收納',17)+label(639,349,'餐邊櫃',15)+`<path d="M250 445 C350 436 555 440 556 255" stroke="#bda67e" stroke-width="3" fill="none" stroke-dasharray="8 8" marker-end="url(#arrow-${id})"/>`;
  points=[['沿牆收納',palette.storage],['可移動桌面',palette.work],['備餐檯面',palette.cooking],['通行區域',palette.social]];
 }
 return {svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 590" role="img" aria-label="${heading}的完整空間分區概念平面圖">${base}${cabinet}${furniture}<path d="M705 470 h40 M745 470 l-10 -6 v12 Z" fill="#d6c29e" stroke="#d6c29e"/>${label(666,473,'N',14,'#d6c29e')}</svg>`,heading,desc,points};
}
function renderFloorplan(targetId){const el=$(targetId);if(!el)return;const info=buildFloorSvg(activePlanId(data()));el.innerHTML=info.svg;el.style.setProperty('--plan-zoom',targetId==='floorplan'?planScale:1);if(targetId==='floorplan'){$('layoutTitle').textContent=info.heading;$('layoutDescription').textContent=info.desc;$('layoutLegend').replaceChildren(...info.points.map(([name,color])=>{let item=document.createElement('div');let swatch=document.createElement('i');swatch.style.background=color;item.append(swatch,document.createTextNode(name));return item}))}}
['zoomIn','zoomOut','zoomReset'].forEach(id=>$(id).addEventListener('click',()=>{planScale=id==='zoomReset'?1:Math.max(0.8,Math.min(1.8,planScale+(id==='zoomIn'?.15:-.15)));renderFloorplan('floorplan')}));

// A neutral, illustrative 'before' plan; real previous designs were not supplied.
function oldConceptSvg(){return `<svg viewBox="0 0 840 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="假設性改造前配置示意圖"><rect width="840" height="590" fill="#11191b"/><rect x="92" y="83" width="656" height="428" rx="4" fill="#253032" stroke="#a59a86" stroke-width="11"/><rect x="125" y="112" width="590" height="100" rx="4" fill="#655649"/><rect x="135" y="123" width="260" height="78" fill="#786354"/><rect x="422" y="123" width="280" height="78" fill="#7a6656"/><rect x="140" y="265" width="230" height="195" fill="#465453"/><rect x="465" y="266" width="240" height="195" fill="#5b5042"/><path d="M420 236V480" stroke="#a99f8e" stroke-width="18" stroke-dasharray="60 32"/><g fill="#f0e4cf" font-size="26" font-family="sans-serif" text-anchor="middle"><text x="420" y="166">固定式廚具區</text><text x="255" y="365">單一料理區</text><text x="583" y="365">固定餐桌區</text><text x="419" y="543" font-size="19">舊配置概念示意・非實際設計圖</text></g></svg>`}
let beforeObjectUrl=null;
function renderBefore(){const target=$('beforeVisual');if(!target)return;if(!beforeObjectUrl)target.innerHTML=oldConceptSvg()}
$('beforeUpload').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)){alert('請上傳 JPG、PNG 或 WebP 圖片');return}if(beforeObjectUrl)URL.revokeObjectURL(beforeObjectUrl);beforeObjectUrl=URL.createObjectURL(file);const img=document.createElement('img');img.src=beforeObjectUrl;img.alt='使用者上傳的原始設計';$('beforeVisual').replaceChildren(img);$('beforeNote').textContent='目前顯示你上傳的原始設計圖片：'+file.name});
$('resetBefore').addEventListener('click',()=>{if(beforeObjectUrl)URL.revokeObjectURL(beforeObjectUrl);beforeObjectUrl=null;$('beforeUpload').value='';$('beforeNote').textContent='目前顯示假設性舊配置示意，並非你的實際舊設計。';renderBefore()});


let draft;
try {
  draft = JSON.parse(sessionStorage.getItem(draftKey) || 'null');
} catch {
  // Ignore unavailable storage or invalid draft data.
}
initDailyScenarios();
if (draft) restoreAnswers(draft);
else {
  drawScenarios();
  drawPains();
}
refreshSaved();
const hashStep = location.hash === '#step5' ? 5 : location.hash === '#step4' ? 4 : null;
const draftStep = draft?.stepVersion === 2 || !(draft?.step >= 4) ? draft?.step : draft.step + 1;
if (hashStep) {
  history.replaceState(null, '', '#experience');
  go(hashStep);
} else if (Number.isInteger(draftStep) && draftStep > 1 && draftStep <= 6) {
  go(draftStep, false);
}
window.addEventListener('hashchange', () => {
  if (location.hash === '#step5') go(5);
  if (location.hash === '#step4') go(4);
});
