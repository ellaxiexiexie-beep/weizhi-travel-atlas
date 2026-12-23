import { chapters, getScene, memoryMoments } from "../data";
import { ArrowUpRightIcon } from "./Icons";

interface MomentsSectionProps {
  onOpenSource: (sceneId: string) => void;
}

export function MomentsSection({ onOpenSource }: MomentsSectionProps) {
  return (
    <section className="section moments" id="moments" aria-labelledby="moments-title">
      <div className="section-heading section-heading--split">
        <div>
          <p className="section-index">01 / 名场面</p>
          <h2 id="moments-title">先记住这些瞬间</h2>
        </div>
        <p>
          只收录节目已经公开、能够溯源的内容。
          不把想象写成行程，也不把关键词扩写成没发生过的故事。
        </p>
      </div>

      <div className="moments-grid">
        {memoryMoments.map((moment, index) => {
          const scene = getScene(moment.sceneId);
          const chapter = chapters.find((item) => item.id === scene.chapterId);

          return (
            <article className="moment" key={moment.sceneId}>
              <div className="moment__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="moment__body">
                <p className="moment__place">
                  {chapter?.name}
                  <span>{chapter?.englishName}</span>
                </p>
                <h3>{moment.note}</h3>
                <p className="moment__scene">{scene.title}</p>
                <div className="moment__footer">
                  <span>{scene.episodeLabel}</span>
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => onOpenSource(scene.id)}
                    aria-haspopup="dialog"
                    aria-label={`查看${scene.title}的来源`}
                  >
                    查看来源
                    <ArrowUpRightIcon size={16} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
