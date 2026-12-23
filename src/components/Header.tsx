import { useState, type MouseEvent } from "react";
import {
  BookmarkIcon,
  CloseIcon,
  MenuIcon,
  RouteMark,
  ShareIcon,
} from "./Icons";

interface HeaderProps {
  allSaved: boolean;
  isVisible: boolean;
  onShare: () => void;
  onToggleAll: () => void;
}

const navigation = [
  { href: "#moments", label: "途中片刻" },
  { href: "#route", label: "路线手稿" },
  { href: "#journal", label: "四站路书" },
  { href: "#prep", label: "出发前" },
  { href: "#follow", label: "追更" },
];

export function Header({
  allSaved,
  isVisible,
  onShare,
  onToggleAll,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const navigateToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    closeMenu();

    window.history.pushState(null, "", href);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.querySelector(href)?.scrollIntoView();
      });
    });
  };

  return (
    <header
      className={`site-header ${isVisible || isMenuOpen ? "is-visible" : ""}`}
    >
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="沿路有信，回到页面顶部">
          <RouteMark className="brand__mark" />
          <span className="brand__name">沿路有信</span>
          <span className="brand__note">节目路线灵感</span>
        </a>

        <nav className="desktop-nav" aria-label="主导航">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            className="icon-button header-share"
            type="button"
            onClick={onShare}
            aria-label="分享这份路书"
          >
            <ShareIcon />
          </button>
          <button
            className={`button button--compact ${allSaved ? "is-saved" : ""}`}
            type="button"
            onClick={onToggleAll}
            aria-pressed={allSaved}
          >
            <BookmarkIcon size={17} />
            <span>{allSaved ? "已收藏" : "收藏路书"}</span>
          </button>
          <button
            className="icon-button menu-toggle"
            type="button"
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMenuOpen ? "关闭导航菜单" : "打开导航菜单"}
          >
            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className={`mobile-nav ${isMenuOpen ? "is-open" : ""}`}
        aria-label="移动端导航"
        aria-hidden={!isMenuOpen}
      >
        {navigation.map((item, index) => (
          <a
            key={item.href}
            href={item.href}
            onClick={(event) => navigateToSection(event, item.href)}
          >
            <span>0{index + 1}</span>
            {item.label}
          </a>
        ))}
        <button
          className="mobile-nav__save"
          type="button"
          onClick={() => {
            onToggleAll();
            closeMenu();
          }}
        >
          <BookmarkIcon />
          {allSaved ? "取消收藏整份路书" : "收藏整份路书"}
        </button>
      </nav>
    </header>
  );
}
