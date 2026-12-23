const routePoints = [
  {
    x: 116,
    y: 687,
    label: "张掖",
    detail: "ZHANGYE",
    number: "01",
  },
  {
    x: 431,
    y: 660,
    label: "拉萨",
    detail: "LHASA",
    number: "02",
  },
  {
    x: 786,
    y: 539,
    label: "波密",
    detail: "BOMÊ",
    number: "03",
  },
  {
    x: 1262,
    y: 592,
    label: "林芝",
    detail: "NYINGCHI",
    number: "04",
  },
];

const routePath =
  "M116 687C207 719 319 705 431 660C554 611 653 561 786 539C932 515 1101 529 1262 592";

export function HeroWash() {
  return (
    <svg
      className="splash-wash"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="chart-calm" cx="50%" cy="47%" r="58%">
          <stop offset="0%" stopColor="#14232b" stopOpacity="0.12" />
          <stop offset="56%" stopColor="#14232b" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#071119" stopOpacity="0.64" />
        </radialGradient>
        <linearGradient id="route-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ad936d" stopOpacity="0.22" />
          <stop offset="52%" stopColor="#e2c99d" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#ad936d" stopOpacity="0.18" />
        </linearGradient>
        <filter id="route-glow" x="-30%" y="-120%" width="160%" height="340%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter
          id="chart-weather"
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.006 0.012"
            numOctaves="3"
            seed="17"
            result="weather"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="weather"
            scale="17"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      <image
        className="splash-wash-art"
        href={`${import.meta.env.BASE_URL}images/hero-route-wash.webp`}
        x="0"
        y="0"
        width="1440"
        height="900"
        preserveAspectRatio="xMidYMid slice"
        filter="url(#chart-weather)"
      />

      <ellipse
        className="splash-wash-calm"
        cx="720"
        cy="446"
        rx="610"
        ry="345"
        fill="url(#chart-calm)"
      />

      <g className="splash-depth-lines" fill="none" stroke="#d7dfd8">
        <path d="M-60 216C216 160 385 226 575 184S934 102 1162 168s241 74 352 34" />
        <path d="M-42 246C229 190 398 257 588 216S948 135 1175 201s232 71 340 31" />
        <path d="M-26 279C237 228 412 293 603 252S961 171 1188 238s220 68 322 29" />
        <path d="M-70 756C190 692 404 748 614 711S1016 643 1271 705s175 48 272 27" />
        <path d="M-50 791C208 730 421 785 630 748S1028 680 1282 742s163 45 258 26" />
      </g>

      <g className="splash-route">
        <path
          d={routePath}
          fill="none"
          stroke="#efc98f"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.075"
          filter="url(#route-glow)"
        />
        <path
          d={routePath}
          fill="none"
          stroke="url(#route-sheen)"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeDasharray="2 10"
          opacity="0.58"
        />
        <path
          d="M104 679l-9 2M141 699l4 9M410 673l-6 11M455 648l9 5M766 551l-8-3M806 528l3-8M1239 607l-5-9M1283 585l2-8"
          fill="none"
          stroke="#f1d7ad"
          strokeWidth="0.65"
          strokeLinecap="round"
          opacity="0.2"
        />

        {routePoints.map(({ x, y, label, detail, number }, index) => (
          <g
            key={label}
            className="splash-route-point"
            data-stop={number}
            style={{ animationDelay: `${2.72 + index * 0.2}s` }}
          >
            <circle
              className="splash-route-point__halo"
              cx={x}
              cy={y}
              r={index === 2 ? 11 : 9}
              fill="none"
              stroke="#f0d5aa"
              strokeWidth="0.55"
              opacity="0.22"
            />
            <circle
              className="splash-route-point__core"
              cx={x}
              cy={y}
              r={index === 2 ? 3.9 : 3.2}
              fill="#f1d5a9"
              opacity="0.9"
            />
            <path
              d={`M${x + 13} ${y}H${x + 29}`}
              stroke="#f0d5aa"
              strokeWidth="0.55"
              opacity="0.34"
            />
            <text
              x={x + 36}
              y={y - 5}
              fill="#f0eadf"
              opacity="0.57"
              fontFamily="'Noto Serif SC Variable', 'Songti SC', serif"
              fontSize="13"
              fontWeight="350"
              letterSpacing="2"
            >
              {label}
            </text>
            <text
              x={x + 36}
              y={y + 11}
              fill="#e8e2d6"
              opacity="0.24"
              fontFamily="ui-monospace, monospace"
              fontSize="7.5"
              letterSpacing="1.6"
            >
              {number} / {detail}
            </text>
          </g>
        ))}
      </g>

      <g
        className="splash-wash-marks"
        fill="#efe8d7"
        fontFamily="ui-monospace, monospace"
      >
        <text x="48" y="62" opacity="0.3" fontSize="9" letterSpacing="2.2">
          THE FOUR-STOP ROUTE
        </text>
        <text x="48" y="81" opacity="0.14" fontSize="8" letterSpacing="1.8">
          HEXI CORRIDOR → NYINGCHI
        </text>
        <path
          d="M48 99H150M48 96V102M150 96V102"
          stroke="#efe8d7"
          strokeWidth="0.6"
          opacity="0.18"
        />

        <text
          x="1392"
          y="62"
          textAnchor="end"
          opacity="0.18"
          fontSize="9"
          letterSpacing="2.2"
        >
          SCENES FROM FOUR PLACES
        </text>
        <text
          x="1392"
          y="81"
          textAnchor="end"
          opacity="0.11"
          fontSize="8"
          letterSpacing="1.8"
        >
          ROUTE NOTES · 01—04
        </text>
        <path
          d="M1290 99H1392M1290 96V102M1392 96V102"
          stroke="#efe8d7"
          strokeWidth="0.6"
          opacity="0.15"
        />

        <g transform="translate(48 812)" opacity="0.12">
          <path
            d="M0 0H96M48-8V8M16-7V7M80-7V7"
            stroke="#efe8d7"
            strokeWidth="0.55"
          />
          <text x="0" y="25" fontSize="7" letterSpacing="1.5">
            ROUTE MAP · NOT TO SCALE
          </text>
        </g>

        <path
          d="M1392 794c-18-14-24-34-15-52 9-19 31-29 50-20 21 10 27 37 13 54-13 16-35 20-48 8-12-11-11-31 2-41 12-9 29-6 36 6 7 13 1 28-11 32"
          fill="none"
          stroke="#efe8d7"
          strokeWidth="0.65"
          opacity="0.1"
        />
        <text
          x="1392"
          y="823"
          textAnchor="end"
          fontSize="7"
          letterSpacing="1.5"
          opacity="0.68"
        >
          ROUTE IMAGERY · NOT PROGRAMME FOOTAGE
        </text>
      </g>
    </svg>
  );
}
