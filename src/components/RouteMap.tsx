import { chapters } from "../data";
import { ArrowUpRightIcon, CompassIcon } from "./Icons";

interface RouteMapProps {
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
}

export function RouteMap({
  selectedChapterId,
  onSelectChapter,
}: RouteMapProps) {
  const selected =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0];

  return (
    <section className="route-section" id="route" aria-labelledby="route-title">
      <div className="route-section__inner">
        <div className="section-heading section-heading--light">
          <p className="section-index">02 / 公开路线</p>
          <h2 id="route-title">把四站，连成一条线</h2>
          <p>
            路线示意图只呈现节目公开的四站顺序。
            点选站名，看这一段已经确认了什么，又还在等什么。
          </p>
        </div>

        <div className="route-layout">
          <div className="route-canvas" aria-label="节目路线交互示意图">
            <div className="route-canvas__meta">
              <span>从河西走廊，走向藏东南</span>
              <span>路线手稿 · 非精确地图</span>
            </div>
            <CompassIcon className="route-canvas__compass" />
            <svg
              className="route-canvas__topography"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M-30 92c126-78 228 21 341-25s196-79 340-12 212-8 380 65" />
              <path d="M-40 159c133-66 244 30 365-9s209-64 332-4 218 7 376 72" />
              <path d="M-20 333c129-83 248 8 383-34s234-52 355 26 182 37 317 13" />
              <path d="M-20 414c145-75 245 2 365-28s231-42 348 34 205 7 334-4" />
              <path d="M121 505c-23-80 13-136 92-182s110-88 90-167-17-122 52-185" />
              <path d="M755 528c-49-98-25-160 43-226s86-121 52-206-18-108 26-143" />
            </svg>
            <svg
              className="route-canvas__path"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="route-path-shadow"
                d="M165 347C245 334 310 241 430 215c100-22 171-26 258-60 85-34 137-21 197 120"
              />
              <path
                className="route-path-line"
                d="M165 347C245 334 310 241 430 215c100-22 171-26 258-60 85-34 137-21 197 120"
              />
            </svg>

            {chapters.map((chapter) => {
              const isSelected = chapter.id === selected.id;
              return (
                <button
                  className={`route-stop route-stop--${chapter.id} ${isSelected ? "is-selected" : ""}`}
                  key={chapter.id}
                  type="button"
                  style={{
                    left: `${chapter.mapPosition.x}%`,
                    top: `${chapter.mapPosition.y}%`,
                  }}
                  aria-pressed={isSelected}
                  onClick={() => onSelectChapter(chapter.id)}
                >
                  <span className="route-stop__dot" />
                  <span className="route-stop__label">
                    <small>{chapter.order}</small>
                    {chapter.name}
                  </span>
                </button>
              );
            })}

            <span className="route-canvas__direction">河西 → 高原</span>
          </div>

          <aside
            className="route-detail"
            key={selected.id}
            aria-live="polite"
          >
            <p className="route-detail__count">
              <span>{selected.order}</span> / 04
            </p>
            <p className="route-detail__en">{selected.englishName}</p>
            <h3>{selected.name}</h3>
            <p className="route-detail__label">{selected.routeLabel}</p>
            <p>{selected.intro}</p>
            <div className="route-detail__stats">
              <span>{selected.journeyLabel}</span>
              {selected.episodeLabel && <span>{selected.episodeLabel}</span>}
              <span>{selected.evidenceLabel}</span>
            </div>
            <a className="button button--light" href="#journal">
              看这一站的故事
              <ArrowUpRightIcon />
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
