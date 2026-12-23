import { chapters } from "../data";
import { ArrowUpRightIcon } from "./Icons";
import { GuestSilhouette } from "./GuestSilhouette";

interface JourneySectionProps {
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onOpenSource: (sceneId: string) => void;
}

export function JourneySection({
  selectedChapterId,
  onSelectChapter,
  onOpenSource,
}: JourneySectionProps) {
  const selected =
    chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0];
  const firstConfirmedScene = selected.scenes.find(
    (scene) => scene.evidenceStatus === "confirmed",
  );

  return (
    <section className="journey" id="journal" aria-labelledby="journey-title">
      <header className="section journey__heading">
        <p className="section-index">03 / 四站路书</p>
        <div>
          <h2 id="journey-title">
            节目走到哪里，
            <br />
            故事就停在哪里。
          </h2>
          <p>
            一站一页。画面是路线意境，人物是同行者的抽象群像；
            地点、站序与期数只写节目已经公开的信息。
          </p>
        </div>
        <p className="journey__note">
          节目尚未公开逐日天数
          <br />
          因此以“第几站”记录，不虚构第几天
        </p>
      </header>

      <div className="section journey__layout">
        <nav className="journey-tabs" aria-label="切换节目行程站点">
          <p className="journey-tabs__label">STATIONS / 公开站序</p>
          <div className="journey-tabs__list">
            {chapters.map((chapter) => {
              const isSelected = chapter.id === selected.id;
              return (
                <button
                  className={`journey-tab ${isSelected ? "is-selected" : ""}`}
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectChapter(chapter.id)}
                  aria-pressed={isSelected}
                  aria-controls="journey-stage"
                >
                  <span className="journey-tab__number">{chapter.order}</span>
                  <span className="journey-tab__place">
                    <strong>{chapter.name}</strong>
                    <small>{chapter.journeyLabel}</small>
                  </span>
                  <span className="journey-tab__line" aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <p className="journey-tabs__note">
            站序来自节目公开路线
            <br />
            具体天数以正片为准
          </p>
        </nav>

        <article
          className="journey-stage"
          id="journey-stage"
          aria-live="polite"
        >
          <figure className="journey-stage__media" key={`${selected.id}-media`}>
            <img
              src={selected.image}
              alt={selected.imageAlt}
              width="1200"
              height="800"
              loading="lazy"
            />
            <span className="journey-stage__wash" aria-hidden="true" />
            <div className="journey-stage__silhouette" aria-hidden="true">
              <GuestSilhouette
                variant={selected.silhouette}
                label={`${selected.name}段的同行者抽象意境群像`}
              />
            </div>
            <div className="journey-stage__index" aria-hidden="true">
              <span>{selected.order}</span>
              <small>/ 04</small>
            </div>
            <div className="journey-stage__place">
              <p>{selected.englishName}</p>
              <h3>{selected.name}</h3>
            </div>
            <div className="journey-stage__visual-label">
              <span>同行者视角 · 路线意境</span>
              <strong>{selected.visualCue}</strong>
            </div>
            <figcaption>
              同行者抽象群像与路线意境图，非节目剧照或真实嘉宾肖像
            </figcaption>
          </figure>

          <div className="journey-stage__story" key={`${selected.id}-story`}>
            <div className="journey-stage__topline">
              <span>{selected.journeyLabel}</span>
              <span>{selected.episodeLabel ?? "期数尚未逐条公开"}</span>
            </div>

            <p className="journey-stage__route-label">{selected.routeLabel}</p>
            <h3>{selected.storyTitle}</h3>
            <p className="journey-stage__copy">{selected.story}</p>

            <ol className="journey-facts">
              {selected.storyFacts.map((fact, index) => (
                <li key={fact}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{fact}</p>
                </li>
              ))}
            </ol>

            <div className="journey-stage__footer">
              <p>{selected.timelineNote}</p>
              {firstConfirmedScene ? (
                <button
                  className="text-link"
                  type="button"
                  onClick={() => onOpenSource(firstConfirmedScene.id)}
                  aria-haspopup="dialog"
                >
                  核验这一站的公开信息
                  <ArrowUpRightIcon size={16} />
                </button>
              ) : (
                <span className="journey-stage__pending">等正片更新</span>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
