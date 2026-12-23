import { chapters } from "../data";
import { ArrowUpRightIcon, BookmarkIcon } from "./Icons";
import { GuestSilhouette } from "./GuestSilhouette";

interface ChaptersSectionProps {
  bookmarks: Set<string>;
  onOpenSource: (sceneId: string) => void;
  onToggleScene: (sceneId: string) => void;
}

export function ChaptersSection({
  bookmarks,
  onOpenSource,
  onToggleScene,
}: ChaptersSectionProps) {
  return (
    <section className="chapters" aria-labelledby="chapters-title">
      <div className="section chapters__heading">
        <p className="section-index">04 / 沿途收录</p>
        <div className="chapters__heading-row">
          <h2 id="chapters-title">
            带得走的，
            <br />
            只有节目说过的。
          </h2>
          <p>
            每一页把能够核验的场景收好，把还在等待正片的部分留白。
            “已公开”与“待更新”清楚分开，收藏时也不会把想象带走。
          </p>
        </div>
      </div>

      <div className="chapter-list">
        {chapters.map((chapter, chapterIndex) => (
          <article
            className="chapter"
            id={`chapter-${chapter.id}`}
            key={chapter.id}
          >
            <header className="chapter__header">
              <span className="chapter__number" aria-hidden="true">
                {chapter.order}
              </span>
              <div className="chapter__title">
                <p className="chapter__english">{chapter.englishName}</p>
                <h3>{chapter.name}</h3>
              </div>
              <p className="chapter__route-label">{chapter.routeLabel}</p>
            </header>

            <div className="chapter__body">
              <figure className="chapter__media">
                <img
                  src={chapter.image}
                  alt={chapter.imageAlt}
                  loading={chapterIndex === 0 ? "eager" : "lazy"}
                  width="1200"
                  height="800"
                />
                <span className="chapter__image-wash" aria-hidden="true" />
                <div className="chapter__silhouette" aria-hidden="true">
                  <GuestSilhouette
                    variant={chapter.silhouette}
                    label={`${chapter.name}段的同行者抽象意境群像`}
                  />
                </div>
                <figcaption>
                  <span>同行者抽象群像</span>
                  <span>路线意境图 · 非节目实拍</span>
                </figcaption>
              </figure>

              <div className="chapter__content">
                <div className="chapter__intro-block">
                  <p>{chapter.intro}</p>
                  <div className="chapter__stats" aria-label="本站场景状态">
                    <span>{chapter.journeyLabel}</span>
                    <span>{chapter.episodeLabel ?? "期数尚未逐条公开"}</span>
                    <span>
                      已公开{" "}
                      <strong>
                        {
                          chapter.scenes.filter(
                            (scene) => scene.evidenceStatus === "confirmed",
                          ).length
                        }
                      </strong>
                    </span>
                    <span>
                      待更新{" "}
                      <strong>
                        {
                          chapter.scenes.filter(
                            (scene) => scene.evidenceStatus === "pending",
                          ).length
                        }
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="scene-list">
                  {chapter.scenes.map((scene) => {
                    const isSaved = bookmarks.has(scene.id);
                    const isConfirmed = scene.evidenceStatus === "confirmed";

                    return (
                      <article
                        className={`scene ${isConfirmed ? "scene--confirmed" : "scene--pending"}`}
                        key={scene.id}
                      >
                        <div className="scene__topline">
                          <span className="scene__status">
                            <i aria-hidden="true" />
                            {isConfirmed ? "节目已公开" : "等正片更新"}
                          </span>
                          {scene.episodeLabel && (
                            <span className="scene__episode">
                              {scene.episodeLabel}
                            </span>
                          )}
                          <button
                            className={`bookmark-button ${isSaved ? "is-saved" : ""}`}
                            type="button"
                            onClick={() => onToggleScene(scene.id)}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved
                                ? `取消收藏：${scene.title}`
                                : `收藏场景：${scene.title}`
                            }
                          >
                            <BookmarkIcon size={18} />
                          </button>
                        </div>
                        <h4>{scene.title}</h4>
                        <p>{scene.description}</p>
                        {isConfirmed ? (
                          <button
                            className="source-link"
                            type="button"
                            onClick={() => onOpenSource(scene.id)}
                            aria-haspopup="dialog"
                          >
                            核验公开来源
                            <ArrowUpRightIcon size={15} />
                          </button>
                        ) : (
                          <div className="pending-rule" aria-label="内容待更新">
                            <span>待正片释出</span>
                            <i />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
