import Link from "next/link";
import Image from "next/image";
import { Card } from "pixel-retroui";
import { Pixel, ink } from "@/lib/pixels";

export default function NotFound(){
  return <main className="frame">
    <Card className="panel empty" borderColor={ink} shadowColor={ink} bg="#fffdf4">
      <Image alt="" width={128} height={128} src="/pokemon/54.webp"/>
      <strong>404</strong>
      <h1>找不到这个图鉴页面</h1>
      <p>试试用宝可梦的名字或全国编号搜索。</p>
      <Link href="/#dex" className="pixel-link">返回全国图鉴 <Pixel name="arrow"/></Link>
    </Card>
  </main>
}
