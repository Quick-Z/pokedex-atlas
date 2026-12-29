import Link from "next/link";

export default function NotFound() {
  return (
    <main className="empty-state frame">
      <strong>404</strong>
      <h1>找不到这个图鉴页面</h1>
      <p>试试用宝可梦的名字或全国编号搜索。</p>
      <Link href="/#dex" className="primary-button">
        返回全国图鉴
      </Link>
    </main>
  );
}
