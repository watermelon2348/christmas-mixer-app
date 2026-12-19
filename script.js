
const $ = id => document.getElementById(id);

const SECTIONS = [
  ["home","🏠","Home","Your Christmas workshop","Room Decor"],
  ["mixer","💌","Mix Maker","Personalised gift recommendations","Handmade"],
  ["basket","🧺","Basket Studio","Design your perfect gift basket","Accessories"],
  ["library","🎁","Gift Library","Explore hundreds of gift ideas","Books"],
  ["wrapping","🎀","Wrapping Studio","Paper, ribbons and gift tags","Accessories"],
  ["vibes","✨","Vibe Finder","Discover their gift aesthetic","Art & Craft"],
  ["vault","📮","Santa's Vault","Your saved creations","Handmade"],
  ["homemade","✂️","Homemade Corner","Little gifts made with love","Art & Craft"],
  ["planner","📋","Christmas Planner","Budgets and festive checklists","Stationery"]
];

const VIBES = [
  {name:"Bookish Wonderland",words:"books reading fantasy mystery novel thriller",wrap:"Cream paper, burgundy ribbon, bookmark tag"},
  {name:"Creative Christmas",words:"art craft drawing painting scrapbook creative",wrap:"Kraft paper, painted stars, washi tape"},
  {name:"Preppy Wonderland",words:"pink bows preppy pastel cute fashion",wrap:"Pink gingham and a satin bow"},
  {name:"Vanilla Christmas",words:"vanilla cream beige minimal decor aesthetic",wrap:"Cream tissue and sage ribbon"},
  {name:"Cozy Christmas",words:"cozy winter soft plush comfort",wrap:"Red gingham and soft green ribbon"},
  {name:"Musical Magic",words:"music singing swiftie songs vocals sabrina olivia",wrap:"Silver stars and a playlist tag"},
  {name:"Puzzle Paradise",words:"puzzles chess mystery logic maths gaming",wrap:"Mystery clues and numbered gift tags"},
  {name:"Tech Explorer",words:"technology robotics coding gadgets computer",wrap:"Geometric paper and pixel-art tags"},
  {name:"Sporty Sparkle",words:"sports gymnastics dance football tennis",wrap:"Team colours and sporty tags"},
  {name:"Curiosity Club",words:"science astronomy biology physics stem",wrap:"Constellation paper and golden stars"},
  {name:"Sweet Christmas",words:"snacks chocolate cookies baking sweets",wrap:"Gingham paper and bakery-style labels"},
  {name:"Study Chic",words:"stationery school journaling writing organisation",wrap:"Grid paper and pastel ribbon"},
  {name:"Handmade with Love",words:"handmade friendship sentimental personal",wrap:"Hand-decorated paper and a handwritten card"},
  {name:"Memory Maker",words:"experiences adventure activities memories",wrap:"An envelope with a personalised voucher"}
];

const DEFAULT_STATE = {
  started:false,
  profile:{
    recipient:"",
    interests:"",
    dislikes:"",
    personality:"",
    ageGroup:"teen",
    budget:1000
  },
  mix:[],
  basket:[],
  basketType:"wicker",
  ribbon:"#a54449",
  basketBudget:1000,
  wrapping:{
    paperStyle:"gingham",
    wrapRibbon:"#49653c",
    tagMessage:"Made especially for you ♡",
    decoration:"Holly"
  },
  tasks:[
    {text:"Choose my recipient's gift vibe",done:false},
    {text:"Finalise gift ideas",done:false},
    {text:"Check my budget",done:false},
    {text:"Buy or make the gifts",done:false},
    {text:"Write a Christmas card",done:false},
    {text:"Wrap everything",done:false},
    {text:"Ready to give!",done:false}
  ],
  vault:[]
};

function loadState() {
  const defaults = JSON.parse(JSON.stringify(DEFAULT_STATE));

  try {
    const saved = JSON.parse(localStorage.getItem("christmasMixerV2"));
    if (!saved) return defaults;

    return {
      ...defaults,
      ...saved,
      profile:{...defaults.profile,...saved.profile},
      wrapping:{...defaults.wrapping,...saved.wrapping}
    };
  } catch {
    return defaults;
  }
}

let state = loadState();
let currentPage = "welcome";
let currentResult = null;
let toastTimer;

function persist() {
  try {
    localStorage.setItem("christmasMixerV2", JSON.stringify(state));
  } catch {
    notify("Storage unavailable. Export a backup before leaving.");
  }
}

function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() =>
    $("toast").classList.remove("visible"), 2600);
}

function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function number(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0,n) : 0;
}

function uid() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2,9);
}

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function total(items) {
  return items.reduce((sum,g) =>
    sum + number(g.price)*number(g.qty || 1),0);
}

function go(page) {
  if (!$(page)) return;

  currentPage = page;

  document.querySelectorAll(".page").forEach(p =>
    p.classList.toggle("hidden",p.id !== page));

  document.querySelectorAll("[data-page]").forEach(button =>
    button.classList.toggle("active",button.dataset.page === page));

  if (page === "mixer") renderMixItems();
  if (page === "basket") renderBasket();
  if (page === "library") renderLibrary();
  if (page === "wrapping") renderWrapping();
  if (page === "vault") renderVault();
  if (page === "planner") renderPlanner();

  window.scrollTo(0,0);
}

function startApp() {
  state.started = true;
  persist();
  go("home");
}

function buildNavigation() {
  $("navigation").innerHTML = SECTIONS.map(([id,icon,name]) =>
    `<button data-page="${id}" onclick="go('${id}')">
      ${icon} ${name}
    </button>`).join("");

  $("homeTiles").innerHTML = SECTIONS.slice(1).map(
    ([id,icon,name,description,category]) =>
      `<button class="tile" onclick="go('${id}')">
        ${giftArt(category)}
        <h3>${esc(name)}</h3>
        <span>${esc(description)}</span>
      </button>`
  ).join("");

  $("mobileNav").innerHTML = [
    ["home","🏠","Home"],
    ["mixer","💌","Mix"],
    ["basket","🧺","Basket"],
    ["library","🎁","Library"],
    ["vault","♡","Vault"]
  ].map(([id,icon,name]) =>
    `<button data-page="${id}" onclick="go('${id}')">
      <span>${icon}</span>${name}
    </button>`).join("");
}

function bindFields() {
  Object.keys(state.profile).forEach(key => {
    if (!$(key)) return;

    $(key).value = state.profile[key];

    $(key).addEventListener("input",()=>{
      state.profile[key] = key==="budget"
        ? number($(key).value) : $(key).value;
      persist();
      renderMixItems();
    });
  });

  ["basketType","ribbon","basketBudget"].forEach(key=>{
    $(key).value = state[key];

    $(key).addEventListener("input",()=>{
      state[key] = key==="basketBudget"
        ? number($(key).value) : $(key).value;
      persist();
      renderBasket();
    });
  });

  Object.keys(state.wrapping).forEach(key=>{
    $(key).value = state.wrapping[key];

    $(key).addEventListener("input",()=>{
      state.wrapping[key] = $(key).value;
      persist();
      renderWrapping();
    });
  });

  ["search","categoryFilter","maxPrice"].forEach(key =>
    $(key).addEventListener("input",renderLibrary));
}

function syncFields() {
  Object.keys(state.profile).forEach(key=>{
    if ($(key)) $(key).value = state.profile[key];
  });

  ["basketType","ribbon","basketBudget"].forEach(key=>
    $(key).value = state[key]);

  Object.keys(state.wrapping).forEach(key=>
    $(key).value = state.wrapping[key]);
}

function words(text) {
  return String(text).toLowerCase()
    .replace(/[^a-z0-9 ]/g," ")
    .split(/\s+/)
    .filter(w=>w.length>2)
    .map(w=>w.length>4?w.replace(/s$/,""):w);
}

function overlap(a,b) {
  const x = new Set(words(a));
  const y = new Set(words(b));
  return [...x].filter(w=>y.has(w)).length;
}

function detectGift(name) {
  const lower = name.toLowerCase();

  const exact = GIFT_DATABASE.find(g=>
    g.name.toLowerCase()===lower);

  if (exact) return exact;

  const partial = GIFT_DATABASE.filter(g=>
    g.name.length>5 && lower.includes(g.name.toLowerCase())
  ).sort((a,b)=>b.name.length-a.name.length)[0];

  if (partial) return partial;

  const ranked = GIFT_GROUPS.map(group=>({
    ...group,
    score:overlap(name,group.tags+" "+group.category)
  })).sort((a,b)=>b.score-a.score);

  return ranked[0].score>0 ? ranked[0] : null;
}

function addCustomGift(target) {
  const nameField = target==="mix"?"giftName":"basketGiftName";
  const priceField = target==="mix"?"giftPrice":"basketGiftPrice";
  const name = $(nameField).value.trim();
  const rawPrice = $(priceField).value;

  if (!name || rawPrice==="" || Number(rawPrice)<0) {
    notify("Enter a gift name and a valid price.");
    return;
  }

  const detected = detectGift(name);
  const selected = target==="mix" ? $("giftCategory").value : "";

  const category = selected ||
    detected?.category || "Other";

  const group = GIFT_GROUPS.find(g=>g.category===category);

  state[target].push({
    uid:uid(),
    name,
    price:number(rawPrice),
    qty:1,
    category,
    tags:group?.tags || "",
    vibe:group?.vibe || "",
    emoji:group?.emoji || "🎁"
  });

  $(nameField).value="";
  $(priceField).value="";

  persist();
  renderMixItems();
  renderBasket();
  notify("Gift added! ♡");
}

function addLibraryGift(id,target) {
  const gift = GIFT_DATABASE.find(g=>g.id===id);
  if (!gift) return;

  const existing = state[target].find(g=>g.id===id);

  if (existing) {
    existing.qty += 1;
  } else {
    state[target].push({...gift,uid:uid(),qty:1});
  }

  persist();
  renderMixItems();
  renderBasket();
  notify(`${gift.name} added!`);
}

function updateGift(target,id,key,value) {
  const gift = state[target].find(g=>g.uid===id);
  if (!gift) return;

  if (key==="price") gift.price=number(value);
  if (key==="qty") gift.qty=Math.max(1,Math.floor(number(value)));
  if (key==="category") {
    gift.category=value;
    const group=GIFT_GROUPS.find(g=>g.category===value);
    gift.tags=group?.tags || "";
    gift.vibe=group?.vibe || "";
  }

  persist();
  renderMixItems();
  renderBasket();
}

function removeGift(target,id) {
  state[target]=state[target].filter(g=>g.uid!==id);
  persist();
  renderMixItems();
  renderBasket();
}

function moveGift(target,id,direction) {
  const list=state[target];
  const index=list.findIndex(g=>g.uid===id);
  const next=index+direction;

  if (index<0 || next<0 || next>=list.length) return;

  [list[index],list[next]]=[list[next],list[index]];
  persist();
  renderBasket();
}

function giftRows(items,target) {
  if (!items.length) return "<p>No gifts yet. Add something lovely!</p>";

  return items.map(g=>`
    <div class="gift-row">
      <strong>${esc(g.name)}</strong>
      <span class="tag">${esc(g.category)}</span>
      <label>Category</label>
      <select onchange="updateGift('${target}','${g.uid}','category',this.value)">
        ${[...CATEGORIES,"Other"].map(c=>
          `<option ${g.category===c?"selected":""}>${esc(c)}</option>`
        ).join("")}
      </select>
      <div class="inline">
        <div>
          <label>Price ₹</label>
          <input type="number" min="0" value="${number(g.price)}"
            onchange="updateGift('${target}','${g.uid}','price',this.value)">
        </div>
        <div>
          <label>Quantity</label>
          <input type="number" min="1" value="${number(g.qty)}"
            onchange="updateGift('${target}','${g.uid}','qty',this.value)">
        </div>
      </div>
      <div class="actions">
        ${target==="basket"?`
          <button class="secondary" onclick="moveGift('basket','${g.uid}',-1)">← Move</button>
          <button class="secondary" onclick="moveGift('basket','${g.uid}',1)">Move →</button>`:""}
        <button class="danger" onclick="removeGift('${target}','${g.uid}')">
          Remove
        </button>
      </div>
    </div>`).join("");
}

function budgetView(spent,budget) {
  const over=spent>budget;
  const percent=Math.min(100,spent/Math.max(1,budget)*100);

  return `<p><strong>${money(spent)}</strong> of ${money(budget)}</p>
    <div class="progress ${over?"over":""}">
      <div style="width:${percent}%"></div>
    </div>
    <p>${money(Math.abs(budget-spent))}
      ${over?"over budget":"remaining"}</p>`;
}

function renderMixItems() {
  $("mixItems").innerHTML=giftRows(state.mix,"mix");
  $("mixBudget").innerHTML=budgetView(total(state.mix),state.profile.budget);
}

function renderBasket() {
  $("basketItems").innerHTML=giftRows(state.basket,"basket");
  $("basketPreview").innerHTML=basketArt(
    state.basket,state.basketType,state.ribbon);
  $("basketBudgetView").innerHTML=budgetView(
    total(state.basket),state.basketBudget);
}

function emptyBasket() {
  if (!confirm("Empty your current basket?")) return;
  state.basket=[];
  persist();
  renderBasket();
}

function openLibrary(target) {
  $("libraryTarget").value=target;
  go("library");
}

function renderLibrary() {
  const query=$("search").value.toLowerCase().trim();
  const category=$("categoryFilter").value;
  const limit=$("maxPrice").value;

  const filtered=GIFT_DATABASE.filter(g=>
    (!category || g.category===category) &&
    (!query || `${g.name} ${g.tags} ${g.vibe}`
      .toLowerCase().includes(query)) &&
    (limit==="" || g.price<=number(limit))
  );

  $("libraryCount").textContent=
    `${filtered.length} of ${GIFT_DATABASE.length} gift ideas · estimated prices`;

  $("libraryGrid").innerHTML=filtered.map(g=>`
    <article class="gift-card">
      ${giftArt(g.category)}
      <span class="tag">${esc(g.category)}</span>
      <h3>${esc(g.name)}</h3>
      <p>${esc(g.vibe)}</p>
      <strong>${money(g.price)}</strong>
      <button onclick="addLibraryGift('${g.id}',$('libraryTarget').value)">
        + Add gift
      </button>
    </article>`).join("") || "<p>No matching gifts. Try another search.</p>";
}

function rankVibes(text) {
  const ranked=VIBES.map(v=>({
    ...v,score:overlap(text,v.words)
  })).filter(v=>v.score>0).sort((a,b)=>b.score-a.score);

  return ranked.length ? ranked.slice(0,3) :
    [{...VIBES[12],score:1}];
}

function vibeHTML(text) {
  const ranked=rankVibes(text);
  const sum=ranked.reduce((s,v)=>s+v.score,0);

  return ranked.map(v=>`
    <div class="recommendation">
      <h3>${esc(v.name)}</h3>
      <p>${Math.round(v.score/sum*100)}% of matched vibe signals</p>
      <div class="progress">
        <div style="width:${v.score/sum*100}%"></div>
      </div>
      <p>Wrapping idea: ${esc(v.wrap)}</p>
    </div>`).join("");
}

function analyseVibes() {
  $("vibeResults").innerHTML=vibeHTML($("vibeInput").value);
}

function dislikeMatch(gift,profile) {
  const dislikes=profile.dislikes.toLowerCase()
    .split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);

  const name=gift.name.toLowerCase();
  const category=gift.category.toLowerCase();

  return dislikes.find(d=>
    name.includes(d) || category===d);
}

function evaluateGift(gift,profile) {
  const dislike=dislikeMatch(gift,profile);
  const name=gift.name.toLowerCase();

  if (dislike) return {
    status:"Remove",
    reason:`Matches something you listed to avoid: ${dislike}.`,
    score:-10
  };

  if (/energy drink|alcohol|vape|nicotine/.test(name) &&
      profile.ageGroup!=="adult") return {
    status:"Remove",
    reason:"Not an appropriate gift for a younger recipient.",
    score:-10
  };

  const score=overlap(
    profile.interests+" "+profile.personality,
    gift.name+" "+gift.tags+" "+gift.category
  );

  if (score>0) return {
    status:"Keep",
    reason:`Connects with their stated interests through ${gift.category.toLowerCase()}.`,
    score
  };

  if (gift.category==="Handmade") return {
    status:"Keep",
    reason:"Adds a personal touch to the collection.",
    score:1
  };

  return {
    status:"Consider",
    reason:"No strong interest match found. Keep it if you know they would enjoy it.",
    score:0
  };
}

function generateRecommendations(profile,gifts) {
  const evaluated=gifts.map(gift=>({
    ...gift,...evaluateGift(gift,profile)
  }));

  let retained=evaluated.filter(g=>g.status!=="Remove");
  let remaining=profile.budget-total(retained);

  if (remaining<0) {
    const candidates=[...retained].sort((a,b)=>
      a.score-b.score || b.price*b.qty-a.price*a.qty);

    for (const gift of candidates) {
      if (remaining>=0) break;

      gift.status="Swap";
      gift.reason="Consider a cheaper alternative to stay within your budget.";
      remaining+=gift.price*gift.qty;
    }
  }

  retained=evaluated.filter(g=>
    g.status==="Keep" || g.status==="Consider");

  const existingNames=new Set(gifts.map(g=>g.name.toLowerCase()));

  const candidates=GIFT_DATABASE
    .filter(g=>!existingNames.has(g.name.toLowerCase()))
    .filter(g=>!dislikeMatch(g,profile))
    .map(g=>({...g,score:overlap(
      profile.interests+" "+profile.personality,
      g.name+" "+g.tags
    )}))
    .filter(g=>g.score>0 || g.category==="Handmade")
    .sort((a,b)=>b.score-a.score || a.price-b.price);

  const additions=[];
  let available=Math.max(0,profile.budget-total(retained));

  for (const gift of candidates) {
    if (additions.length>=4) break;
    if (gift.price>available) continue;
    if (additions.some(g=>g.category===gift.category)) continue;

    additions.push(gift);
    available-=gift.price;
  }

  return {
    profile:copy(profile),
    evaluated,
    additions,
    retained,
    vibes:rankVibes(profile.interests+" "+profile.personality),
    originalTotal:total(gifts),
    proposedTotal:total(retained),
    created:new Date().toISOString()
  };
}

function makeMix() {
  if (!state.profile.recipient.trim() ||
      !state.profile.interests.trim()) {
    notify("Add a recipient and their interests first.");
    go("mixer");
    return;
  }

  currentResult=generateRecommendations(state.profile,state.mix);
  renderResults();
  go("results");
}

function renderResults() {
  if (!currentResult) return;

  const result=currentResult;

  $("mixResults").innerHTML=`
    <div class="paper">
      <p class="eyebrow">ESPECIALLY FOR ${esc(result.profile.recipient)}</p>
      <h2>Your blended Christmas aesthetic</h2>
      ${vibeHTML(result.profile.interests+" "+result.profile.personality)}
    </div>

    <div class="paper">
      <h2>Gift-by-gift recommendations</h2>
      ${result.evaluated.map(g=>`
        <div class="recommendation ${
          g.status==="Remove"?"remove":
          g.status==="Swap"||g.status==="Consider"?"swap":""
        }">
          <span class="tag">${esc(g.status)}</span>
          <h3>${esc(g.name)}</h3>
          <p>${esc(g.reason)}</p>
          <strong>${money(g.price*g.qty)}</strong>
        </div>`).join("") || "<p>Add gifts to receive individual recommendations.</p>"}
    </div>

    <div class="paper">
      <h2>Little extras to consider</h2>
      <div class="gift-grid">
        ${result.additions.map(g=>`
          <div class="gift-card">
            ${giftArt(g.category)}
            <h3>${esc(g.name)}</h3>
            <p>${money(g.price)} estimated</p>
            <button onclick="acceptSuggestion('${g.id}')">
              + Include in mix
            </button>
          </div>`).join("") || "<p>No matching additions within your remaining budget.</p>"}
      </div>
    </div>

    <div class="paper">
      <h2>Your budget</h2>
      <p>Original collection: ${money(result.originalTotal)}</p>
      ${budgetView(result.proposedTotal,result.profile.budget)}
      <p>Suggested extras are not included until you add them.</p>
      <p>Food ingredients and product suitability must be checked separately.</p>
    </div>`;
}

function acceptSuggestion(id) {
  addLibraryGift(id,"mix");
  makeMix();
}

function sendToBasket() {
  if (!currentResult) return;

  if (state.basket.length &&
      !confirm("Replace your current basket with this gift mix?")) return;

  state.basket=currentResult.retained.map(g=>({
    ...g,uid:uid()
  }));

  state.basketBudget=currentResult.profile.budget;
  $("basketBudget").value=state.basketBudget;
  persist();
  go("basket");
  notify("Your mix is in the Basket Studio!");
}

function renderWrapping() {
  const w=state.wrapping;
  $("wrappingPreview").innerHTML=wrappingArt(
    w.paperStyle,w.wrapRibbon,w.tagMessage,w.decoration
  );
}

function addToVault(type,name,data) {
  state.vault.unshift({
    id:uid(),type,name,data:copy(data),
    date:new Date().toLocaleDateString()
  });
  persist();
  notify("Saved to Santa's Vault ♡");
}

function saveMix() {
  if (!currentResult) return;

  addToVault("mix",
    currentResult.profile.recipient+"'s Christmas Mix",
    {profile:state.profile,mix:state.mix});
}

function saveBasket() {
  addToVault("basket",
    (state.profile.recipient || "My")+" Christmas Basket",
    {
      basket:state.basket,
      basketType:state.basketType,
      ribbon:state.ribbon,
      basketBudget:state.basketBudget
    });
}

function saveWrapping() {
  addToVault("wrapping","Christmas Wrapping Design",state.wrapping);
}

function renderVault() {
  $("vaultItems").innerHTML=state.vault.map(item=>`
    <div class="paper">
      <span class="tag">${esc(item.type)}</span>
      <h2>${esc(item.name)}</h2>
      <p>Saved ${esc(item.date)}</p>
      <div class="actions">
        <button onclick="openSaved('${item.id}')">Open</button>
        <button class="secondary" onclick="shareSaved('${item.id}')">Share</button>
        <button class="danger" onclick="deleteSaved('${item.id}')">Delete</button>
      </div>
    </div>`).join("") || "<div class='paper'>Your vault is waiting for its first creation!</div>";
}

function openSaved(id) {
  const item=state.vault.find(x=>x.id===id);
  if (!item) return;

  if (!confirm("Open this saved creation? Your current draft in this section will be replaced.")) return;

  if (item.type==="mix") {
    state.profile=copy(item.data.profile);
    state.mix=copy(item.data.mix);
    syncFields();
    persist();
    makeMix();
  } else if (item.type==="basket") {
    Object.assign(state,copy(item.data));
    syncFields();
    persist();
    go("basket");
  } else {
    state.wrapping=copy(item.data);
    syncFields();
    persist();
    go("wrapping");
  }
}

function deleteSaved(id) {
  if (!confirm("Delete this saved creation?")) return;
  state.vault=state.vault.filter(item=>item.id!==id);
  persist();
  renderVault();
}

async function shareSaved(id) {
  const item=state.vault.find(x=>x.id===id);
  if (!item) return;

  const gifts=item.data.mix || item.data.basket || [];

  const text=`Christmas Mixer 🎄\n${item.name}\n`+
    (gifts.length ? gifts.map(g=>
      `${g.name} × ${g.qty} — ${money(g.price*g.qty)}`
    ).join("\n") : item.data.tagMessage || "")+
    (gifts.length?`\nTotal: ${money(total(gifts))}`:"");

  try {
    if (navigator.share) {
      await navigator.share({title:"Christmas Mixer",text});
    } else {
      await navigator.clipboard.writeText(text);
      notify("Copied to clipboard!");
    }
  } catch(error) {
    if (error.name!=="AbortError") prompt("Copy your creation:",text);
  }
}

function exportVault() {
  const blob=new Blob([JSON.stringify(state,null,2)],
    {type:"application/json"});

  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="christmas-mixer-backup.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function renderPlanner() {
  $("checklist").innerHTML=state.tasks.map((task,index)=>`
    <div class="check-row ${task.done?"done":""}">
      <input type="checkbox" id="task${index}"
        ${task.done?"checked":""}
        onchange="toggleTask(${index},this.checked)">
      <label for="task${index}">${esc(task.text)}</label>
      <button class="danger" onclick="deleteTask(${index})">×</button>
    </div>`).join("");

  $("plannerBudget").innerHTML=`
    <h3>Mix Maker</h3>
    ${budgetView(total(state.mix),state.profile.budget)}
    <h3>Basket Studio</h3>
    ${budgetView(total(state.basket),state.basketBudget)}
    <p>These are separate drafts, not combined spending.</p>`;
}

function toggleTask(index,checked) {
  state.tasks[index].done=checked;
  persist();
  renderPlanner();
}

function deleteTask(index) {
  state.tasks.splice(index,1);
  persist();
  renderPlanner();
}

function addTask() {
  const text=$("newTask").value.trim();
  if (!text) return;
  state.tasks.push({text,done:false});
  $("newTask").value="";
  persist();
  renderPlanner();
}

function renderHomemade() {
  $("diyGrid").innerHTML=GIFT_DATABASE.filter(g=>
    g.category==="Handmade" || g.category==="Experiences"
  ).map(g=>`
    <div class="gift-card">
      ${giftArt(g.category)}
      <h3>${esc(g.name)}</h3>
      <p>${money(g.price)} estimated materials or activity cost</p>
      <button onclick="addLibraryGift('${g.id}','mix')">+ Add to mix</button>
    </div>`).join("");
}

function addInterest(word) {
  const interests=state.profile.interests;
  state.profile.interests=interests?interests+", "+word:word;
  $("interests").value=state.profile.interests;
  persist();
}

function init() {
  buildNavigation();

  $("welcomeArt").innerHTML=festiveArt();
  $("heroArt").innerHTML=festiveArt();

  $("giftCategory").innerHTML=
    '<option value="">Auto-detect category</option>'+
    CATEGORIES.map(c=>`<option>${esc(c)}</option>`).join("")+
    '<option>Other</option>';

  $("categoryFilter").innerHTML=
    '<option value="">All categories</option>'+
    CATEGORIES.map(c=>`<option>${esc(c)}</option>`).join("");

  $("interestChips").innerHTML=[
    "Books","Art","Music","Pink","Vanilla","Sports",
    "Science","Gaming","Puzzles","Crafts","Stationery","Cozy"
  ].map(word=>`<button class="chip"
    onclick="addInterest('${word}')">+ ${word}</button>`).join("");

  $("vibeCards").innerHTML=VIBES.map(v=>`
    <div class="gift-card">
      <h3>${esc(v.name)}</h3>
      <p>${esc(v.wrap)}</p>
    </div>`).join("");

  bindFields();
  renderHomemade();
  renderMixItems();
  renderBasket();
  renderWrapping();

  go(state.started?"home":"welcome");
}

init();

// ============================================
// CHRISTMAS MIXER V3 — AI EXPANSION
// ============================================

const CHRISTMAS_AI_URL =
  "https://christmas-mixer-api.amor-pasricha.workers.dev/";

const offlineMakeMix = makeMix;
const offlineAnalyseVibes = analyseVibes;
const offlineRenderResults = renderResults;
const offlineAcceptSuggestion = acceptSuggestion;

let aiMixBusy = false;
let aiVibeBusy = false;

const aiSuggestions = new Map();

// --------------------------------------------
// FESTIVE LOADING STYLES
// --------------------------------------------

const aiStyle = document.createElement("style");

aiStyle.textContent = `
  .ai-loading {
    padding: 30px;
    text-align: center;
    animation: christmasGlow 1.5s infinite;
  }

  .ai-loading-icon {
    font-size: 42px;
    display: block;
    margin-bottom: 12px;
  }

  .ai-label {
    display: inline-block;
    background: #e4ebdc;
    color: #49653c;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 12px;
    margin-bottom: 10px;
  }

  .ai-palette {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 15px 0;
  }

  .ai-colour {
    background: #f6e8e4;
    border: 1px solid #d9b8b5;
    border-radius: 12px;
    padding: 8px 12px;
  }

  @keyframes christmasGlow {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.55; }
  }

  @media (prefers-reduced-motion: reduce) {
    .ai-loading {
      animation: none;
    }
  }
`;

document.head.appendChild(aiStyle);

function christmasLoading(message) {
  return `
    <div class="paper ai-loading">
      <span class="ai-loading-icon">🎄</span>
      <h2>${esc(message)}</h2>
      <p>Mixing a little Christmas magic...</p>
    </div>
  `;
}

// --------------------------------------------
// AI CONNECTION
// --------------------------------------------

async function requestChristmasAI(payload) {

  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    30000
  );

  try {

    const response = await fetch(CHRISTMAS_AI_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error("AI temporarily unavailable");
    }

    const data = await response.json();

    if (!data.success || !data.result) {
      throw new Error("Invalid AI response");
    }

    return data.result;

  } finally {

    clearTimeout(timer);

  }
}

function aiSafeText(value, max = 500) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

function suitableAIGift(name) {
  return !/\b(alcohol|beer|wine|vodka|vape|nicotine|cigarette|firearm|weapon|firework|cannabis|energy drink)\b/i
    .test(name);
}

// --------------------------------------------
// AI MIX MAKER
// --------------------------------------------

makeMix = async function () {

  if (aiMixBusy) return;

  if (!state.profile.recipient.trim() ||
      !state.profile.interests.trim()) {

    notify("Add a recipient and their interests first.");
    go("mixer");
    return;

  }

  aiMixBusy = true;

  const profile = copy(state.profile);
  const gifts = copy(state.mix);

  // Generate the offline result first.

  const fallback =
    generateRecommendations(profile, gifts);

  currentResult = null;

  $("mixResults").innerHTML =
    christmasLoading("Creating your Christmas Mix");

  go("results");

  try {

    // Recipient name stays on the device.
    // Do not include personal details in descriptions.

    const ai = await requestChristmasAI({

      mode: "mix",

      interests: profile.interests,
      dislikes: profile.dislikes,
      personality: profile.personality,
      ageGroup: profile.ageGroup,
      budget: profile.budget,

      gifts: gifts.map(g => ({
        name: g.name,
        price: number(g.price) * number(g.qty || 1)
      }))

    });

    const decisions = {
      keep: "Keep",
      consider: "Consider",
      remove: "Remove",
      swap: "Swap"
    };

    const evaluations = Array.isArray(ai.evaluations)
      ? ai.evaluations
      : [];

    const evaluated = fallback.evaluated.map(gift => {

      const match = evaluations.find(e =>
        aiSafeText(e?.name).toLowerCase() ===
        gift.name.toLowerCase()
      );

      // Preserve existing suitability checks.

      if (dislikeMatch(gift, profile) ||
          !suitableAIGift(gift.name)) {

        return {
          ...gift,
          status: "Remove",
          reason: "Matches an excluded or unsuitable gift."
        };

      }

      if (!match) return gift;

      const decision =
        aiSafeText(match.decision).toLowerCase();

      return {
        ...gift,

        status: decisions[decision] || gift.status,

        reason: aiSafeText(match.reason)
          || gift.reason
      };

    });

    // Enforce the actual budget locally.

    let retained = evaluated.filter(g =>
      g.status === "Keep" ||
      g.status === "Consider"
    );

    const expensiveFirst = [...retained].sort(
      (a, b) =>
        b.price * b.qty - a.price * a.qty
    );

    let spent = total(retained);

    for (const gift of expensiveFirst) {

      if (spent <= profile.budget) break;

      gift.status = "Swap";

      gift.reason =
        "Consider a cheaper alternative to stay within budget.";

      spent -= gift.price * gift.qty;

    }

    retained = evaluated.filter(g =>
      g.status === "Keep" ||
      g.status === "Consider"
    );

    // Create new AI gift suggestions.

    aiSuggestions.clear();

    const additions = [];

    let available = Math.max(
      0,
      profile.budget - total(retained)
    );

    const existingNames = new Set(
      gifts.map(g => g.name.toLowerCase())
    );

    const suggestions = Array.isArray(ai.suggestions)
      ? ai.suggestions.slice(0, 12)
      : [];

    for (const suggestion of suggestions) {

      if (additions.length >= 6) break;

      const name = aiSafeText(suggestion?.name, 100);
      const price = Number(suggestion?.estimatedPrice);

      if (!name ||
          !Number.isFinite(price) ||
          price < 0 ||
          price > available ||
          existingNames.has(name.toLowerCase()) ||
          !suitableAIGift(name)) {

        continue;

      }

      const detected = detectGift(name);

      const category =
        detected?.category || "Other";

      const group = GIFT_GROUPS.find(
        g => g.category === category
      );

      const gift = {

        id: "ai-" + uid(),
        name,
        price,
        qty: 1,
        category,

        tags: group?.tags || "",
        vibe: group?.vibe || "",
        emoji: group?.emoji || "🎁",

        reason: aiSafeText(suggestion.reason),
        aiGenerated: true

      };

      if (dislikeMatch(gift, profile)) continue;

      additions.push(gift);
      aiSuggestions.set(gift.id, gift);

      existingNames.add(name.toLowerCase());
      available -= price;

    }

    currentResult = {

      ...fallback,

      evaluated,
      retained,

      additions: additions.length
        ? additions
        : fallback.additions.filter(g =>
            g.price <= available
          ),

      proposedTotal: total(retained),

      aiPowered: true,

      aiSummary: aiSafeText(ai.summary),

      aiWrapping: aiSafeText(ai.wrappingIdea)

    };

    // Avoid showing outdated results after editing.

    if (JSON.stringify(profile) !==
        JSON.stringify(state.profile) ||
        JSON.stringify(gifts) !==
        JSON.stringify(state.mix)) {

      currentResult = null;

      notify("Your draft changed. Mix your gifts again.");
      go("mixer");
      return;

    }

    renderResults();

    notify("Your AI Christmas Mix is ready! ♡");

  } catch (error) {

    currentResult = generateRecommendations(
      state.profile,
      state.mix
    );

    currentResult.aiPowered = false;

    renderResults();

    notify("Using the original gift engine for now.");

  } finally {

    aiMixBusy = false;

  }

};

// --------------------------------------------
// ENHANCED RESULTS
// --------------------------------------------

renderResults = function () {

  offlineRenderResults();

  if (!currentResult) return;

  const result = currentResult;

  const intro = document.createElement("div");

  intro.className = "paper";

  if (result.aiPowered) {

    intro.innerHTML = `
      <span class="ai-label">
        ✨ AI-POWERED CHRISTMAS MIX
      </span>

      <h2>A little magic, especially for them</h2>

      <p>${esc(result.aiSummary)}</p>

      <h3>🎀 Your personalised wrapping idea</h3>

      <p>${esc(result.aiWrapping)}</p>
    `;

  } else {

    intro.innerHTML = `
      <span class="ai-label">
        ♡ CLASSIC GIFT ENGINE
      </span>

      <p>
        AI is unavailable right now.
        Your original gift recommendations are ready.
      </p>
    `;

  }

  $("mixResults").prepend(intro);

  const cards =
    $("mixResults").querySelectorAll(".gift-grid .gift-card");

  cards.forEach((card, index) => {

    const gift = result.additions[index];

    if (!gift?.reason) return;

    const explanation = document.createElement("p");

    explanation.textContent = gift.reason;

    card.appendChild(explanation);

  });

};

// --------------------------------------------
// ADD AI SUGGESTIONS TO MIX
// --------------------------------------------

acceptSuggestion = function (id) {

  const gift = aiSuggestions.get(id);

  if (!gift) {

    offlineAcceptSuggestion(id);
    return;

  }

  if (total(state.mix) + gift.price >
      state.profile.budget) {

    notify("Adjust your current gifts before adding this one.");
    return;

  }

  state.mix.push({
    ...gift,
    uid: uid(),
    qty: 1
  });

  aiSuggestions.delete(id);

  if (currentResult) {

    currentResult.additions =
      currentResult.additions.filter(g => g.id !== id);

    currentResult.evaluated.push({
      ...gift,
      status: "Keep"
    });

    currentResult.retained.push(gift);

    currentResult.originalTotal = total(state.mix);

    currentResult.proposedTotal =
      total(currentResult.retained);

  }

  persist();
  renderMixItems();
  renderResults();

  notify("AI gift added to your mix! ♡");

};

// --------------------------------------------
// AI VIBE FINDER
// --------------------------------------------

analyseVibes = async function () {

  if (aiVibeBusy) return;

  const description = $("vibeInput").value.trim();

  if (!description) {

    notify("Describe their aesthetic first.");
    return;

  }

  aiVibeBusy = true;

  $("vibeResults").innerHTML =
    christmasLoading("Discovering their Christmas aesthetic");

  try {

    const ai = await requestChristmasAI({

      mode: "vibe",
      description

    });

    const palette = Array.isArray(ai.palette)
      ? ai.palette.slice(0, 8)
      : [];

    const gifts = Array.isArray(ai.gifts)
      ? ai.gifts.slice(0, 10)
          .filter(g => typeof g === "string")
          .filter(suitableAIGift)
      : [];

    $("vibeResults").innerHTML = `

      <div class="paper">

        <span class="ai-label">
          ✨ AI-POWERED VIBE FINDER
        </span>

        <h2>${esc(aiSafeText(ai.vibe, 100))}</h2>

        <p>${esc(aiSafeText(ai.description))}</p>

        <h3>Their colour palette</h3>

        <div class="ai-palette">

          ${palette.map(colour => `
            <span class="ai-colour">
              ${esc(aiSafeText(colour, 50))}
            </span>
          `).join("")}

        </div>

        <h3>🎁 Gifts that match their vibe</h3>

        ${gifts.map(gift => `
          <div class="recommendation">
            ${esc(aiSafeText(gift, 150))}
          </div>
        `).join("")}

        <h3>🎀 The perfect wrapping</h3>

        <p>${esc(aiSafeText(ai.wrapping))}</p>

      </div>

    `;

    notify("Their Christmas aesthetic is ready!");

  } catch (error) {

    offlineAnalyseVibes();

    notify("Using the classic Vibe Finder for now.");

  } finally {

    aiVibeBusy = false;

  }

};

console.log("Christmas Mixer V3 AI expansion loaded!");

