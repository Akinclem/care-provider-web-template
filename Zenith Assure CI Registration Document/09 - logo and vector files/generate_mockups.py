"""Generate branded uniform and vehicle mockup SVGs with embedded transparent logo."""

import base64
from pathlib import Path

SCRIPT_DIR = Path(__file__).parent
LOGO_PATH = SCRIPT_DIR / "zenith_assure_care_group_logo_transparent.png"
OUTPUT_DIR = SCRIPT_DIR / "mockups"

# Zenith brand colors
TEAL = "#008B8B"
TEAL_DARK = "#006D6D"
TEAL_LIGHT = "#00AAAA"
NAVY = "#1a2744"
WHITE = "#FFFFFF"
GREY = "#3a3a3a"


def get_logo_data_uri() -> str:
    b64 = base64.b64encode(LOGO_PATH.read_bytes()).decode()
    return f"data:image/png;base64,{b64}"


def create_scrub_uniform_svg(logo_uri: str) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="0 0 800 1000" width="800" height="1000">
  <defs>
    <linearGradient id="scrubGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{TEAL}"/>
      <stop offset="100%" stop-color="{TEAL_DARK}"/>
    </linearGradient>
    <linearGradient id="scrubPantsGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{TEAL_DARK}"/>
      <stop offset="100%" stop-color="#005858"/>
    </linearGradient>
    <filter id="shadow1" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="2" dy="3" stdDeviation="4" flood-opacity="0.15"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="1000" fill="#f5f5f5" rx="20"/>
  <text x="400" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="{NAVY}">ZENITH ASSURE CARE GROUP</text>
  <text x="400" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="{GREY}">Medical Scrub Uniform</text>

  <g filter="url(#shadow1)" transform="translate(400, 500)">
    <!-- SCRUB TOP -->
    <g transform="translate(-200, -380)">
      <!-- Body -->
      <path d="M120,0 L130,-10 Q200,-50 270,-10 L280,0 L310,60 L290,65 L275,30 L275,250 L125,250 L125,30 L110,65 L90,60 Z"
            fill="url(#scrubGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- V-Neck -->
      <path d="M155,0 L200,55 L245,0" fill="none" stroke="{TEAL_DARK}" stroke-width="2"/>
      <path d="M155,0 L200,50 L245,0 L245,-5 Q200,-25 155,-5 Z" fill="#e0f7f7" opacity="0.3"/>
      <!-- Left sleeve -->
      <path d="M120,0 L60,35 L75,80 L125,45 Z" fill="url(#scrubGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Right sleeve -->
      <path d="M280,0 L340,35 L325,80 L275,45 Z" fill="url(#scrubGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Chest pocket -->
      <rect x="140" y="80" width="50" height="45" rx="3" fill="{TEAL_DARK}" opacity="0.3" stroke="{TEAL_DARK}" stroke-width="1"/>
      <!-- Logo on chest (left side) -->
      <image href="{logo_uri}" x="225" y="70" width="65" height="55" opacity="0.95"/>
      <!-- Stitching lines -->
      <line x1="200" y1="55" x2="200" y2="250" stroke="{TEAL_DARK}" stroke-width="0.5" stroke-dasharray="4,4" opacity="0.3"/>
    </g>

    <!-- SCRUB PANTS -->
    <g transform="translate(-200, -120)">
      <!-- Waistband -->
      <rect x="115" y="0" width="170" height="20" rx="3" fill="{TEAL_DARK}" stroke="#005050" stroke-width="1"/>
      <!-- Drawstring -->
      <path d="M185,10 Q200,18 215,10" fill="none" stroke="{TEAL_LIGHT}" stroke-width="1.5"/>
      <circle cx="185" cy="10" r="2" fill="{TEAL_LIGHT}"/>
      <circle cx="215" cy="10" r="2" fill="{TEAL_LIGHT}"/>
      <!-- Left leg -->
      <path d="M115,20 L105,340 L180,340 L195,20 Z" fill="url(#scrubPantsGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Right leg -->
      <path d="M205,20 L220,340 L295,340 L285,20 Z" fill="url(#scrubPantsGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Center seam -->
      <line x1="200" y1="20" x2="200" y2="100" stroke="#005050" stroke-width="1" opacity="0.5"/>
      <!-- Cargo pocket -->
      <rect x="230" y="120" width="45" height="55" rx="3" fill="{TEAL_DARK}" opacity="0.25" stroke="{TEAL_DARK}" stroke-width="1"/>
      <line x1="230" y1="135" x2="275" y2="135" stroke="{TEAL_DARK}" stroke-width="0.8" opacity="0.4"/>
    </g>
  </g>

  <!-- Label -->
  <rect x="250" y="940" width="300" height="35" rx="17" fill="{TEAL}" opacity="0.9"/>
  <text x="400" y="963" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold">HEALTHCARE PROFESSIONAL</text>
</svg>'''


def create_polo_shirt_svg(logo_uri: str) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="0 0 800 900" width="800" height="900">
  <defs>
    <linearGradient id="poloGrad" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="{TEAL}"/>
      <stop offset="100%" stop-color="{TEAL_DARK}"/>
    </linearGradient>
    <filter id="shadow2" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="2" dy="3" stdDeviation="4" flood-opacity="0.15"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="900" fill="#f5f5f5" rx="20"/>
  <text x="400" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="{NAVY}">ZENITH ASSURE CARE GROUP</text>
  <text x="400" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="{GREY}">Branded Polo Shirt</text>

  <g filter="url(#shadow2)" transform="translate(400, 480)">
    <g transform="translate(-220, -350)">
      <!-- Body -->
      <path d="M135,50 L135,420 L305,420 L305,50"
            fill="url(#poloGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>

      <!-- Shoulders & collar area -->
      <path d="M135,50 Q145,20 170,5 L190,-10 Q220,-25 220,-25 Q220,-25 250,-10 L270,5 Q295,20 305,50"
            fill="url(#poloGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>

      <!-- Collar -->
      <path d="M170,5 Q180,-5 195,-10 L220,-20 L245,-10 Q260,-5 270,5 L255,25 Q240,15 220,10 Q200,15 185,25 Z"
            fill="{TEAL_DARK}" stroke="#005050" stroke-width="1.5"/>
      <!-- Collar fold -->
      <path d="M185,25 Q200,18 220,15 Q240,18 255,25 L250,30 Q235,22 220,20 Q205,22 190,30 Z"
            fill="{TEAL}" opacity="0.7"/>

      <!-- Button placket -->
      <rect x="215" y="10" width="10" height="100" rx="2" fill="{TEAL_DARK}" opacity="0.3"/>
      <circle cx="220" cy="30" r="3" fill="white" opacity="0.6"/>
      <circle cx="220" cy="55" r="3" fill="white" opacity="0.6"/>
      <circle cx="220" cy="80" r="3" fill="white" opacity="0.6"/>

      <!-- Left sleeve -->
      <path d="M135,50 L55,95 L75,170 L135,130 Z"
            fill="url(#poloGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Sleeve hem -->
      <path d="M75,170 L135,130 L135,140 L80,178 Z" fill="{TEAL_DARK}" opacity="0.3"/>

      <!-- Right sleeve -->
      <path d="M305,50 L385,95 L365,170 L305,130 Z"
            fill="url(#poloGrad)" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <!-- Sleeve hem -->
      <path d="M365,170 L305,130 L305,140 L360,178 Z" fill="{TEAL_DARK}" opacity="0.3"/>

      <!-- Bottom hem -->
      <rect x="135" y="410" width="170" height="12" rx="2" fill="{TEAL_DARK}" opacity="0.25"/>
      <!-- Side slits -->
      <line x1="135" y1="380" x2="135" y2="420" stroke="{TEAL_DARK}" stroke-width="1.5"/>
      <line x1="305" y1="380" x2="305" y2="420" stroke="{TEAL_DARK}" stroke-width="1.5"/>

      <!-- Logo on left chest -->
      <image href="{logo_uri}" x="140" y="60" width="70" height="59" opacity="0.95"/>

      <!-- Back text indicator -->
      <text x="220" y="300" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="white" opacity="0.5">FRONT VIEW</text>
    </g>
  </g>

  <!-- Label -->
  <rect x="250" y="845" width="300" height="35" rx="17" fill="{TEAL}" opacity="0.9"/>
  <text x="400" y="868" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold">STAFF POLO SHIRT</text>
</svg>'''


def create_jumper_svg(logo_uri: str) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="0 0 800 900" width="800" height="900">
  <defs>
    <linearGradient id="jumperGrad" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="{NAVY}"/>
      <stop offset="100%" stop-color="#0f1a30"/>
    </linearGradient>
    <linearGradient id="ribGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f1a30"/>
      <stop offset="100%" stop-color="#0a1220"/>
    </linearGradient>
    <filter id="shadow3" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="2" dy="3" stdDeviation="4" flood-opacity="0.15"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="900" fill="#f5f5f5" rx="20"/>
  <text x="400" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="{NAVY}">ZENITH ASSURE CARE GROUP</text>
  <text x="400" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="{GREY}">Branded Jumper / Sweatshirt</text>

  <g filter="url(#shadow3)" transform="translate(400, 480)">
    <g transform="translate(-230, -350)">
      <!-- Body -->
      <path d="M130,70 L130,430 L330,430 L330,70"
            fill="url(#jumperGrad)" stroke="#0f1a30" stroke-width="1.5"/>

      <!-- Shoulders -->
      <path d="M130,70 Q150,30 180,10 Q210,-10 230,-15 Q250,-10 280,10 Q310,30 330,70"
            fill="url(#jumperGrad)" stroke="#0f1a30" stroke-width="1.5"/>

      <!-- Crew neck -->
      <ellipse cx="230" cy="-5" rx="50" ry="18" fill="#0f1a30" stroke="#0a1220" stroke-width="1.5"/>
      <!-- Ribbed neck detail -->
      <ellipse cx="230" cy="-5" rx="45" ry="14" fill="none" stroke="#1a2744" stroke-width="1" opacity="0.5"/>
      <ellipse cx="230" cy="-5" rx="40" ry="10" fill="none" stroke="#1a2744" stroke-width="0.5" opacity="0.3"/>

      <!-- Left sleeve (long) -->
      <path d="M130,70 L30,120 L15,330 L60,335 L80,160 L130,130 Z"
            fill="url(#jumperGrad)" stroke="#0f1a30" stroke-width="1.5"/>
      <!-- Left cuff -->
      <rect x="15" y="325" width="50" height="18" rx="3" fill="url(#ribGrad)" stroke="#0a1220" stroke-width="1"/>
      <!-- Cuff ribbing -->
      <line x1="20" y1="330" x2="60" y2="330" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="20" y1="334" x2="60" y2="334" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="20" y1="338" x2="60" y2="338" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>

      <!-- Right sleeve (long) -->
      <path d="M330,70 L430,120 L445,330 L400,335 L380,160 L330,130 Z"
            fill="url(#jumperGrad)" stroke="#0f1a30" stroke-width="1.5"/>
      <!-- Right cuff -->
      <rect x="395" y="325" width="50" height="18" rx="3" fill="url(#ribGrad)" stroke="#0a1220" stroke-width="1"/>
      <!-- Cuff ribbing -->
      <line x1="400" y1="330" x2="440" y2="330" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="400" y1="334" x2="440" y2="334" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="400" y1="338" x2="440" y2="338" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>

      <!-- Bottom ribbing -->
      <rect x="130" y="425" width="200" height="18" rx="3" fill="url(#ribGrad)" stroke="#0a1220" stroke-width="1"/>
      <line x1="135" y1="430" x2="325" y2="430" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="135" y1="434" x2="325" y2="434" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>
      <line x1="135" y1="438" x2="325" y2="438" stroke="#1a2744" stroke-width="0.5" opacity="0.4"/>

      <!-- LOGO - centered on chest -->
      <image href="{logo_uri}" x="155" y="60" width="150" height="127" opacity="0.95"/>

      <!-- Subtle body seam -->
      <line x1="230" y1="20" x2="230" y2="430" stroke="#0f1a30" stroke-width="0.5" stroke-dasharray="6,6" opacity="0.2"/>
    </g>
  </g>

  <!-- Label -->
  <rect x="250" y="845" width="300" height="35" rx="17" fill="{NAVY}" opacity="0.9"/>
  <text x="400" y="868" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold">STAFF JUMPER / SWEATSHIRT</text>
</svg>'''


def create_car_svg(logo_uri: str) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     viewBox="0 0 1200 700" width="1200" height="700">
  <defs>
    <linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{TEAL_LIGHT}"/>
      <stop offset="40%" stop-color="{TEAL}"/>
      <stop offset="100%" stop-color="{TEAL_DARK}"/>
    </linearGradient>
    <linearGradient id="carRoof" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#00BBBB"/>
      <stop offset="100%" stop-color="{TEAL}"/>
    </linearGradient>
    <linearGradient id="windowGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#b8e4f0"/>
      <stop offset="100%" stop-color="#6cb8d0"/>
    </linearGradient>
    <linearGradient id="wheelGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#444"/>
      <stop offset="100%" stop-color="#1a1a1a"/>
    </linearGradient>
    <filter id="carShadow">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-opacity="0.2"/>
    </filter>
    <filter id="gloss">
      <feGaussianBlur stdDeviation="2"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="700" fill="#f0f0f0" rx="20"/>
  <text x="600" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="{NAVY}">ZENITH ASSURE CARE GROUP</text>
  <text x="600" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="{GREY}">MG ZS / MG5 Mini SUV — Branded Vehicle Wrap</text>

  <!-- Ground / road -->
  <rect x="0" y="560" width="1200" height="140" fill="#d0d0d0" rx="0"/>
  <rect x="0" y="560" width="1200" height="3" fill="#aaa"/>

  <g filter="url(#carShadow)" transform="translate(100, 80)">
    <!-- === MG ZS-style SUV Side Profile === -->

    <!-- Main body lower -->
    <path d="M120,380 L120,330 Q120,300 140,290 L830,290 Q860,290 870,310 L880,380 Z"
          fill="url(#carBody)" stroke="{TEAL_DARK}" stroke-width="2"/>

    <!-- Main body upper / cabin -->
    <path d="M200,290 L250,170 Q260,150 280,145 L450,135 L680,135 Q710,135 725,150 L790,250 Q800,270 810,290 Z"
          fill="url(#carBody)" stroke="{TEAL_DARK}" stroke-width="2"/>

    <!-- Roof -->
    <path d="M268,155 L450,140 L680,140 Q700,140 710,150 L725,165"
          fill="none" stroke="{TEAL_LIGHT}" stroke-width="3" opacity="0.5"/>

    <!-- Roof rails -->
    <rect x="310" y="130" width="340" height="5" rx="2.5" fill="#ccc" stroke="#999" stroke-width="0.5"/>

    <!-- Front windshield -->
    <path d="M260,172 L295,155 L455,142 L455,275 L215,280 Z"
          fill="url(#windowGrad)" stroke="{TEAL_DARK}" stroke-width="1.5" opacity="0.85"/>

    <!-- B-pillar -->
    <rect x="453" y="142" width="12" height="148" fill="{TEAL_DARK}" opacity="0.7"/>

    <!-- Rear side window -->
    <path d="M467,145 L670,145 Q690,145 700,160 L745,260 L467,275 Z"
          fill="url(#windowGrad)" stroke="{TEAL_DARK}" stroke-width="1.5" opacity="0.85"/>

    <!-- C-pillar -->
    <path d="M700,160 L745,260 L760,265 L780,275 L790,260 L745,165 Z"
          fill="url(#carBody)" stroke="{TEAL_DARK}" stroke-width="1" opacity="0.9"/>

    <!-- Door line -->
    <line x1="460" y1="155" x2="460" y2="380" stroke="{TEAL_DARK}" stroke-width="1.5" opacity="0.5"/>

    <!-- Front door handle -->
    <rect x="370" y="270" width="35" height="8" rx="4" fill="#ccc" opacity="0.7"/>

    <!-- Rear door handle -->
    <rect x="580" y="270" width="35" height="8" rx="4" fill="#ccc" opacity="0.7"/>

    <!-- Wheel arches -->
    <path d="M180,380 Q180,310 240,300 Q300,310 300,380" fill="#2a2a2a" stroke="#1a1a1a" stroke-width="2"/>
    <path d="M700,380 Q700,310 760,300 Q820,310 820,380" fill="#2a2a2a" stroke="#1a1a1a" stroke-width="2"/>

    <!-- Front wheel -->
    <circle cx="240" cy="380" r="48" fill="url(#wheelGrad)" stroke="#111" stroke-width="3"/>
    <circle cx="240" cy="380" r="35" fill="#333" stroke="#555" stroke-width="1"/>
    <circle cx="240" cy="380" r="18" fill="#666"/>
    <circle cx="240" cy="380" r="8" fill="#888"/>
    <!-- Spokes -->
    <g stroke="#777" stroke-width="2" opacity="0.6">
      <line x1="240" y1="362" x2="240" y2="345"/>
      <line x1="257" y1="372" x2="268" y2="360"/>
      <line x1="257" y1="388" x2="268" y2="400"/>
      <line x1="240" y1="398" x2="240" y2="415"/>
      <line x1="223" y1="388" x2="212" y2="400"/>
      <line x1="223" y1="372" x2="212" y2="360"/>
    </g>

    <!-- Rear wheel -->
    <circle cx="760" cy="380" r="48" fill="url(#wheelGrad)" stroke="#111" stroke-width="3"/>
    <circle cx="760" cy="380" r="35" fill="#333" stroke="#555" stroke-width="1"/>
    <circle cx="760" cy="380" r="18" fill="#666"/>
    <circle cx="760" cy="380" r="8" fill="#888"/>
    <!-- Spokes -->
    <g stroke="#777" stroke-width="2" opacity="0.6">
      <line x1="760" y1="362" x2="760" y2="345"/>
      <line x1="777" y1="372" x2="788" y2="360"/>
      <line x1="777" y1="388" x2="788" y2="400"/>
      <line x1="760" y1="398" x2="760" y2="415"/>
      <line x1="743" y1="388" x2="732" y2="400"/>
      <line x1="743" y1="372" x2="732" y2="360"/>
    </g>

    <!-- Headlight -->
    <path d="M140,300 L175,295 L175,340 L140,350 Z" fill="#fff8e0" stroke="#ddd" stroke-width="1" opacity="0.9"/>
    <path d="M145,305 L170,300 L170,335 L145,342 Z" fill="#fffbe6" opacity="0.6"/>

    <!-- Tail light -->
    <path d="M850,300 L870,305 L870,350 L850,355 Z" fill="#ff3333" stroke="#cc0000" stroke-width="1" opacity="0.9"/>

    <!-- Front bumper -->
    <path d="M120,360 L120,395 Q120,405 130,405 L310,405 Q315,405 315,400 L315,380"
          fill="#2a2a2a" stroke="#1a1a1a" stroke-width="1"/>

    <!-- Rear bumper -->
    <path d="M690,380 L690,405 Q690,410 700,410 L870,410 Q880,410 880,400 L880,360"
          fill="#2a2a2a" stroke="#1a1a1a" stroke-width="1"/>

    <!-- Front grille -->
    <rect x="125" y="310" width="18" height="40" rx="3" fill="#1a1a1a"/>
    <line x1="128" y1="320" x2="140" y2="320" stroke="#444" stroke-width="1"/>
    <line x1="128" y1="330" x2="140" y2="330" stroke="#444" stroke-width="1"/>
    <line x1="128" y1="340" x2="140" y2="340" stroke="#444" stroke-width="1"/>

    <!-- Side skirt / trim -->
    <rect x="300" y="375" width="400" height="8" rx="2" fill="{TEAL_DARK}" opacity="0.6"/>

    <!-- Body highlight / gloss line -->
    <path d="M150,320 L850,310" stroke="white" stroke-width="1.5" opacity="0.15"/>

    <!-- ===== LOGO on door ===== -->
    <image href="{logo_uri}" x="310" y="295" width="120" height="68" opacity="0.95"/>

    <!-- Company text on body -->
    <text x="500" y="355" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold" letter-spacing="2">ZENITH ASSURE CARE GROUP</text>
    <text x="500" y="372" font-family="Arial, sans-serif" font-size="10" fill="white" opacity="0.8" letter-spacing="1">Professional Care Services</text>

    <!-- Website on rear -->
    <text x="720" y="355" font-family="Arial, sans-serif" font-size="9" fill="white" opacity="0.7">zenithassure.co.uk</text>

    <!-- Side mirror -->
    <ellipse cx="195" cy="240" rx="15" ry="10" fill="{TEAL_DARK}" stroke="#005050" stroke-width="1"/>
    <line x1="195" y1="250" x2="210" y2="275" stroke="{TEAL_DARK}" stroke-width="2"/>
  </g>

  <!-- Labels -->
  <rect x="350" y="645" width="500" height="35" rx="17" fill="{TEAL}" opacity="0.9"/>
  <text x="600" y="668" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="white" font-weight="bold">MG ZS / MG5 MINI SUV — BRANDED VEHICLE</text>
</svg>'''


def main():
    OUTPUT_DIR.mkdir(exist_ok=True)
    logo_uri = get_logo_data_uri()
    print("Logo loaded and encoded.")

    items = [
        ("scrub_uniform.svg", create_scrub_uniform_svg),
        ("polo_shirt.svg", create_polo_shirt_svg),
        ("jumper_sweatshirt.svg", create_jumper_svg),
        ("mg_suv_car_design.svg", create_car_svg),
    ]

    for filename, generator in items:
        svg = generator(logo_uri)
        out = OUTPUT_DIR / filename
        out.write_text(svg, encoding="utf-8")
        print(f"Created: {out}")

    print(f"\nAll 4 mockups saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
