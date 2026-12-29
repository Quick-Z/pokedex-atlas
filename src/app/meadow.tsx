import Image from "next/image";
import Link from "next/link";
import { Card } from "pixel-retroui";
import { ink, Pixel } from "@/lib/pixels";
import { pokemon, speciesPath } from "@/lib/dex";

export function Meadow(){
  return (
    <Card className="panel hero" bg="#a9e7ff" borderColor={ink} shadowColor={ink}>
      <div className="scene">
        <div className="hero-copy">
          <h1>宝可梦全国图鉴</h1>
          <p>收录 <strong>1,025</strong> 只宝可梦<span>·</span>9 个世代<span>·</span>18 种属性</p>
        </div>
        <div className="party">
          {[1,4,25,7].map((id, index)=>{
            const item=pokemon[id-1];
            return <Link href={speciesPath(item)} prefetch={false} key={id} className={`friend friend-${id}`} aria-label={item.zhName+"图鉴"}>
              <Image width={96} height={96} {...(index === 0 ? { preload: true } : { loading: "lazy" })} src={`/retro/sprites/${id}.png`} alt={item.zhName}/>
            </Link>
          })}
          <i className="glint one"><Pixel size={22} name="star"/></i>
          <i className="glint two"><Pixel size={14} name="star"/></i>
        </div>
      </div>
    </Card>
  )
}
