
let gifts = [];
let currentMix = null;

const vibes = [
  {
    name: "Bookish Wonderland",
    emoji: "📚",
    keywords: ["book", "reading", "novel", "mystery", "fantasy"],
    ideas: ["Bookmark", "Book sleeve", "Notebook", "Novel"],
    wrapping: "Cream paper, burgundy ribbon and a handwritten note"
  },
  {
    name: "Vanilla Christmas",
    emoji: "🍨",
    keywords: ["vanilla", "cream", "aesthetic", "minimal", "beige"],
    ideas: ["Cream pouch", "Hair clips", "Vanilla-themed stickers"],
    wrapping: "Cream tissue paper and pale pink ribbon"
  },
  {
    name: "Creative Christmas",
    emoji: "🎨",
    keywords: ["art", "craft", "drawing", "painting", "scrapbook"],
    ideas: ["Washi tape", "Sketchbook", "Watercolours", "Stickers"],
    wrapping: "Hand-decorated kraft paper and colourful tags"
  },
  {
    name: "Preppy Wonderland",
    emoji: "🎀",
    keywords: ["pink", "preppy", "bows", "cute", "pastel"],
    ideas: ["Bow clips", "Cute keychain", "Pastel stationery"],
    wrapping: "Pink gingham paper and a big satin bow"
  },
  {
    name: "Musical Magic",
    emoji: "🎵",
    keywords: ["music", "singing", "swiftie", "singer", "songs"],
    ideas: ["Playlist card", "Music stickers", "Friendship bracelet"],
    wrapping: "Silver stars and red ribbon"
  },
  {
    name: "Puzzle Paradise",
    emoji: "🧩",
    keywords: ["puzzle", "chess", "math", "logic", "robotics", "science"],
    ideas: ["Puzzle book", "Brain teaser", "Mini building kit"],
    wrapping: "Green paper with a mystery clue gift tag"
  },
  {
    name: "Cozy Christmas",
    emoji: "🧸",
    keywords: ["cozy", "winter", "soft", "plush", "comfort"],
    ideas: ["Cozy socks", "Mini plushie", "Handmade card"],
    wrapping: "Red gingham and green ribbon"
  }
];

function showPage(id) {
  document.querySelectorAll("main section").forEach(section => {
    section.classList.add("hidden");
  });

  document.getElementById(id).classList.remove("hidden");
  window.scrollTo(0, 0);
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = String(value);
  return div.innerHTML;
}

function addGift() {
  const name = document.getElementById("gift").value.trim();
  const price = Number(document.getElementById("price").value);

  if (!name || !Number.isFinite(price) || price < 0) {
    alert("Please enter a gift and a valid price.");
    return;
  }

  gifts.push({ name, price });

  document.getElementById("gift").value = "";
  document.getElementById("price").value = "";

  renderGifts();
}

function removeGift(index) {
  gifts.splice(index, 1);
  renderGifts();
}

function renderGifts() {
  document.getElementById("giftList").innerHTML =
    gifts.map((gift, index) => `
      <div class="gift-row">
        <span>${escapeHTML(gift.name)} · ₹${gift.price}</span>
        <button onclick="removeGift(${index})">×</button>
      </div>
    `).join("");

  const total = gifts.reduce((sum, gift) => sum + gift.price, 0);
  document.getElementById("total").textContent = `Total: ₹${total}`;
}

function findVibe(interests) {
  const text = interests.toLowerCase();

  const ranked = vibes.map(vibe => ({
    ...vibe,
    score: vibe.keywords.filter(word => text.includes(word)).length
  })).sort((a, b) => b.score - a.score);

  return ranked[0].score > 0
    ? ranked[0]
    : vibes[vibes.length - 1];
}

function mixGifts() {
  const recipient = document.getElementById("recipient").value.trim();
  const interests = document.getElementById("interests").value.trim();
  const budget = Number(document.getElementById("budget").value);

  const dislikes = document.getElementById("dislikes").value
    .toLowerCase()
    .split(",")
    .map(word => word.trim())
    .filter(Boolean);

  if (!recipient || !interests) {
    alert("Tell us who your gift is for and what they like!");
    return;
  }

  if (!Number.isFinite(budget) || budget < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  const vibe = findVibe(interests);
  const keep = [];
  const remove = [];
  const review = [];

  const matchesDislike = name =>
    dislikes.some(word => name.toLowerCase().includes(word));

  gifts.forEach(gift => {
    const name = gift.name.toLowerCase();

    if (matchesDislike(name)) {
      remove.push(gift);
    } else if (
      vibe.keywords.some(word => name.includes(word)) ||
      vibe.ideas.some(idea =>
        name.includes(idea.toLowerCase())
      )
    ) {
      keep.push(gift);
    } else {
      review.push(gift);
    }
  });

  const additions = vibe.ideas.filter(idea =>
    !matchesDislike(idea) &&
    !gifts.some(gift =>
      gift.name.toLowerCase().includes(idea.toLowerCase())
    )
  ).slice(0, 3);

  const total = gifts.reduce((sum, gift) => sum + gift.price, 0);
  const proposedTotal = [...keep, ...review]
    .reduce((sum, gift) => sum + gift.price, 0);

  currentMix = {
    recipient,
    interests,
    vibe: vibe.name,
    emoji: vibe.emoji,
    keep,
    remove,
    review,
    additions,
    total,
    proposedTotal,
    budget,
    wrapping: vibe.wrapping
  };

  renderMix(currentMix);
}

function renderMix(mix) {
  const list = items =>
    items.map(gift => escapeHTML(gift.name)).join(", ") || "None";

  document.getElementById("recommendations").innerHTML = `
    <div class="vibe">
      <h3>${escapeHTML(mix.emoji)} ${escapeHTML(mix.vibe)}</h3>
      For ${escapeHTML(mix.recipient)} ♡
    </div>

    <div class="note keep">
      <strong>✓ Keep</strong><br>
      ${list(mix.keep)}<br>
      These match the selected gift vibe.
    </div>

    <div class="note add">
      <strong>+ Consider adding</strong><br>
      ${mix.additions.map(escapeHTML).join(", ") || "No new ideas"}
    </div>

    <div class="note remove">
      <strong>× Remove or swap</strong><br>
      ${list(mix.remove)}<br>
      These match a dislike you entered.
    </div>

    <div class="note add">
      <strong>♡ Worth considering</strong><br>
      ${list(mix.review)}<br>
      No clear match found. Use your knowledge of the person.
    </div>

    <div class="note keep">
      <strong>Budget check</strong><br>
      Original total: ₹${mix.total}<br>
      Proposed total: ₹${mix.proposedTotal}<br>
      Budget: ₹${mix.budget}<br>
      ${mix.proposedTotal <= mix.budget
        ? `₹${mix.budget - mix.proposedTotal} remaining`
        : `₹${mix.proposedTotal - mix.budget} over budget`}
      <br>Suggested additions are not priced yet.
    </div>

    <div class="note add">
      <strong>🎀 Wrapping Studio</strong><br>
      ${escapeHTML(mix.wrapping)}
    </div>

    <div class="note keep">
      <strong>Christmas Checklist</strong><br>
      <label><input type="checkbox" style="width:auto"> Gifts bought</label>
      <label><input type="checkbox" style="width:auto"> Card made</label>
      <label><input type="checkbox" style="width:auto"> Gifts wrapped</label>
      <label><input type="checkbox" style="width:auto"> Ready to give!</label>
    </div>
  `;

  showPage("results");
}

function getSavedMixes() {
  try {
    return JSON.parse(localStorage.getItem("christmasMixes")) || [];
  } catch {
    return [];
  }
}

function saveMix() {
  if (!currentMix) return;

  const saved = getSavedMixes();
  saved.push(currentMix);

  try {
    localStorage.setItem("christmasMixes", JSON.stringify(saved));
    alert("Your Christmas Mix is saved! 🎀");
  } catch {
    alert("Browser storage is unavailable.");
  }
}

function loadSaved() {
  const saved = getSavedMixes();

  document.getElementById("savedList").innerHTML =
    saved.map((mix, index) => `
      <div class="note keep">
        <strong>${escapeHTML(mix.recipient)}</strong><br>
        ${escapeHTML(mix.vibe)}
        <button onclick="openSaved(${index})">Open Mix</button>
        <button class="secondary"
          onclick="deleteSaved(${index})">Delete</button>
      </div>
    `).join("") || "<p>No saved mixes yet!</p>";

  showPage("saved");
}

function openSaved(index) {
  currentMix = getSavedMixes()[index];
  if (!currentMix) return;

  document.getElementById("recipient").value = currentMix.recipient;
  document.getElementById("interests").value = currentMix.interests;
  document.getElementById("budget").value = currentMix.budget;
  document.getElementById("dislikes").value =
    currentMix.remove.map(gift => gift.name).join(", ");

  gifts = [...currentMix.keep, ...currentMix.review, ...currentMix.remove];

  renderGifts();
  renderMix(currentMix);
}

function deleteSaved(index) {
  const saved = getSavedMixes();
  saved.splice(index, 1);
  localStorage.setItem("christmasMixes", JSON.stringify(saved));
  loadSaved();
}

async function shareMix() {
  if (!currentMix) return;

  const text = `🎄 Christmas Mixer
For: ${currentMix.recipient}
Vibe: ${currentMix.vibe}
Keep: ${currentMix.keep.map(g => g.name).join(", ")}
Consider: ${currentMix.review.map(g => g.name).join(", ")}
Add: ${currentMix.additions.join(", ")}
Wrapping: ${currentMix.wrapping}`;

  try {
    if (navigator.share) {
      await navigator.share({ title: "Christmas Mixer", text });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      alert("Mix copied!");
    } else {
      prompt("Copy your mix:", text);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      prompt("Copy your mix:", text);
    }
  }
}

document.getElementById("vibeList").innerHTML =
  vibes.map(vibe => `
    <div class="note keep">
      <strong>${vibe.emoji} ${vibe.name}</strong><br>
      ${vibe.ideas.join(", ")}
    </div>
  `).join("");

document.getElementById("ideaList").innerHTML =
  vibes.map(vibe => `
    <div class="note add">
      <strong>${vibe.name}</strong><br>
      ${vibe.ideas.join(", ")}
    </div>
  `).join("") +
  `<div class="note keep">
    <strong>✂️ Homemade Corner</strong><br>
    Handmade bookmarks, friendship bracelets,
    mini scrapbooks, origami stars and personalised cards.
  </div>`;
