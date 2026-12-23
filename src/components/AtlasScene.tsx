import { useId, useMemo } from "react";
import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import type { FeatureCollection, Geometry } from "geojson";
import type { AtlasSceneId } from "../lib/scene";

interface AtlasSceneProps {
  scene: AtlasSceneId;
  className?: string;
  seed?: string;
  focus?: {
    lat: number;
    lng: number;
  };
}

interface AtlasTopology {
  objects: {
    countries: Parameters<typeof feature>[1];
  };
}

interface Star {
  x: number;
  y: number;
  r: number;
  opacity: number;
}

const topology = worldAtlas as unknown as AtlasTopology;
const countries = feature(
  worldAtlas as never,
  topology.objects.countries,
) as unknown as FeatureCollection<Geometry>;
const globeProjection = geoOrthographic()
  .rotate([-18, -12])
  .translate([1110, 500])
  .scale(308);
const globePath = geoPath(globeProjection);
const globeOutline = globePath({ type: "Sphere" } as never) || "";
const globeLand = globePath(countries) || "";
const globeGraticule = globePath(geoGraticule10()) || "";

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeStars(seed: string): Star[] {
  let state = hashString(seed);
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  return Array.from({ length: 54 }, () => ({
    x: 70 + random() * 1460,
    y: 55 + random() * 540,
    r: 0.45 + random() * 1.35,
    opacity: 0.12 + random() * 0.5,
  }));
}

function StarField({ stars }: { stars: Star[] }) {
  return (
    <g className="atlas-scene__stars">
      {stars.map((star, index) => (
        <circle
          className="atlas-scene__star"
          cx={star.x}
          cy={star.y}
          fill="#f6eedf"
          key={`${star.x}-${star.y}`}
          opacity={star.opacity}
          r={star.r}
          style={{ animationDelay: `${(index % 8) * -0.8}s` }}
        />
      ))}
    </g>
  );
}

function WorldMapScene({
  prefix,
  focus,
}: {
  prefix: string;
  focus?: AtlasSceneProps["focus"];
}) {
  const focusPoint = focus
    ? globeProjection([focus.lng, focus.lat])
    : null;

  return (
    <g className="scene-world-map">
      <g className="scene-world-map__orbits">
        <ellipse cx="1110" cy="502" rx="520" ry="194" />
        <ellipse
          cx="1110"
          cy="502"
          rx="455"
          ry="312"
          transform="rotate(-16 1110 502)"
        />
        <ellipse
          cx="1110"
          cy="502"
          rx="614"
          ry="286"
          transform="rotate(22 1110 502)"
        />
      </g>
      <g
        className="scene-world-map__globe"
        clipPath={`url(#${prefix}-globe-clip)`}
      >
        <circle
          className="scene-world-map__sphere"
          cx="1110"
          cy="500"
          r="308"
        />
        <path className="scene-world-map__graticule" d={globeGraticule} />
        <path className="scene-world-map__land" d={globeLand} />
        <path className="scene-world-map__rim" d={globeOutline} />
      </g>
      <g className="scene-world-map__axis">
        <path d="M760 175L1450 790" />
        <path d="M1465 190L775 810" />
        <circle cx="1110" cy="500" r="331" />
        <circle cx="1110" cy="500" r="363" />
      </g>
      {focusPoint && (
        <g
          className="scene-world-map__focus"
          transform={`translate(${focusPoint[0]} ${focusPoint[1]})`}
        >
          <circle className="scene-world-map__focus-ring" r="21" />
          <circle className="scene-world-map__focus-dot" r="3.8" />
        </g>
      )}
      <g className="scene-world-map__beacons">
        <circle cx="934" cy="366" r="2.4" />
        <circle cx="1244" cy="422" r="2" />
        <circle cx="1176" cy="650" r="2.2" />
        <circle cx="884" cy="570" r="1.6" />
      </g>
    </g>
  );
}

function WorldCruiseScene() {
  return (
    <g className="scene-world-cruise">
      <g className="scene-world-cruise__horizon">
        <circle cx="1110" cy="475" r="280" />
        <circle cx="1110" cy="475" r="321" />
        <ellipse cx="1110" cy="478" rx="535" ry="165" />
        <path d="M575 478H1645" />
      </g>
      <g className="scene-world-cruise__routes">
        <path d="M150 712C389 530 598 402 866 351S1292 338 1518 532" />
        <path d="M69 801C356 601 696 527 1024 554S1377 657 1588 750" />
        <path d="M275 298C604 404 841 278 1109 204S1435 221 1542 374" />
      </g>
      <g className="scene-world-cruise__ports">
        <g transform="translate(201 688)">
          <circle r="24" />
          <circle r="4" />
        </g>
        <g transform="translate(1391 524)">
          <circle r="17" />
          <circle r="3" />
        </g>
        <g transform="translate(1116 205)">
          <circle r="12" />
          <circle r="2.5" />
        </g>
      </g>
      <g className="scene-world-cruise__compass">
        <circle cx="1350" cy="760" r="92" />
        <circle cx="1350" cy="760" r="69" />
        <path d="M1350 838V682M1272 760H1428M1295 705L1405 815M1405 705L1295 815" />
        <path d="M1350 682L1361 750L1428 760L1361 770L1350 838L1339 770L1272 760L1339 750Z" />
      </g>
      <g className="scene-world-cruise__vessel" transform="translate(824 359)">
        <path d="M-36 8Q0 21 38 8L28 19Q1 28-25 15Z" />
        <path d="M0-47V8M0-42L-26-6H0M2-38L25-8H2" />
      </g>
    </g>
  );
}

function MountainScene({
  farGradient,
  nearGradient,
}: {
  farGradient: string;
  nearGradient: string;
}) {
  return (
    <g className="scene-mountains">
      <g className="scene-mountains__moon">
        <circle cx="1235" cy="223" r="145" />
        <circle cx="1235" cy="223" r="68" />
      </g>
      <g className="scene-mountains__range scene-mountains__range--far">
        <path
          d="M-80 758L87 603L204 666L382 430L492 530L614 390L721 508L850 337L977 512L1112 414L1231 552L1384 365L1539 570L1680 486V1050H-80Z"
          fill={farGradient}
        />
        <path d="M382 430L431 508L482 492L525 548M850 337L894 438L943 424L986 516M1384 365L1423 454L1471 437L1515 515M614 390L653 471L695 454L734 506" />
      </g>
      <g className="scene-mountains__range scene-mountains__range--mid">
        <path
          d="M-130 840L45 694L153 744L338 526L440 617L588 473L706 621L827 451L961 644L1090 501L1213 647L1368 495L1499 651L1685 573V1060H-130Z"
          fill={farGradient}
        />
        <path d="M338 526L381 603L430 582L472 633M827 451L868 543L916 524L959 626M1090 501L1127 586L1173 570L1210 642" />
      </g>
      <g className="scene-mountains__contours">
        <path d="M-80 705C176 659 343 724 520 681S862 614 1059 685s307 50 677-29" />
        <path d="M-92 739C170 692 340 758 522 714S870 648 1067 719s312 51 681-28" />
        <path d="M-100 774C164 726 337 793 526 748S881 684 1079 754s315 49 680-25" />
        <path d="M-110 811C158 762 334 830 531 783S894 721 1093 790s317 46 674-23" />
        <path d="M-114 851C157 801 337 870 540 822S907 761 1108 829s316 43 661-21" />
      </g>
      <g className="scene-mountains__range scene-mountains__range--near">
        <path
          d="M-140 1015L30 843L166 902L344 726L478 849L612 690L752 858L879 735L1025 894L1178 736L1322 884L1488 754L1685 910V1080H-140Z"
          fill={nearGradient}
        />
      </g>
      <g className="scene-mountains__mist">
        <ellipse cx="377" cy="681" rx="430" ry="60" />
        <ellipse cx="1180" cy="771" rx="498" ry="72" />
      </g>
    </g>
  );
}

function LakeScene({ waterGradient }: { waterGradient: string }) {
  return (
    <g className="scene-lake">
      <g className="scene-lake__moon">
        <circle cx="1198" cy="213" r="125" />
        <circle cx="1198" cy="213" r="56" />
      </g>
      <path
        className="scene-lake__mountains scene-lake__mountains--far"
        d="M-100 564L74 488L201 524L348 373L451 474L598 304L745 489L879 393L1018 518L1174 336L1309 496L1451 386L1600 523L1690 473V570H-100Z"
      />
      <path
        className="scene-lake__mountains scene-lake__mountains--near"
        d="M-100 583L92 513L254 551L425 430L551 534L707 456L842 559L1005 451L1158 560L1318 469L1491 557L1662 500V586H-100Z"
      />
      <rect
        className="scene-lake__water-wash"
        x="-100"
        y="548"
        width="1800"
        height="470"
        fill={waterGradient}
      />
      <g className="scene-lake__reflection">
        <path d="M-100 586L74 510L201 546L348 395L451 496L598 326L745 511L879 415L1018 540L1174 358L1309 518L1451 408L1600 545V732H-100Z" />
        <path d="M-100 605L92 535L254 573L425 452L551 556L707 478L842 581L1005 473L1158 582L1318 491L1491 579L1662 522V758H-100Z" />
      </g>
      <g className="scene-lake__surface">
        <ellipse cx="800" cy="648" rx="780" ry="91" />
        <ellipse cx="800" cy="733" rx="650" ry="57" />
        <ellipse cx="800" cy="819" rx="820" ry="78" />
        <path d="M-80 670C178 632 324 667 512 641s357-35 558-7 329 24 633-17" />
        <path d="M-104 716C177 680 331 714 530 688s369-29 566-2 330 23 613-18" />
        <path d="M-92 802C166 760 349 796 547 770s350-30 555-1 315 23 604-21" />
        <path d="M-88 864C191 821 378 859 580 831s351-29 551 1 313 22 590-20" />
      </g>
      <g className="scene-lake__island" transform="translate(1336 560)">
        <path d="M-55 24Q-12-2 52 21Q10 40-55 24Z" />
        <path d="M-8 22V-36M-8-24L24-5M-9-12L-38 4" />
      </g>
      <g className="scene-lake__ripples">
        <ellipse cx="1198" cy="630" rx="58" ry="8" />
        <ellipse cx="1198" cy="675" rx="105" ry="12" />
        <ellipse cx="1198" cy="726" rx="162" ry="17" />
      </g>
    </g>
  );
}

function OceanScene({ waterGradient }: { waterGradient: string }) {
  return (
    <g className="scene-ocean">
      <g className="scene-ocean__moon">
        <circle cx="1190" cy="208" r="158" />
        <circle cx="1190" cy="208" r="67" />
      </g>
      <g className="scene-ocean__horizon">
        <path d="M-80 501H1680" />
        <path d="M70 515C334 499 516 522 767 505s455-15 759 2" />
      </g>
      <rect
        className="scene-ocean__water-wash"
        x="-80"
        y="492"
        width="1760"
        height="530"
        fill={waterGradient}
      />
      <g className="scene-ocean__swells">
        <path d="M-80 573C177 526 357 585 573 547S941 491 1145 552s339 39 615-17" />
        <path d="M-80 636C175 588 362 649 584 610S958 554 1167 614s327 39 597-19" />
        <path d="M-80 709C167 655 365 720 594 678S981 622 1193 681s319 38 578-21" />
        <path d="M-80 794C161 735 371 803 604 758S998 703 1217 759s309 35 554-24" />
        <path d="M-80 890C155 826 378 898 618 848S1018 794 1244 849s299 32 536-25" />
      </g>
      <g className="scene-ocean__currents">
        <path d="M723 1006C537 855 570 700 774 642S1148 608 1243 739s-30 256-206 291" />
        <path d="M764 986C610 860 641 729 806 684S1116 656 1193 758s-28 208-168 240" />
        <path d="M807 964C683 865 707 761 839 727S1084 706 1143 783s-22 161-131 190" />
      </g>
      <g className="scene-ocean__distant-vessel" transform="translate(485 493)">
        <path d="M-27 4Q0 14 29 4L21 13Q0 19-19 10Z" />
        <path d="M0-35V4M0-31L-19-5H0M2-28L19-6H2" />
      </g>
    </g>
  );
}

function SailboatScene({ waterGradient }: { waterGradient: string }) {
  return (
    <g className="scene-sailboat">
      <g className="scene-sailboat__moon">
        <circle cx="1132" cy="214" r="176" />
        <circle cx="1132" cy="214" r="77" />
      </g>
      <path className="scene-sailboat__horizon" d="M-80 465H1680" />
      <rect
        className="scene-sailboat__water-wash"
        x="-80"
        y="458"
        width="1760"
        height="556"
        fill={waterGradient}
      />
      <g className="scene-sailboat__wake">
        <path d="M-80 610C168 568 365 622 578 586S954 534 1168 592s348 31 612-21" />
        <path d="M-80 681C150 634 368 696 593 654S980 603 1204 659s327 28 580-28" />
        <path d="M-80 765C143 713 374 778 607 732S1006 682 1233 736s310 25 550-32" />
        <path d="M-80 859C132 803 379 869 621 820S1029 772 1260 825s301 22 538-35" />
      </g>
      <g
        className="scene-sailboat__boat-position"
        transform="translate(1116 500) scale(0.24)"
      >
        <g className="scene-sailboat__boat">
          <path
            className="scene-sailboat__sail scene-sailboat__sail--back"
            d="M-5-219C-82-153-119-73-90 2H-5Z"
          />
          <path
            className="scene-sailboat__sail scene-sailboat__sail--front"
            d="M9-185C77-126 92-49 62 2H9Z"
          />
          <path className="scene-sailboat__mast" d="M0-236V16" />
          <path className="scene-sailboat__boom" d="M-4 2H76" />
          <path
            className="scene-sailboat__hull"
            d="M-129 5Q-4 54 141 3L111 38Q-8 75-91 30Z"
          />
          <path className="scene-sailboat__rail" d="M-125 4Q-8 34 137 2" />
          <path
            className="scene-sailboat__pennant"
            d="M1-237L49-222L1-207Z"
          />
        </g>
      </g>
      <g className="scene-sailboat__ripples">
        <ellipse cx="1018" cy="583" rx="186" ry="23" />
        <ellipse cx="1018" cy="622" rx="276" ry="35" />
        <ellipse cx="1018" cy="678" rx="384" ry="48" />
      </g>
      <g className="scene-sailboat__compass">
        <circle cx="347" cy="765" r="91" />
        <circle cx="347" cy="765" r="61" />
        <path d="M347 841V689M271 765H423M293 711L401 819M401 711L293 819" />
      </g>
    </g>
  );
}

export function AtlasScene({
  scene,
  className = "",
  seed = "weizhi",
  focus,
}: AtlasSceneProps) {
  const prefix = `atlas-scene-${useId().replace(/:/g, "")}`;
  const stars = useMemo(() => makeStars(`${scene}-${seed}`), [scene, seed]);

  return (
    <div
      className={`atlas-scene atlas-scene--${scene} ${className}`.trim()}
      data-scene={scene}
      aria-hidden="true"
    >
      <svg
        className="atlas-scene__svg"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <radialGradient id={`${prefix}-field`} cx="66%" cy="28%" r="82%">
            <stop offset="0%" stopColor="#2c6271" stopOpacity=".56" />
            <stop offset="44%" stopColor="#123f52" stopOpacity=".72" />
            <stop offset="100%" stopColor="#061923" stopOpacity=".96" />
          </radialGradient>
          <radialGradient id={`${prefix}-moon`}>
            <stop offset="0%" stopColor="#f6eedf" stopOpacity=".42" />
            <stop offset="27%" stopColor="#e3c78d" stopOpacity=".2" />
            <stop offset="100%" stopColor="#e3c78d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${prefix}-ridge-far`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8eafad" stopOpacity=".28" />
            <stop offset="55%" stopColor="#345c6c" stopOpacity=".18" />
            <stop offset="100%" stopColor="#102933" stopOpacity=".04" />
          </linearGradient>
          <linearGradient id={`${prefix}-ridge-near`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#153a49" stopOpacity=".42" />
            <stop offset="100%" stopColor="#05161f" stopOpacity=".94" />
          </linearGradient>
          <linearGradient id={`${prefix}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c6875" stopOpacity=".3" />
            <stop offset="52%" stopColor="#0b3243" stopOpacity=".44" />
            <stop offset="100%" stopColor="#04141d" stopOpacity=".9" />
          </linearGradient>
          <filter id={`${prefix}-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <clipPath id={`${prefix}-globe-clip`}>
            <circle cx="1110" cy="500" r="308" />
          </clipPath>
        </defs>
        <rect
          className="atlas-scene__field"
          width="1600"
          height="1000"
          fill={`url(#${prefix}-field)`}
        />
        <StarField stars={stars} />
        {scene === "world-map" && (
          <WorldMapScene prefix={prefix} focus={focus} />
        )}
        {scene === "world-cruise" && <WorldCruiseScene />}
        {scene === "mountains" && (
          <MountainScene
            farGradient={`url(#${prefix}-ridge-far)`}
            nearGradient={`url(#${prefix}-ridge-near)`}
          />
        )}
        {scene === "lake" && <LakeScene waterGradient={`url(#${prefix}-water)`} />}
        {scene === "ocean" && <OceanScene waterGradient={`url(#${prefix}-water)`} />}
        {scene === "sailboat" && (
          <SailboatScene waterGradient={`url(#${prefix}-water)`} />
        )}
        <circle
          className="atlas-scene__moon-glow"
          cx="1160"
          cy="215"
          r="300"
          fill={`url(#${prefix}-moon)`}
          filter={`url(#${prefix}-glow)`}
        />
      </svg>
      <div className="atlas-scene__mist" />
      <div className="atlas-scene__grain" />
      <div className="atlas-scene__vignette" />
    </div>
  );
}
