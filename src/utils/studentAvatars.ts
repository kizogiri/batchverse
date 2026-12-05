export interface StudentAvatarPreset {
  id: string;
  key: string;
  label: string;
  dataUri: string;
}

const AVATAR_PREFIX = 'avatar:';

function toSvgDataUri(innerSvg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="256" height="256">${innerSvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_AVATAR_SPECS: { id: string; label: string; svg: string }[] = [
  {
    id: 'scholar',
    label: 'Scholar',
    svg: `
      <rect width="120" height="120" fill="#F3E9D2"/>
      <circle cx="96" cy="24" r="22" fill="#E5D4B3" opacity="0.7"/>
      <circle cx="22" cy="96" r="18" fill="#E5D4B3" opacity="0.5"/>
      <!-- Shoulders / Emerald Sweater Vest -->
      <path d="M18 122 C20 92 38 82 60 82 C82 82 100 92 102 122 Z" fill="#1E3A2F"/>
      <path d="M46 82 L60 102 L74 82 Z" fill="#FFFFFF"/>
      <path d="M56 96 L60 105 L64 96 L60 92 Z" fill="#C97B3A"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="16" rx="6" fill="#E6B48F"/>
      <path d="M52 77 Q60 82 68 77 L68 82 Q60 86 52 82 Z" fill="#D29A73"/>
      <!-- Hair Back -->
      <path d="M31 54 C30 28 45 20 60 20 C76 20 90 28 89 54 Z" fill="#2A201D"/>
      <!-- Ears -->
      <circle cx="35" cy="56" r="6" fill="#E6B48F"/>
      <circle cx="85" cy="56" r="6" fill="#E6B48F"/>
      <!-- Head -->
      <rect x="36" y="28" width="48" height="51" rx="22" fill="#F0C29F"/>
      <!-- Hair Front -->
      <path d="M35 47 C36 26 50 20 64 21 C78 22 86 30 85 46 C77 35 66 31 54 34 C46 36 40 41 35 47 Z" fill="#2A201D"/>
      <!-- Cheeks -->
      <ellipse cx="44" cy="61" rx="4.5" ry="2.6" fill="#E88D79" opacity="0.45"/>
      <ellipse cx="76" cy="61" rx="4.5" ry="2.6" fill="#E88D79" opacity="0.45"/>
      <!-- Eyes -->
      <circle cx="49" cy="53" r="2.8" fill="#1F1917"/>
      <circle cx="71" cy="53" r="2.8" fill="#1F1917"/>
      <!-- Round Glasses -->
      <circle cx="49" cy="53" r="8.5" fill="none" stroke="#6B3F1F" stroke-width="2.6"/>
      <circle cx="71" cy="53" r="8.5" fill="none" stroke="#6B3F1F" stroke-width="2.6"/>
      <path d="M57.5 53 L62.5 53" stroke="#6B3F1F" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Smile -->
      <path d="M53 65 Q60 71 67 65" fill="none" stroke="#7D4533" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'artist',
    label: 'Artist',
    svg: `
      <rect width="120" height="120" fill="#DCE9DF"/>
      <circle cx="24" cy="24" r="20" fill="#C4DBC9" opacity="0.8"/>
      <!-- Hair Back (Bob) -->
      <path d="M29 52 C28 30 42 22 60 22 C78 22 92 30 91 52 L92 78 C84 82 76 80 74 72 L46 72 C44 80 36 82 28 78 Z" fill="#3B231A"/>
      <!-- Turtleneck + Scarf -->
      <path d="M18 122 C20 93 38 83 60 83 C82 83 100 93 102 122 Z" fill="#FAF5EB"/>
      <path d="M40 84 Q60 95 80 84 L82 95 Q60 105 38 95 Z" fill="#D98A2B"/>
      <path d="M68 92 L78 118 L66 118 L60 95 Z" fill="#C0741C"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="14" rx="5" fill="#D79E79"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="48" rx="21" fill="#E3AE8B"/>
      <!-- Bangs -->
      <path d="M36 46 C40 31 53 28 65 29 C75 30 82 36 84 46 C75 39 62 37 48 40 C43 41 39 44 36 46 Z" fill="#3B231A"/>
      <!-- Beret -->
      <path d="M27 36 C28 19 48 13 68 16 C83 18 92 27 89 35 C74 28 45 28 27 36 Z" fill="#9E2A3A"/>
      <path d="M56 15 L60 10" stroke="#7A1D2A" stroke-width="3" stroke-linecap="round"/>
      <!-- Eyes & Brows -->
      <path d="M44 48 Q49 45.5 53 48" fill="none" stroke="#3B231A" stroke-width="2" stroke-linecap="round"/>
      <path d="M67 48 Q71 45.5 76 48" fill="none" stroke="#3B231A" stroke-width="2" stroke-linecap="round"/>
      <circle cx="49" cy="54" r="2.7" fill="#1F1917"/>
      <circle cx="71" cy="54" r="2.7" fill="#1F1917"/>
      <ellipse cx="43" cy="60" rx="4.5" ry="2.4" fill="#E27A6E" opacity="0.45"/>
      <ellipse cx="77" cy="60" rx="4.5" ry="2.4" fill="#E27A6E" opacity="0.45"/>
      <!-- Smile -->
      <path d="M54 64 Q60 69 66 64" fill="none" stroke="#7A3E2D" stroke-width="2.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'musician',
    label: 'Musician',
    svg: `
      <rect width="120" height="120" fill="#FBE8C2"/>
      <circle cx="96" cy="96" r="26" fill="#F3D498" opacity="0.7"/>
      <!-- Curly Hair Halo -->
      <circle cx="42" cy="36" r="16" fill="#1F1815"/>
      <circle cx="60" cy="28" r="17" fill="#1F1815"/>
      <circle cx="78" cy="36" r="16" fill="#1F1815"/>
      <circle cx="34" cy="50" r="13" fill="#1F1815"/>
      <circle cx="86" cy="50" r="13" fill="#1F1815"/>
      <!-- Denim Jacket & Tee -->
      <path d="M18 122 C20 93 38 83 60 83 C82 83 100 93 102 122 Z" fill="#2E547A"/>
      <path d="M47 84 L73 84 L68 122 L52 122 Z" fill="#FAF5EB"/>
      <path d="M43 84 L51 104 L40 104 Z" fill="#22405E"/>
      <path d="M77 84 L69 104 L80 104 Z" fill="#22405E"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="16" rx="6" fill="#8C583B"/>
      <!-- Head -->
      <rect x="38" y="34" width="44" height="45" rx="20" fill="#9E6647"/>
      <!-- Headphone Band -->
      <path d="M31 54 C31 24 44 17 60 17 C76 17 89 24 89 54" fill="none" stroke="#C84B31" stroke-width="5" stroke-linecap="round"/>
      <!-- Headphone Cups -->
      <rect x="27" y="47" width="10" height="18" rx="5" fill="#C84B31"/>
      <rect x="83" y="47" width="10" height="18" rx="5" fill="#C84B31"/>
      <rect x="30" y="50" width="4" height="12" rx="2" fill="#F4C56A"/>
      <rect x="86" y="50" width="4" height="12" rx="2" fill="#F4C56A"/>
      <!-- Eyes -->
      <circle cx="50" cy="54" r="2.8" fill="#1C1411"/>
      <circle cx="70" cy="54" r="2.8" fill="#1C1411"/>
      <!-- Grin -->
      <path d="M51 64 Q60 72 69 64 Z" fill="#FFFFFF"/>
      <path d="M51 64 Q60 72 69 64" fill="none" stroke="#4F2B1A" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'captain',
    label: 'Captain',
    svg: `
      <rect width="120" height="120" fill="#DCE9F5"/>
      <circle cx="24" cy="28" r="20" fill="#C5DCF0" opacity="0.75"/>
      <!-- Varsity Jacket -->
      <path d="M16 122 C19 92 37 82 60 82 C83 82 101 92 104 122 Z" fill="#1E3A5F"/>
      <path d="M16 122 C18 99 28 89 39 85 L37 122 Z" fill="#F5EFE2"/>
      <path d="M104 122 C102 99 92 89 81 85 L83 122 Z" fill="#F5EFE2"/>
      <path d="M47 83 Q60 95 73 83" fill="none" stroke="#EAB308" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="48" cy="103" r="4.5" fill="#EAB308"/>
      <!-- Neck -->
      <rect x="52" y="71" width="16" height="16" rx="6" fill="#C98F66"/>
      <!-- Ears -->
      <circle cx="36" cy="55" r="5.5" fill="#C98F66"/>
      <circle cx="84" cy="55" r="5.5" fill="#C98F66"/>
      <!-- Head -->
      <rect x="37" y="29" width="46" height="49" rx="21" fill="#D89E75"/>
      <!-- Swept-back Hair -->
      <path d="M35 46 C33 27 45 18 62 18 C79 18 88 28 85 46 C81 36 73 31 60 31 C49 31 41 36 35 46 Z" fill="#2A1F1B"/>
      <path d="M43 24 Q58 14 76 23" fill="none" stroke="#3F302A" stroke-width="3" stroke-linecap="round"/>
      <!-- Brows & Eyes -->
      <path d="M44 47 L53 46" stroke="#2A1F1B" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M67 46 L76 47" stroke="#2A1F1B" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="49" cy="53" r="2.8" fill="#1F1917"/>
      <circle cx="71" cy="53" r="2.8" fill="#1F1917"/>
      <!-- Confident Smile -->
      <path d="M52 64 Q60 70 68 63" fill="none" stroke="#6E3B25" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'coder',
    label: 'Coder',
    svg: `
      <rect width="120" height="120" fill="#D8EFEA"/>
      <circle cx="96" cy="24" r="20" fill="#BFE2DA" opacity="0.75"/>
      <!-- Hoodie -->
      <path d="M17 122 C20 91 38 82 60 82 C82 82 100 91 103 122 Z" fill="#1F4E5B"/>
      <path d="M42 84 Q60 98 78 84 L74 96 Q60 105 46 96 Z" fill="#163A44"/>
      <line x1="53" y1="95" x2="53" y2="112" stroke="#E2F1EE" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="67" y1="95" x2="67" y2="112" stroke="#E2F1EE" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="14" rx="5" fill="#E8BA98"/>
      <!-- Ears -->
      <circle cx="36" cy="55" r="5.5" fill="#E8BA98"/>
      <circle cx="84" cy="55" r="5.5" fill="#E8BA98"/>
      <!-- Head -->
      <rect x="37" y="29" width="46" height="49" rx="20" fill="#F2C7A7"/>
      <!-- Messy Bangs -->
      <path d="M35 48 C34 26 48 19 61 19 C76 19 86 28 85 48 L79 38 L72 44 L65 36 L55 43 L47 36 L39 44 Z" fill="#232428"/>
      <!-- Square Glasses -->
      <rect x="40" y="47" width="17" height="13" rx="3.5" fill="#FFFFFF" fill-opacity="0.35" stroke="#1E293B" stroke-width="2.5"/>
      <rect x="63" y="47" width="17" height="13" rx="3.5" fill="#FFFFFF" fill-opacity="0.35" stroke="#1E293B" stroke-width="2.5"/>
      <line x1="57" y1="53" x2="63" y2="53" stroke="#1E293B" stroke-width="2.4"/>
      <!-- Eyes -->
      <circle cx="48.5" cy="53.5" r="2.5" fill="#1E293B"/>
      <circle cx="71.5" cy="53.5" r="2.5" fill="#1E293B"/>
      <!-- Smile -->
      <path d="M54 66 Q60 70 66 66" fill="none" stroke="#7A4837" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'grad',
    label: 'Class Topper',
    svg: `
      <rect width="120" height="120" fill="#F6EED9"/>
      <circle cx="22" cy="96" r="22" fill="#E8D9B5" opacity="0.7"/>
      <!-- Braids -->
      <circle cx="34" cy="70" r="7" fill="#261A16"/>
      <circle cx="33" cy="81" r="6" fill="#261A16"/>
      <circle cx="86" cy="70" r="7" fill="#261A16"/>
      <circle cx="87" cy="81" r="6" fill="#261A16"/>
      <!-- Blazer -->
      <path d="M18 122 C20 93 38 83 60 83 C82 83 100 93 102 122 Z" fill="#1E293B"/>
      <path d="M49 83 L60 105 L71 83 Z" fill="#FFFFFF"/>
      <path d="M58 88 L62 88 L63 105 L60 110 L57 105 Z" fill="#B45309"/>
      <!-- Neck -->
      <rect x="53" y="73" width="14" height="14" rx="5" fill="#B67C56"/>
      <!-- Head -->
      <rect x="38" y="34" width="44" height="45" rx="20" fill="#C68B64"/>
      <!-- Hair Part -->
      <path d="M37 49 C39 36 49 32 60 35 C71 32 81 36 83 49 C78 42 70 40 60 41 C50 40 42 42 37 49 Z" fill="#261A16"/>
      <!-- Graduation Cap -->
      <polygon points="60,12 95,25 60,37 25,25" fill="#1E3A2F"/>
      <path d="M40 30 L40 38 Q60 44 80 38 L80 30 Z" fill="#162C23"/>
      <!-- Gold Tassel -->
      <path d="M60 24 L86 28 L88 45" fill="none" stroke="#EAB308" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="88" cy="47" r="3.2" fill="#EAB308"/>
      <!-- Eyes & Smile -->
      <circle cx="50" cy="54" r="2.7" fill="#1C1411"/>
      <circle cx="70" cy="54" r="2.7" fill="#1C1411"/>
      <path d="M53 65 Q60 71 67 65" fill="none" stroke="#5A2F1D" stroke-width="2.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'dreamer',
    label: 'Daydreamer',
    svg: `
      <rect width="120" height="120" fill="#F5DFDD"/>
      <circle cx="94" cy="26" r="20" fill="#EAC7C4" opacity="0.75"/>
      <!-- Long Wavy Hair Back -->
      <path d="M26 55 C25 28 41 18 60 18 C79 18 95 28 94 55 L96 96 C86 102 34 102 24 96 Z" fill="#4A2B1D"/>
      <!-- Cardigan -->
      <path d="M20 122 C22 93 38 84 60 84 C82 84 98 93 100 122 Z" fill="#B8563A"/>
      <path d="M47 84 L73 84 L70 122 L50 122 Z" fill="#FBF6EC"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="14" rx="5" fill="#E5B08B"/>
      <!-- Head -->
      <rect x="38" y="30" width="44" height="48" rx="21" fill="#F1BE9A"/>
      <!-- Side Bangs -->
      <path d="M36 49 C38 28 52 24 68 26 C78 27 83 34 84 46 C73 37 56 36 36 49 Z" fill="#4A2B1D"/>
      <!-- Gold Star Hair Clip -->
      <circle cx="75" cy="36" r="4.2" fill="#F59E0B"/>
      <!-- Eyes & Rosy Cheeks -->
      <circle cx="49" cy="54" r="2.7" fill="#231917"/>
      <circle cx="71" cy="54" r="2.7" fill="#231917"/>
      <ellipse cx="43" cy="60" rx="4.6" ry="2.5" fill="#E57373" opacity="0.45"/>
      <ellipse cx="77" cy="60" rx="4.6" ry="2.5" fill="#E57373" opacity="0.45"/>
      <!-- Warm Smile -->
      <path d="M54 64 Q60 69.5 66 64" fill="none" stroke="#804331" stroke-width="2.5" stroke-linecap="round"/>
    `,
  },
  {
    id: 'backbencher',
    label: 'Backbencher',
    svg: `
      <rect width="120" height="120" fill="#EFE4D2"/>
      <circle cx="24" cy="24" r="19" fill="#E1CFAF" opacity="0.7"/>
      <!-- Striped Rugby Shirt -->
      <path d="M17 122 C20 92 38 82 60 82 C82 82 100 92 103 122 Z" fill="#2D4F3E"/>
      <rect x="20" y="96" width="80" height="8" fill="#F4EFE6"/>
      <rect x="18" y="110" width="84" height="8" fill="#D97706"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="15" rx="6" fill="#D39972"/>
      <!-- Ears -->
      <circle cx="36" cy="56" r="5.5" fill="#D39972"/>
      <circle cx="84" cy="56" r="5.5" fill="#D39972"/>
      <!-- Head -->
      <rect x="37" y="32" width="46" height="46" rx="20" fill="#E1A882"/>
      <!-- Hair peeking under beanie -->
      <path d="M36 44 Q42 39 46 44" fill="#2B211C"/>
      <path d="M74 44 Q78 39 84 44" fill="#2B211C"/>
      <!-- Knit Ochre Beanie -->
      <path d="M34 42 C34 22 46 16 60 16 C74 16 86 22 86 42 Z" fill="#C97A2B"/>
      <rect x="32" y="36" width="56" height="10" rx="5" fill="#B0651D"/>
      <line x1="46" y1="37" x2="46" y2="45" stroke="#8C4E14" stroke-width="1.8"/>
      <line x1="60" y1="37" x2="60" y2="45" stroke="#8C4E14" stroke-width="1.8"/>
      <line x1="74" y1="37" x2="74" y2="45" stroke="#8C4E14" stroke-width="1.8"/>
      <!-- Eyes -->
      <circle cx="49" cy="55" r="2.8" fill="#1F1917"/>
      <circle cx="71" cy="55" r="2.8" fill="#1F1917"/>
      <!-- Playful Side Grin -->
      <path d="M52 65 Q61 70 69 63" fill="none" stroke="#6E3B25" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: 'scientist',
    label: 'Lab Whiz',
    svg: `
      <rect width="120" height="120" fill="#DBEAF2"/>
      <circle cx="96" cy="94" r="24" fill="#C1DCEC" opacity="0.7"/>
      <!-- Top Bun -->
      <circle cx="60" cy="20" r="12" fill="#241E1D"/>
      <!-- Lab Coat over Emerald Top -->
      <path d="M18 122 C20 92 38 82 60 82 C82 82 100 92 102 122 Z" fill="#FFFFFF"/>
      <path d="M48 82 L60 108 L72 82 Z" fill="#1E5643"/>
      <path d="M46 82 L54 108 L40 100 Z" fill="#E2E8F0"/>
      <path d="M74 82 L66 108 L80 100 Z" fill="#E2E8F0"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="14" rx="5" fill="#BA825D"/>
      <!-- Ears -->
      <circle cx="37" cy="55" r="5" fill="#BA825D"/>
      <circle cx="83" cy="55" r="5" fill="#BA825D"/>
      <!-- Head -->
      <rect x="38" y="30" width="44" height="48" rx="20" fill="#C9916B"/>
      <!-- Hair Front -->
      <path d="M37 47 C38 29 49 24 60 24 C71 24 82 29 83 47 C75 37 68 34 60 35 C52 34 45 37 37 47 Z" fill="#241E1D"/>
      <!-- Sleek Glasses -->
      <rect x="41" y="48" width="16" height="11" rx="5" fill="#E0F2FE" fill-opacity="0.45" stroke="#0F766E" stroke-width="2.4"/>
      <rect x="63" y="48" width="16" height="11" rx="5" fill="#E0F2FE" fill-opacity="0.45" stroke="#0F766E" stroke-width="2.4"/>
      <line x1="57" y1="53" x2="63" y2="53" stroke="#0F766E" stroke-width="2.2"/>
      <!-- Eyes -->
      <circle cx="49" cy="53.5" r="2.4" fill="#1E293B"/>
      <circle cx="71" cy="53.5" r="2.4" fill="#1E293B"/>
      <!-- Smile -->
      <path d="M54 65 Q60 70 66 65" fill="none" stroke="#633522" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'athlete',
    label: 'Runner',
    svg: `
      <rect width="120" height="120" fill="#FCE3D2"/>
      <circle cx="24" cy="92" r="22" fill="#F5CBB0" opacity="0.7"/>
      <!-- High Ponytail -->
      <path d="M76 30 C92 26 98 44 92 64 C85 55 82 44 76 38 Z" fill="#2D1D16"/>
      <!-- Track Jacket -->
      <path d="M18 122 C20 92 38 82 60 82 C82 82 100 92 102 122 Z" fill="#D97706"/>
      <path d="M54 83 L66 83 L66 122 L54 122 Z" fill="#1E3A2F"/>
      <line x1="60" y1="83" x2="60" y2="122" stroke="#FEF3C7" stroke-width="2"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="15" rx="6" fill="#A06B49"/>
      <!-- Ears -->
      <circle cx="37" cy="55" r="5" fill="#A06B49"/>
      <circle cx="83" cy="55" r="5" fill="#A06B49"/>
      <!-- Head -->
      <rect x="38" y="29" width="44" height="49" rx="21" fill="#B27854"/>
      <!-- Hair Top -->
      <path d="M37 44 C37 26 48 21 60 21 C72 21 83 26 83 44 Z" fill="#2D1D16"/>
      <!-- Sporty Headband -->
      <path d="M36 40 Q60 35 84 40 L84 47 Q60 42 36 47 Z" fill="#1E3A2F"/>
      <path d="M36 43 Q60 38 84 43" fill="none" stroke="#FCD34D" stroke-width="2"/>
      <!-- Eyes -->
      <circle cx="49" cy="54" r="2.7" fill="#1A120E"/>
      <circle cx="71" cy="54" r="2.7" fill="#1A120E"/>
      <!-- Bright Smile -->
      <path d="M52 63 Q60 71 68 63 Z" fill="#FFFFFF"/>
    `,
  },
  {
    id: 'bookworm',
    label: 'Bookworm',
    svg: `
      <rect width="120" height="120" fill="#E6E1F2"/>
      <circle cx="94" cy="26" r="20" fill="#D2C9E8" opacity="0.75"/>
      <!-- Olive Cardigan -->
      <path d="M18 122 C20 93 38 83 60 83 C82 83 100 93 102 122 Z" fill="#4D6B4B"/>
      <path d="M47 83 L60 105 L73 83 Z" fill="#FBF7EE"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="14" rx="5" fill="#EBBF9E"/>
      <!-- Hair Back -->
      <path d="M31 54 C30 28 44 20 60 20 C76 20 90 28 89 54 L88 68 L32 68 Z" fill="#7C4327"/>
      <!-- Ears -->
      <circle cx="36" cy="55" r="5" fill="#EBBF9E"/>
      <circle cx="84" cy="55" r="5" fill="#EBBF9E"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="48" rx="21" fill="#F6CCA9"/>
      <!-- Side-parted Auburn Hair -->
      <path d="M36 48 C37 26 52 21 66 22 C79 23 85 32 84 48 C77 37 64 33 48 36 C42 38 38 43 36 48 Z" fill="#7C4327"/>
      <!-- Subtle Freckles -->
      <circle cx="44" cy="59" r="1.2" fill="#B87654"/>
      <circle cx="48" cy="61" r="1.2" fill="#B87654"/>
      <circle cx="72" cy="61" r="1.2" fill="#B87654"/>
      <circle cx="76" cy="59" r="1.2" fill="#B87654"/>
      <!-- Eyes & Smile -->
      <circle cx="49" cy="53" r="2.7" fill="#2A1E1A"/>
      <circle cx="71" cy="53" r="2.7" fill="#2A1E1A"/>
      <path d="M54 65 Q60 69.5 66 65" fill="none" stroke="#8C4D38" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'explorer',
    label: 'Traveler',
    svg: `
      <rect width="120" height="120" fill="#F5E5D0"/>
      <circle cx="94" cy="94" r="24" fill="#E7CEB0" opacity="0.75"/>
      <!-- Canvas Jacket -->
      <path d="M17 122 C20 92 38 82 60 82 C82 82 100 92 103 122 Z" fill="#8C5830"/>
      <path d="M47 83 L73 83 L69 122 L51 122 Z" fill="#234237"/>
      <path d="M44 83 L52 102 L40 99 Z" fill="#A66D3E"/>
      <path d="M76 83 L68 102 L80 99 Z" fill="#A66D3E"/>
      <!-- Neck -->
      <rect x="52" y="72" width="16" height="15" rx="6" fill="#C48B63"/>
      <!-- Ears -->
      <circle cx="36" cy="55" r="5.5" fill="#C48B63"/>
      <circle cx="84" cy="55" r="5.5" fill="#C48B63"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="48" rx="20" fill="#D49A71"/>
      <!-- Textured Hair -->
      <path d="M35 46 C35 24 47 18 60 18 C73 18 85 24 85 46 C78 36 70 33 60 33 C50 33 42 36 35 46 Z" fill="#231D1A"/>
      <!-- Sunglasses Perched on Head -->
      <rect x="41" y="25" width="16" height="9" rx="4" fill="#1C1917" stroke="#EAB308" stroke-width="1.6"/>
      <rect x="63" y="25" width="16" height="9" rx="4" fill="#1C1917" stroke="#EAB308" stroke-width="1.6"/>
      <line x1="57" y1="29" x2="63" y2="29" stroke="#EAB308" stroke-width="2"/>
      <!-- Eyes & Warm Grin -->
      <circle cx="49" cy="54" r="2.8" fill="#1F1917"/>
      <circle cx="71" cy="54" r="2.8" fill="#1F1917"/>
      <path d="M53 64 Q60 70 67 64" fill="none" stroke="#663722" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
];

const RAW_TEACHER_AVATAR_SPECS: Array<{ id: string; label: string; svg: string }> = [
  {
    id: 'teacher_professor',
    label: 'Professor',
    svg: `
      <rect width="120" height="120" fill="#EAE4D8"/>
      <circle cx="96" cy="24" r="20" fill="#DCD2C0" opacity="0.8"/>
      <!-- Tweed Blazer & Shirt -->
      <path d="M16 122 C19 92 38 82 60 82 C82 82 101 92 104 122 Z" fill="#5D493A"/>
      <path d="M46 82 L60 112 L74 82 Z" fill="#F8F4EC"/>
      <path d="M40 84 L51 112 L43 122 L33 96 Z" fill="#4A382B"/>
      <path d="M80 84 L69 112 L77 122 L87 96 Z" fill="#4A382B"/>
      <!-- Burgundy Bowtie -->
      <path d="M51 87 L60 91 L51 95 Z" fill="#8E2B36"/>
      <path d="M69 87 L60 91 L69 95 Z" fill="#8E2B36"/>
      <circle cx="60" cy="91" r="2.6" fill="#6F1F28"/>
      <!-- Neck -->
      <rect x="52" y="71" width="16" height="14" rx="6" fill="#E3B694"/>
      <!-- Ears -->
      <circle cx="36" cy="54" r="5.5" fill="#E3B694"/>
      <circle cx="84" cy="54" r="5.5" fill="#E3B694"/>
      <!-- Head -->
      <rect x="37" y="29" width="46" height="48" rx="20" fill="#F0C6A5"/>
      <!-- Distinguished Silver-Streaked Hair -->
      <path d="M35 48 C34 24 46 18 60 18 C74 18 86 24 85 48 C81 36 74 30 60 30 C46 30 39 36 35 48 Z" fill="#6D7278"/>
      <path d="M42 25 Q60 20 77 26" fill="none" stroke="#B7BEC6" stroke-width="3" stroke-linecap="round"/>
      <!-- Neat Beard & Mustache -->
      <path d="M41 62 C41 75 50 79 60 79 C70 79 79 75 79 62 C74 68 68 70 60 70 C52 70 46 68 41 62 Z" fill="#6D7278"/>
      <path d="M51 62 Q60 59 69 62" fill="none" stroke="#595E64" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Round Academic Glasses -->
      <circle cx="49" cy="52" r="7.5" fill="#FFFFFF" fill-opacity="0.28" stroke="#3B2E26" stroke-width="2.1"/>
      <circle cx="71" cy="52" r="7.5" fill="#FFFFFF" fill-opacity="0.28" stroke="#3B2E26" stroke-width="2.1"/>
      <line x1="56.5" y1="52" x2="63.5" y2="52" stroke="#3B2E26" stroke-width="2"/>
      <!-- Eyes & Warm Smile -->
      <circle cx="49" cy="52" r="2.4" fill="#231D1A"/>
      <circle cx="71" cy="52" r="2.4" fill="#231D1A"/>
      <path d="M55 66 Q60 69.5 65 66" fill="none" stroke="#F0C6A5" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_mentor',
    label: 'Mentor',
    svg: `
      <rect width="120" height="120" fill="#DDECE4"/>
      <circle cx="24" cy="26" r="20" fill="#C6DFD2" opacity="0.8"/>
      <!-- Classic Bun -->
      <circle cx="60" cy="18" r="12" fill="#2D231F"/>
      <path d="M50 22 Q60 15 70 22" fill="none" stroke="#D9A441" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Emerald Cardigan & Cream Blouse -->
      <path d="M18 122 C21 92 38 82 60 82 C82 82 99 92 102 122 Z" fill="#1E4D3D"/>
      <path d="M47 83 L73 83 L67 122 L53 122 Z" fill="#FDF8EE"/>
      <!-- Pearl Necklace -->
      <circle cx="49" cy="87" r="2.3" fill="#FFFDF8"/>
      <circle cx="54.5" cy="90" r="2.3" fill="#FFFDF8"/>
      <circle cx="60" cy="91" r="2.4" fill="#FFFDF8"/>
      <circle cx="65.5" cy="90" r="2.3" fill="#FFFDF8"/>
      <circle cx="71" cy="87" r="2.3" fill="#FFFDF8"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="13" rx="5" fill="#B57B56"/>
      <!-- Ears & Studs -->
      <circle cx="36" cy="55" r="5" fill="#B57B56"/>
      <circle cx="84" cy="55" r="5" fill="#B57B56"/>
      <circle cx="36" cy="59" r="1.8" fill="#F3D078"/>
      <circle cx="84" cy="59" r="1.8" fill="#F3D078"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="47" rx="21" fill="#C68A63"/>
      <!-- Swept Hair -->
      <path d="M35 50 C35 27 46 21 60 21 C74 21 85 27 85 50 C78 36 69 32 60 33 C51 32 42 36 35 50 Z" fill="#2D231F"/>
      <!-- Brows, Eyes & Kind Smile -->
      <path d="M44 47 Q49 44.5 54 47" fill="none" stroke="#2D231F" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M66 47 Q71 44.5 76 47" fill="none" stroke="#2D231F" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="49" cy="53" r="2.6" fill="#221915"/>
      <circle cx="71" cy="53" r="2.6" fill="#221915"/>
      <circle cx="43" cy="60" r="3.5" fill="#D98377" opacity="0.35"/>
      <circle cx="77" cy="60" r="3.5" fill="#D98377" opacity="0.35"/>
      <path d="M53 64 Q60 70 67 64" fill="none" stroke="#6E3524" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_math',
    label: 'Math Prof',
    svg: `
      <rect width="120" height="120" fill="#E3EAF4"/>
      <circle cx="96" cy="96" r="22" fill="#CEDBEF" opacity="0.8"/>
      <!-- Sweater Vest & Collared Shirt -->
      <path d="M17 122 C20 92 38 82 60 82 C82 82 100 92 103 122 Z" fill="#2B4570"/>
      <path d="M47 82 L60 98 L73 82 Z" fill="#FFFFFF"/>
      <path d="M56 89 L64 89 L62 108 L58 108 Z" fill="#B84A39"/>
      <!-- Neck -->
      <rect x="52" y="71" width="16" height="14" rx="6" fill="#C9926A"/>
      <!-- Ears -->
      <circle cx="36" cy="54" r="5.5" fill="#C9926A"/>
      <circle cx="84" cy="54" r="5.5" fill="#C9926A"/>
      <!-- Head -->
      <rect x="37" y="29" width="46" height="48" rx="19" fill="#D9A279"/>
      <!-- Neatly Parted Hair -->
      <path d="M36 47 C36 25 48 19 61 19 C75 19 85 26 84 47 C79 35 71 31 58 31 C48 31 41 36 36 47 Z" fill="#272424"/>
      <!-- Rectangular Glasses -->
      <rect x="41" y="46" width="16" height="11" rx="3" fill="#FFFFFF" fill-opacity="0.3" stroke="#1E293B" stroke-width="2.1"/>
      <rect x="63" y="46" width="16" height="11" rx="3" fill="#FFFFFF" fill-opacity="0.3" stroke="#1E293B" stroke-width="2.1"/>
      <line x1="57" y1="51" x2="63" y2="51" stroke="#1E293B" stroke-width="2"/>
      <!-- Eyes, Mustache & Smile -->
      <circle cx="49" cy="51.5" r="2.4" fill="#1F1917"/>
      <circle cx="71" cy="51.5" r="2.4" fill="#1F1917"/>
      <path d="M50 62 Q60 58.5 70 62" fill="none" stroke="#272424" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M55 67 Q60 70.5 65 67" fill="none" stroke="#7A442B" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_science',
    label: 'Science',
    svg: `
      <rect width="120" height="120" fill="#DDF0EF"/>
      <circle cx="24" cy="96" r="22" fill="#C2E3E1" opacity="0.8"/>
      <!-- White Lab Coat & Teal Shirt -->
      <path d="M16 122 C19 92 38 82 60 82 C82 82 101 92 104 122 Z" fill="#FAFBF9"/>
      <path d="M47 83 L73 83 L67 122 L53 122 Z" fill="#1D6F72"/>
      <path d="M44 83 L54 114 L46 122 L38 96 Z" fill="#E6ECEB"/>
      <path d="M76 83 L66 114 L74 122 L82 96 Z" fill="#E6ECEB"/>
      <!-- Pocket Pen Detail -->
      <rect x="75" y="104" width="10" height="3" rx="1" fill="#CBD5E1"/>
      <line x1="78" y1="98" x2="78" y2="104" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>
      <!-- Hair Back -->
      <path d="M31 54 C30 28 43 20 60 20 C77 20 90 28 89 54 L90 74 L30 74 Z" fill="#3B251B"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="13" rx="5" fill="#E7BC9B"/>
      <!-- Ears -->
      <circle cx="36" cy="54" r="5" fill="#E7BC9B"/>
      <circle cx="84" cy="54" r="5" fill="#E7BC9B"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="47" rx="21" fill="#F4C9A8"/>
      <!-- Swept Bangs -->
      <path d="M36 48 C37 26 49 21 63 22 C77 23 84 32 84 48 C77 36 65 32 49 36 C42 38 38 43 36 48 Z" fill="#3B251B"/>
      <!-- Sleek Glasses -->
      <rect x="41" y="47" width="16" height="11" rx="5" fill="#FFFFFF" fill-opacity="0.35" stroke="#1D6F72" stroke-width="2"/>
      <rect x="63" y="47" width="16" height="11" rx="5" fill="#FFFFFF" fill-opacity="0.35" stroke="#1D6F72" stroke-width="2"/>
      <line x1="57" y1="52" x2="63" y2="52" stroke="#1D6F72" stroke-width="2"/>
      <!-- Eyes & Bright Smile -->
      <circle cx="49" cy="52.5" r="2.4" fill="#231D1A"/>
      <circle cx="71" cy="52.5" r="2.4" fill="#231D1A"/>
      <path d="M53 64 Q60 70 67 64" fill="none" stroke="#8C4838" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_literature',
    label: 'Literature',
    svg: `
      <rect width="120" height="120" fill="#F5E9D6"/>
      <circle cx="95" cy="26" r="21" fill="#E9D6B9" opacity="0.8"/>
      <!-- Hair Back (Shoulder Waves) -->
      <path d="M29 56 C28 28 42 19 60 19 C78 19 92 28 91 56 L92 84 L28 84 Z" fill="#6E3B25"/>
      <!-- Forest Sweater -->
      <path d="M18 122 C21 92 38 82 60 82 C82 82 99 92 102 122 Z" fill="#28463B"/>
      <!-- Warm Mustard Scarf -->
      <path d="M40 82 Q60 95 80 82 L76 96 Q60 104 44 96 Z" fill="#D49535"/>
      <path d="M62 92 L74 92 L72 122 L60 122 Z" fill="#C28326"/>
      <!-- Neck -->
      <rect x="53" y="71" width="14" height="13" rx="5" fill="#EBBF9E"/>
      <!-- Ears -->
      <circle cx="36" cy="54" r="5" fill="#EBBF9E"/>
      <circle cx="84" cy="54" r="5" fill="#EBBF9E"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="47" rx="21" fill="#F7CEAE"/>
      <!-- Side-swept Auburn Hair -->
      <path d="M36 48 C37 26 51 20 65 22 C79 23 84 33 84 48 C76 35 64 32 48 36 C41 38 38 43 36 48 Z" fill="#6E3B25"/>
      <!-- Tortoiseshell Round Glasses -->
      <circle cx="49" cy="53" r="7.2" fill="#FFFFFF" fill-opacity="0.25" stroke="#7A4422" stroke-width="2.1"/>
      <circle cx="71" cy="53" r="7.2" fill="#FFFFFF" fill-opacity="0.25" stroke="#7A4422" stroke-width="2.1"/>
      <line x1="56.2" y1="53" x2="63.8" y2="53" stroke="#7A4422" stroke-width="2"/>
      <!-- Eyes & Gentle Smile -->
      <circle cx="49" cy="53" r="2.4" fill="#2A1E1A"/>
      <circle cx="71" cy="53" r="2.4" fill="#2A1E1A"/>
      <circle cx="43" cy="60" r="3.4" fill="#E39589" opacity="0.4"/>
      <circle cx="77" cy="60" r="3.4" fill="#E39589" opacity="0.4"/>
      <path d="M54 65 Q60 69.5 66 65" fill="none" stroke="#8C4A3B" stroke-width="2.3" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_coach',
    label: 'Coach',
    svg: `
      <rect width="120" height="120" fill="#F4E2DB"/>
      <circle cx="24" cy="26" r="21" fill="#E7CDC2" opacity="0.8"/>
      <!-- Athletic Collared Polo -->
      <path d="M16 122 C19 91 38 82 60 82 C82 82 101 91 104 122 Z" fill="#1E3A2F"/>
      <path d="M46 82 L60 95 L74 82 L69 98 L60 93 L51 98 Z" fill="#C8533B"/>
      <!-- Whistle Lanyard -->
      <path d="M49 84 L59 109 L71 84" fill="none" stroke="#EAB308" stroke-width="2.2"/>
      <rect x="55" y="108" width="9" height="6" rx="3" fill="#CBD5E1"/>
      <circle cx="62" cy="111" r="2" fill="#94A3B8"/>
      <!-- Neck -->
      <rect x="51" y="71" width="18" height="14" rx="6" fill="#8A573B"/>
      <!-- Ears -->
      <circle cx="36" cy="55" r="5.5" fill="#8A573B"/>
      <circle cx="84" cy="55" r="5.5" fill="#8A573B"/>
      <!-- Head -->
      <rect x="37" y="30" width="46" height="47" rx="19" fill="#9B6446"/>
      <!-- Short Cropped Hair -->
      <path d="M36 45 C36 25 47 20 60 20 C73 20 84 25 84 45 C78 36 70 33 60 33 C50 33 42 36 36 45 Z" fill="#1F1917"/>
      <!-- Eyes, Brows & Energetic Grin -->
      <path d="M43 47 L54 46" stroke="#1F1917" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M66 46 L77 47" stroke="#1F1917" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="49" cy="53" r="2.7" fill="#1A1412"/>
      <circle cx="71" cy="53" r="2.7" fill="#1A1412"/>
      <path d="M51 63 Q60 72 69 63 Z" fill="#FFFDF9"/>
      <path d="M51 63 Q60 72 69 63" fill="none" stroke="#4D2A1A" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_principal',
    label: 'Principal',
    svg: `
      <rect width="120" height="120" fill="#E6E7EC"/>
      <circle cx="96" cy="24" r="20" fill="#D5D7E0" opacity="0.8"/>
      <!-- Tailored Charcoal Blazer -->
      <path d="M16 122 C19 92 38 82 60 82 C82 82 101 92 104 122 Z" fill="#2A303B"/>
      <path d="M47 82 L60 112 L73 82 Z" fill="#FFFFFF"/>
      <!-- Gold Tie & Lapel Pin -->
      <path d="M56 85 L64 85 L62.5 112 L60 116 L57.5 112 Z" fill="#C9922B"/>
      <circle cx="76" cy="101" r="2.6" fill="#EAB308"/>
      <!-- Neck -->
      <rect x="52" y="71" width="16" height="14" rx="6" fill="#D6A683"/>
      <!-- Ears -->
      <circle cx="36" cy="54" r="5.5" fill="#D6A683"/>
      <circle cx="84" cy="54" r="5.5" fill="#D6A683"/>
      <!-- Head -->
      <rect x="37" y="29" width="46" height="48" rx="20" fill="#E7B996"/>
      <!-- Swept Silver Hair -->
      <path d="M35 47 C35 23 47 17 61 17 C75 17 85 24 85 47 C79 34 70 30 58 31 C47 32 40 37 35 47 Z" fill="#A6ADB8"/>
      <path d="M43 24 Q60 19 77 25" fill="none" stroke="#DCE1E8" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Brows, Eyes & Composed Smile -->
      <path d="M44 47 Q49 45 54 47" fill="none" stroke="#68707D" stroke-width="2" stroke-linecap="round"/>
      <path d="M66 47 Q71 45 76 47" fill="none" stroke="#68707D" stroke-width="2" stroke-linecap="round"/>
      <circle cx="49" cy="53" r="2.6" fill="#231D1A"/>
      <circle cx="71" cy="53" r="2.6" fill="#231D1A"/>
      <path d="M53 65 Q60 69.5 67 65" fill="none" stroke="#7E4C35" stroke-width="2.3" stroke-linecap="round"/>
    `,
  },
  {
    id: 'teacher_arts',
    label: 'Arts',
    svg: `
      <rect width="120" height="120" fill="#EFE4F3"/>
      <circle cx="24" cy="94" r="22" fill="#DFCCE8" opacity="0.8"/>
      <!-- Terracotta Jacket & Teal Scarf -->
      <path d="M17 122 C20 92 38 82 60 82 C82 82 100 92 103 122 Z" fill="#B6553E"/>
      <path d="M42 82 Q60 95 78 82 L73 96 Q60 103 47 96 Z" fill="#1F6D6E"/>
      <circle cx="53" cy="92" r="1.8" fill="#F3D078"/>
      <circle cx="60" cy="95" r="1.8" fill="#F3D078"/>
      <circle cx="67" cy="92" r="1.8" fill="#F3D078"/>
      <!-- Curly Hair Back -->
      <circle cx="34" cy="52" r="11" fill="#2A1D1B"/>
      <circle cx="86" cy="52" r="11" fill="#2A1D1B"/>
      <circle cx="33" cy="65" r="9" fill="#2A1D1B"/>
      <circle cx="87" cy="65" r="9" fill="#2A1D1B"/>
      <!-- Neck -->
      <rect x="53" y="72" width="14" height="13" rx="5" fill="#A26B49"/>
      <!-- Ears -->
      <circle cx="37" cy="55" r="5" fill="#A26B49"/>
      <circle cx="83" cy="55" r="5" fill="#A26B49"/>
      <!-- Head -->
      <rect x="37" y="31" width="46" height="46" rx="21" fill="#B47A56"/>
      <!-- Artistic Tilted Beret -->
      <path d="M31 36 C33 17 53 12 72 17 C85 20 90 28 86 35 C72 31 48 31 31 36 Z" fill="#3B2B59"/>
      <path d="M58 14 L60 10" stroke="#3B2B59" stroke-width="3" stroke-linecap="round"/>
      <!-- Eyes & Expressive Smile -->
      <circle cx="49" cy="53" r="2.7" fill="#1E1715"/>
      <circle cx="71" cy="53" r="2.7" fill="#1E1715"/>
      <circle cx="43" cy="60" r="3.4" fill="#D98377" opacity="0.35"/>
      <circle cx="77" cy="60" r="3.4" fill="#D98377" opacity="0.35"/>
      <path d="M53 64 Q60 70.5 67 64" fill="none" stroke="#5A2B1D" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
];

export const STUDENT_AVATAR_PRESETS: StudentAvatarPreset[] = RAW_AVATAR_SPECS.map((spec) => ({
  id: spec.id,
  key: `${AVATAR_PREFIX}${spec.id}`,
  label: spec.label,
  dataUri: toSvgDataUri(spec.svg),
}));

export const TEACHER_AVATAR_PRESETS: StudentAvatarPreset[] = RAW_TEACHER_AVATAR_SPECS.map((spec) => ({
  id: spec.id,
  key: `${AVATAR_PREFIX}${spec.id}`,
  label: spec.label,
  dataUri: toSvgDataUri(spec.svg),
}));

const PRESET_BY_KEY = new Map<string, StudentAvatarPreset>(
  [...STUDENT_AVATAR_PRESETS, ...TEACHER_AVATAR_PRESETS].map((preset) => [preset.key, preset])
);

export function isPresetAvatar(photoUrl?: string): boolean {
  return Boolean(photoUrl && PRESET_BY_KEY.has(photoUrl));
}

export function getPresetAvatar(photoUrl?: string): StudentAvatarPreset | undefined {
  if (!photoUrl) return undefined;
  return PRESET_BY_KEY.get(photoUrl);
}

/**
 * Resolves either a stored 2D avatar preset key (e.g. "avatar:scholar", "avatar:teacher_professor")
 * or a custom uploaded photo URL/data URI into an image `src`.
 */
export function resolveAvatarSrc(photoUrl?: string): string | undefined {
  if (!photoUrl) return undefined;
  const preset = PRESET_BY_KEY.get(photoUrl);
  return preset ? preset.dataUri : photoUrl;
}
