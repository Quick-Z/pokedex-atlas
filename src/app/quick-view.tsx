"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "pixel-retroui";
import { type Pokemon, number, generations, generationPath, speciesPath, pokemonPixelPath } from "@/lib/dex";
import { Badges, Pixel, ink } from "@/lib/pixels";
import { Favorite } from "@/lib/favorites";
import profiles from "@/data/profiles.json";

const data:Record<number,typeof profiles[1]> = profiles;

export default function QuickView({ item, move }: {item:Pokemon;move?:(delta:number)=>void}) {
  const gen=generations[item.generation-1];
  const profile=data[item.id];
  return (
    <div className="peek">
      <div className={`stage type-${item.types[0]}`}>
        <span className="serial">{number(item.id)}</span>
        {move && <Button className="pixel-button square prev" borderColor={ink} onClick={()=>move(-1)} aria-label="上一只"><Pixel name="arrow"/></Button>}
        <Image src={pokemonPixelPath(item)} alt={item.zhName} width={475} height={475} loading="eager" className="pixel-art"/>
        {move && <Button className="pixel-button square next" borderColor={ink} onClick={()=>move(1)} aria-label="下一只"><Pixel name="arrow"/></Button>}
      </div>
      <div className="peek-name"><h3>{item.zhName} <small lang="en">{item.name}</small></h3>
        <Badges list={item.types}/>
      </div>
      <dl>
        <div><dt>世代</dt><dd><Link href={generationPath(gen.id)} prefetch={false}>{gen.name}</Link></dd></div>
        <div><dt>身高</dt><dd>{profile.height} m</dd></div>
        <div><dt>体重</dt><dd>{profile.weight} kg</dd></div>
        <div><dt>种族值</dt><dd>{profile.stats.reduce((a,b)=>a+b,0)}</dd></div>
      </dl>
      <div className="peek-actions"><Favorite id={item.id}/>
        <Link href={speciesPath(item)} prefetch={false} className="pixel-link">
          查看完整档案 <Pixel name="arrow"/>
        </Link>
      </div>
    </div>
  )
}
