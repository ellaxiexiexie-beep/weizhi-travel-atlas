import { sources } from "../data";
import { ArrowUpRightIcon, RouteMark } from "./Icons";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="section site-footer__inner">
        <div className="footer-brand">
          <div>
            <RouteMark className="footer-brand__mark" />
            <strong>沿路有信</strong>
          </div>
          <p>沿着节目公开的路线，收集名场面，也保留未被证实的空白。</p>
        </div>

        <div className="footer-sources">
          <p>公开资料</p>
          {sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
            >
              {source.title}
              <ArrowUpRightIcon size={14} />
            </a>
          ))}
        </div>

        <div className="footer-disclaimer">
          <p>
            本站为个人旅行灵感整理，与《后会友期》节目制作方无隶属或合作关系。
            页面不使用节目剧照、人物肖像或节目标识。
          </p>
          <p>
            风景摄影来自 Unsplash，均为路线意境图，非节目实拍。
            节目公开信息核验至 2026 年 11 月 18 日。
          </p>
        </div>
      </div>
      <div className="section site-footer__bottom">
        <span>© 2026 沿路有信</span>
        <a href="#top">回到顶部 ↑</a>
      </div>
    </footer>
  );
}
