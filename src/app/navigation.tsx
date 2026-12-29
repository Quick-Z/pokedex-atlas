"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button, Card } from "pixel-retroui";
import { Dialog } from "@/lib/dialog";
import { useFavorites } from "@/lib/favorites";
import { ink, Pixel, TypeMark } from "@/lib/pixels";
import { generationPath, generations, number, pokemon, pokemonPixelPath, speciesPath, typeLabels, typePath, types } from "@/lib/dex";

export function Navigation(){
  const path=usePathname();
  const { favoriteSet, toggleFavorite } = useFavorites();
  const [menu,setMenu]=useState<"generations"|"types"|"mobile"|"favorites"|null>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(()=>{
    if (!menu || menu==="favorites") return;
    const outside=(event:Event)=>{
      if(!nav.current?.contains(event.target as Node)) setMenu(null);
    };
    const keys=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){
        nav.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus();
        setMenu(null);
      }
    };
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    window.addEventListener("keydown",keys);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      window.removeEventListener("keydown",keys);
    }
  },[menu]);

  const close=()=>setMenu(null);
  const open=(key:typeof menu)=>setMenu(menu===key?null:key);
  return (
    <header className="mast">
      <div className="frame mast-row">
        <Link onClick={close} className="logo" href="/" prefetch={false} aria-label="Pokédex Atlas 首页">
          <i aria-hidden="true"/> <span>Pokédex <b>Atlas</b></span>
        </Link>
        <nav ref={nav} aria-label="主导航">
          <div className="nav-items">
            <Link onClick={close} href="/#dex" prefetch={false} aria-current={path==="/"?"page":undefined}>
              {path==="/" && <Pixel name="triangle" size={15}/>}全国图鉴
            </Link>
            <button aria-expanded={menu==="generations"} onClick={()=>open("generations")}>世代图鉴<Pixel name="down" size={13}/></button>
            <button aria-expanded={menu==="types"} onClick={()=>open("types")}>属性图鉴<Pixel name="down" size={13}/></button>
            <Link onClick={close} href="/variants/" prefetch={false}>变体图鉴</Link>
          </div>
          <button className="menu-phone" aria-label="图鉴导航" aria-expanded={menu==="mobile"} onClick={()=>open("mobile")}>
            <Pixel name={menu==="mobile"?"close":"menu"} size={22}/>
          </button>
          {menu && menu!=="favorites" && <Card className="panel nav-drop" bg="#fffdf5" borderColor={ink} shadowColor={ink}>
            {menu==="mobile" && <Link className="nav-home" onClick={close} href="/#dex" prefetch={false}>全国图鉴 <Pixel name="arrow"/></Link>}
            {menu!=="types" && <div className="nav-gen">{generations.map(g=>
              <Link key={g.id} onClick={close} prefetch={false} href={generationPath(g.id)}><small>{g.name}</small>{g.region}</Link>
            )}</div>}
            {menu!=="generations" && <div className="nav-types">{types.map(t=>
              <Link key={t} onClick={close} prefetch={false} href={typePath(t)} className={`type-${t}`}><TypeMark type={t}/>{typeLabels[t]}</Link>
            )}</div>}
          </Card>}
        </nav>
        <Button className="pixel-button saved-button" borderColor={ink} bg="#fffdf5" shadow="#c9bdac" onClick={()=>open("favorites")} aria-label={`我的收藏，${favoriteSet.size} 只`}>
          <Pixel name="heart" size={20}/><span>我的收藏</span><b>{favoriteSet.size}</b>
        </Button>
      </div>
      {menu==="favorites" && <Dialog label="我的收藏" onClose={close}>
        {favoriteSet.size===0?<div className="saved-empty"><Pixel name="heart" size={46}/><h3>还没有收藏宝可梦</h3>
          <p>点击宝可梦卡片上的爱心，就能在这里找到它。</p>
          <Link onClick={close} className="pixel-link" href="/#dex" prefetch={false}>浏览全国图鉴 <Pixel name="arrow"/></Link></div>:
          <ul className="saved-list">{pokemon.filter(p=>favoriteSet.has(p.id)).map(item=>
            <li key={item.id}>
              <Link prefetch={false} href={speciesPath(item)} onClick={close}><Image width={64} height={64} loading="lazy" decoding="async" alt="" src={pokemonPixelPath(item)} className="pixel-art"/>
              <span><small>{number(item.id)}</small>{item.zhName}</span></Link>
              <button aria-label={"取消收藏"+item.zhName} onClick={()=>toggleFavorite(item.id)}><Pixel name="heart" size={21}/></button>
            </li>
          )}</ul>}
      </Dialog>}
    </header>
  );
}
