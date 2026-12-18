
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  }[c]));
}

function safeColor(value, fallback = "#a54449") {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function giftArt(category = "Accessories") {
  let drawing;

  switch(category) {
    case "Books":
    case "Stationery":
      drawing = `
        <g transform="rotate(-12 60 60)">
          <rect x="27" y="24" width="57" height="76" rx="4"
            fill="#d99b9d" stroke="#a66c68" stroke-width="2"/>
          <rect x="33" y="29" width="47" height="66"
            fill="#fff2df"/>
          <path d="M43 43H70M43 50H70M43 57H65"
            stroke="#c4aa91" stroke-width="2"/>
          <path d="M65 28V60L72 54L79 60V28"
            fill="#819574"/>
        </g>`;
      break;

    case "Art & Craft":
      drawing = `
        <ellipse cx="57" cy="64" rx="38" ry="31"
          fill="#e6cba8" stroke="#b99a76"/>
        <ellipse cx="78" cy="65" rx="10" ry="12" fill="#fff8e9"/>
        <circle cx="34" cy="48" r="9" fill="#d78f95"/>
        <circle cx="55" cy="42" r="9" fill="#829875"/>
        <circle cx="35" cy="73" r="9" fill="#e3bd72"/>
        <circle cx="57" cy="84" r="9" fill="#a5b6ce"/>
        <path d="M83 95L99 27" stroke="#946d4d"
          stroke-width="7" stroke-linecap="round"/>
        <path d="M99 27L103 14L107 27Z" fill="#a54449"/>`;
      break;

    case "Cozy":
      drawing = `
        <circle cx="35" cy="33" r="15" fill="#c8a27f"/>
        <circle cx="85" cy="33" r="15" fill="#c8a27f"/>
        <ellipse cx="60" cy="85" rx="31" ry="25" fill="#d5b493"/>
        <circle cx="60" cy="52" r="35" fill="#d5b493"/>
        <circle cx="48" cy="48" r="3" fill="#49392f"/>
        <circle cx="72" cy="48" r="3" fill="#49392f"/>
        <ellipse cx="60" cy="62" rx="14" ry="11" fill="#f5e3cb"/>
        <ellipse cx="60" cy="58" rx="5" ry="3" fill="#49392f"/>
        <path d="M60 77Q24 54 34 85L60 77Q96 54 86 85Z"
          fill="#a54449"/>`;
      break;

    case "Snacks":
      drawing = `
        <circle cx="60" cy="60" r="40"
          fill="#d5a36d" stroke="#b88955" stroke-width="2"/>
        ${[[40,35],[72,36],[83,60],[49,65],[35,79],[72,84]]
          .map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"
            fill="#81543b"/>`).join("")}`;
      break;

    case "Music":
      drawing = `
        <circle cx="60" cy="60" r="40" fill="#53504b"/>
        <circle cx="60" cy="60" r="32" fill="none"
          stroke="#81796e"/>
        <circle cx="60" cy="60" r="23" fill="none"
          stroke="#81796e"/>
        <circle cx="60" cy="60" r="15" fill="#d99798"/>
        <circle cx="60" cy="60" r="3" fill="#fff8e9"/>`;
      break;

    case "Handmade":
    case "Experiences":
      drawing = `
        <rect x="15" y="35" width="90" height="60" rx="4"
          fill="#e6b3ad" stroke="#bc8e85"/>
        <path d="M15 35L60 72L105 35"
          fill="#f4d6cc" stroke="#bc8e85"/>
        <path d="M60 73C25 52 50 37 60 53
          C70 37 95 52 60 73Z" fill="#a54449"/>`;
      break;

    default:
      drawing = `
        <rect x="22" y="42" width="76" height="58" rx="3"
          fill="#d99798" stroke="#b77d7d"/>
        <rect x="18" y="34" width="84" height="15" rx="3"
          fill="#e5b1ad"/>
        <rect x="54" y="34" width="12" height="66" fill="#819574"/>
        <path d="M60 34C12 0 25 52 60 34
          C108 0 95 52 60 34Z" fill="#819574"/>
        <circle cx="60" cy="34" r="7" fill="#496548"/>`;
  }

  return `<svg viewBox="0 0 120 120"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="60" cy="60" r="54" fill="#f3e4ce" opacity=".55"/>
    ${drawing}
    <path d="M14 19L17 12L20 19L27 22L20 25L17 32L14 25L7 22Z"
      fill="#d4b66f"/>
    <circle cx="102" cy="20" r="3" fill="#d99798"/>
    <circle cx="14" cy="103" r="3" fill="#819574"/>
  </svg>`;
}

function festiveArt() {
  return `<svg viewBox="0 0 300 260"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="150" cy="230" rx="118" ry="14"
      fill="#8c6a4d" opacity=".12"/>
    <path d="M150 15L70 110H104L45 174H255L196 110H230Z"
      fill="#8ba17b"/>
    <path d="M150 15L110 110H130L90 174H150Z"
      fill="#6c8965" opacity=".7"/>
    <rect x="137" y="172" width="26" height="45"
      fill="#a9815c"/>
    <path d="M150 0L156 15L173 16L160 27L164 44
      L150 34L136 44L140 27L127 16L144 15Z"
      fill="#dfbf77"/>
    ${[[130,70],[172,85],[101,130],[191,142],[145,155]]
      .map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7"
        fill="${i%2?"#e7c67f":"#b65e64"}"/>`).join("")}
    <g transform="translate(15 145) scale(.8)">
      ${giftArt("Accessories").replace(/^<svg[^>]*>|<\/svg>$/g,"")}
    </g>
    <g transform="translate(195 150) scale(.8)">
      ${giftArt("Books").replace(/^<svg[^>]*>|<\/svg>$/g,"")}
    </g>
    <path d="M28 75L32 65L36 75L46 79L36 83L32 93
      L28 83L18 79Z" fill="#d4b66f"/>
    <path d="M264 50L268 40L272 50L282 54L272 58
      L268 68L264 58L254 54Z" fill="#d4b66f"/>
  </svg>`;
}

function basketArt(items, type, ribbon) {
  ribbon = safeColor(ribbon);

  const colors = {
    wicker:"#c9a171",
    pink:"#d997a5",
    green:"#829875",
    kraft:"#b99773"
  };

  const fill = colors[type] || colors.wicker;
  const visible = items.slice(0, 12);

  return `<svg viewBox="0 0 420 340"
    xmlns="http://www.w3.org/2000/svg"
    role="img" aria-label="Your customised gift basket">
    <defs>
      <pattern id="basketGingham" width="30" height="30"
        patternUnits="userSpaceOnUse">
        <rect width="30" height="30" fill="#fff5e7"/>
        <rect width="15" height="30" fill="#d99798" opacity=".28"/>
        <rect width="30" height="15" fill="#d99798" opacity=".28"/>
      </pattern>
      <pattern id="weave" width="18" height="12"
        patternUnits="userSpaceOnUse">
        <rect width="18" height="12" fill="#c9a171"/>
        <path d="M0 0H18M0 6H18M9 0V6M0 6V12"
          stroke="#a47c51" stroke-width="1.5"/>
      </pattern>
    </defs>

    <rect x="5" y="5" width="410" height="330" rx="8"
      fill="url(#basketGingham)"/>

    <ellipse cx="210" cy="304" rx="145" ry="12"
      fill="#49392f" opacity=".12"/>

    ${type==="wicker" ? `
      <path d="M85 195C60 -15 360 -15 335 195"
        fill="none" stroke="#aa8156" stroke-width="17"/>
      <path d="M85 195C60 -15 360 -15 335 195"
        fill="none" stroke="#d5b58b" stroke-width="6"
        stroke-dasharray="5 6"/>` : ""}

    ${visible.map((gift,i)=>{
      const x = 42 + (i%4)*83;
      const y = 65 + Math.floor(i/4)*40;
      return `<g transform="translate(${x} ${y})
        rotate(${(i%3-1)*9} 50 50) scale(.83)">
        ${giftArt(gift.category).replace(/^<svg[^>]*>|<\/svg>$/g,"")}
      </g>`;
    }).join("")}

    <path d="M54 190L366 190L337 298
      Q210 315 83 298Z"
      fill="${type==="wicker"?"url(#weave)":fill}"
      stroke="#a17d59" stroke-width="2"/>

    <rect x="47" y="183" width="326" height="18" rx="7"
      fill="${fill}"/>

    <rect x="62" y="230" width="296" height="19"
      fill="${ribbon}"/>

    <path d="M210 240C128 165 127 270 210 240
      C292 165 293 270 210 240Z" fill="${ribbon}"
      stroke="#ffffff" stroke-opacity=".25" stroke-width="2"/>

    <path d="M205 239L178 295L197 285L207 298L217 240
      L241 298L244 283L260 289L217 239Z" fill="${ribbon}"/>

    <circle cx="210" cy="240" r="10" fill="${ribbon}"/>

    <text x="210" y="326" text-anchor="middle"
      font-family="Georgia" font-size="12" fill="#49392f">
      ${items.length} gifts · made with love
    </text>
  </svg>`;
}

function wrappingArt(style, ribbon, message, decoration) {
  const colors = {
    cream:"#f5e6c8", green:"#829875",
    kraft:"#c6a27d", pink:"#e5b2ba", gingham:"#fff5e7"
  };

  ribbon = safeColor(ribbon);
  const color = colors[style] || colors.cream;

  return `<svg viewBox="0 0 350 320"
    xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="wrapGingham" width="28" height="28"
        patternUnits="userSpaceOnUse">
        <rect width="28" height="28" fill="#fff5e7"/>
        <rect width="14" height="28" fill="#d99798" opacity=".5"/>
        <rect width="28" height="14" fill="#d99798" opacity=".5"/>
      </pattern>
    </defs>
    <rect x="55" y="85" width="240" height="200" rx="5"
      fill="${style==="gingham"?"url(#wrapGingham)":color}"
      stroke="#bfa58a"/>
    <rect x="161" y="85" width="28" height="200" fill="${ribbon}"/>
    <rect x="55" y="170" width="240" height="26" fill="${ribbon}"/>
    <path d="M175 85C70 0 80 130 175 85
      C280 0 270 130 175 85Z" fill="${ribbon}"/>
    <circle cx="175" cy="85" r="13" fill="${ribbon}"/>
    <g transform="rotate(-12 245 140)">
      <rect x="204" y="108" width="104" height="78" rx="4"
        fill="#fff8e9" stroke="#bfa58a"/>
      <circle cx="215" cy="119" r="4" fill="#bfa58a"/>
      <text x="256" y="143" font-size="11"
        font-family="Georgia" text-anchor="middle"
        fill="#49392f">${esc(message.slice(0,17))}</text>
      <text x="256" y="158" font-size="11"
        font-family="Georgia" text-anchor="middle"
        fill="#49392f">${esc(message.slice(17,34))}</text>
    </g>
    <text x="80" y="270" font-size="27">
      ${decoration==="Holly"?"🌿":decoration==="Stars"?"✦":
        decoration==="Hearts"?"♡":""}
    </text>
  </svg>`;
}
