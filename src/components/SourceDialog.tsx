import { useEffect, useRef } from "react";
import { getScene, getSource } from "../data";
import { ArrowUpRightIcon, CloseIcon } from "./Icons";

interface SourceDialogProps {
  sceneId: string | null;
  onClose: () => void;
}

export function SourceDialog({ sceneId, onClose }: SourceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (sceneId && !dialog.open) {
      dialog.showModal();
    }

    if (!sceneId && dialog.open) {
      dialog.close();
    }
  }, [sceneId]);

  if (!sceneId) return null;

  const scene = getScene(sceneId);
  const sceneSources = scene.sourceIds
    .map((sourceId) => getSource(sourceId))
    .filter((source) => source !== undefined);

  const closeDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    onClose();
  };

  return (
    <dialog
      className="source-dialog"
      ref={dialogRef}
      aria-labelledby="source-dialog-title"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDialog();
        }
      }}
    >
      <div className="source-dialog__panel">
        <div className="source-dialog__topline">
          <span>公开来源核验</span>
          <button
            className="icon-button"
            type="button"
            onClick={closeDialog}
            aria-label="关闭来源窗口"
          >
            <CloseIcon />
          </button>
        </div>
        <p className="source-dialog__label">SCENE / {scene.episodeLabel}</p>
        <h2 id="source-dialog-title">{scene.title}</h2>
        <p className="source-dialog__description">{scene.description}</p>
        <div className="source-dialog__rule">
          <span>仅收录已公开信息</span>
        </div>
        <ul className="source-list">
          {sceneSources.map((source) => (
            <li key={source.id}>
              <div>
                <strong>{source.title}</strong>
                <span>核验日期：{source.verifiedAt}</span>
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`打开来源：${source.title}`}
              >
                打开
                <ArrowUpRightIcon size={16} />
              </a>
            </li>
          ))}
        </ul>
        <p className="source-dialog__footnote">
          来源用于核验节目公开事实，不代表节目制作方认可或合作推荐。
        </p>
      </div>
    </dialog>
  );
}
