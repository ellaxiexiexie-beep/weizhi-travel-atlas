import { XIAOHONGSHU_URL } from "../data";
import { ArrowUpRightIcon } from "./Icons";

export function CreatorSection() {
  return (
    <section className="creator" id="follow" aria-labelledby="creator-title">
      <div className="section creator__inner">
        <div className="creator__copy">
          <p className="creator__kicker">沿路有信 · 追更</p>
          <h2 id="creator-title">
            这条路，
            <br />
            还在更新。
          </h2>
        </div>
        <div className="creator__action">
          <p>
            等节目释出拉萨之后的片段，再一起补上地点、名场面和真正可执行的出发灵感。
          </p>
          <a
            className="button button--ink"
            href={XIAOHONGSHU_URL}
            target="_blank"
            rel="noreferrer"
          >
            去小红书追更
            <ArrowUpRightIcon />
          </a>
          <small>只展示“沿路有信”品牌账号，不公开个人真实姓名。</small>
        </div>
      </div>
    </section>
  );
}
