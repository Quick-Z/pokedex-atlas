import Link from "next/link";
import { typeLabels, typePath } from "./dex";

export const ink = "#25243a";

const shapes = {
  heart: "M2 2h5v1h2V2h5v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h2z",
  search: "M3 0h6v1h2v2h1v6h-1v1h1v1h2v2h2v3h-3v-2h-2v-2h-1v-1H9v1H3v-1H1V9H0V3h1V1h2zm0 2v1H2v6h1v1h6V9h1V3H9V2z",
  down:"M1 5h3v2h2v2h4V7h2V5h3v3h-2v2h-2v2H5v-2H3V8H1z",
  arrow:"M1 7h10V5H9V3h3v2h2v2h2v2h-2v2h-2v2H9v-2h2V9H1z",
  close:"M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z",
  grid:"M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z",
  list:"M0 1h3v3H0zm5 0h11v3H5zM0 7h3v3H0zm5 0h11v3H5zM0 13h3v3H0zm5 0h11v3H5z",
  sort:"M3 1h2v10h2v-1h2v2H7v2H5v2H3v-2H1v-2H0v-2h2v1h1zM8 2h8v2H8zm0 4h6v2H8zm2 4h2v2h-2z",
  layers:"M6 1h4v1h2v1h2v1h2v2h-2v1h-2v1h-2v1H6V8H4V7H2V6H0V4h2V3h2V2h2zm-6 7h2v1h2v1h2v1h4v-1h2V9h2V8h2v2h-2v1h-2v1h-2v1H6v-1H4v-1H2v-1H0z",
  dice:"M2 0h12v2h2v12h-2v2H2v-2H0V2h2zm1 2v1H2v10h1v1h10v-1h1V3h-1V2zM4 4h2v2H4zm6 0h2v2h-2zM7 7h2v2H7zm-3 3h2v2H4zm6 0h2v2h-2z",
  stone:"M4 1h8v2h2v2h2v3h-2v2h-2v2h-2v2H9v1H7v-1H6v-2H4v-2H2V8H0V5h2V3h2zm1 2v1H4v1H3v1h10V5h-1V4h-1V3zM4 8v1h1v1h1v1h1v1h2v-1h1v-1h1V9h1V8z",
  book:"M0 1h7v1h2V1h7v13H9v1H7v-1H0zm2 2v9h5V4H6V3zm12 0h-4v1H9v8h5z",
  plus:"M7 2h2v5h5v2H9v5H7V9H2V7h5z",
  star:"M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z",
  triangle:"M4 2h2v1h2v2h2v1h2v1h2v2h-2v1h-2v1H8v2H6v1H4z",
  menu:"M1 2h14v2H1zm0 5h14v2H1zm0 5h14v2H1z",
  grass:"M12 1h3v7h-1v2h-1v2h-2v1H8v1H5v-2h2v-2h2V8h2V6H9v1H7v2H5v2H2V7h1V5h2V4h2V3h3V2h2zM2 12h2v2H2v1H0v-2h2z",
  fire:"M6 0h2v2h2v2h1v3h1V5h2v3h1v5h-2v2H3v-2H1V8h1V6h2v2h1V5h1zm2 8v2H6v2H5v2h6v-3H9V8z",
  water:"M7 0h2v2h1v2h2v2h1v2h1v5h-2v2H4v-2H2V8h1V6h1V4h2V2h1zM4 9v3h2v1h3v-2H6V9z",
  poison:"M4 1h8v1h2v2h2v7h-2v1h-2v3h-2v-2H9v2H7v-2H6v2H4v-3H2v-1H0V4h2V2h2zm-1 5v3h3V6zm7 0v3h3V6z",
  electric:"M8 0h6v2h-2v2h-2v2h4v2h-2v2h-2v2H8v2H6v2H4v-3h1v-3H2V8h2V6h1V4h2V2h1z",
  bug:"M2 1h2v2h2v1h4V3h2V1h2v3h-2v2h2v2h2v2h-2v2h1v2h-2v-2h-2v2H9v1H7v-1H5v-2H3v2H1v-2h1v-2H0V8h2V6h2V4H2zm5 6v6h2V7z",
  flying:"M8 2h8v2h-2v1H9v2h5v1h-2v1H7v2h4v1H9v1H6v1H2v-2H1V8h1V6h2V4h2V3h2z",
  ice:"M7 0h2v3h2V2h2v2h-2v1H9v2h2V6h2v1h3v2h-3v1h-2V9H9v2h2v1h2v2h-2v-1H9v3H7v-3H5v1H3v-2h2v-1h2V9H5v1H3V9H0V7h3V6h2v1h2V5H5V4H3V2h2v1h2z",
  fighting:"M4 1h2v5h1V0h2v6h1V1h2v6h1V3h2v8h-2v4H4v-3H2v-2H1V5h2v3h1zM5 8v2h4V8z",
  ground:"M7 2h3v2h1v2h1v2h1v2h1v2h2v2H3v-2h1v-2h1V8h1V6h1zM2 6h2v2H3v2H2v2H0v-2h1V8h1z",
  psychic:"M5 1h7v1h2v2h1v7h-1v2h-2v1H5v-1H3v-2h8v-1h1V5h-1V4H6v1H5v2h1V6h4v3H3V8H2V4h1V2h2z",
  rock:"M4 2h8v2h2v3h2v6h-2v1H2v-1H0V8h1V6h2V4h1zM5 4v2H4v2H3v3h2V9h1V7h1V5h3V4z",
  ghost:"M5 1h6v1h2v2h1v2h1v9h-2v-1h-2v1H9v-1H7v1H5v-1H3v1H1V6h1V4h1V2h2zM4 6v3h2V6zm6 0v3h2V6z",
  dragon:"M12 0h2v4h-2v1h2v2h2v5h-2v-2h-2V8h-2V7H8v2H6v2h4v-1h2v3h-2v1H8v1H2v-2h2v-2H2V9H0V7h2V5h2V3h3V1h2v2h1V2h2zM5 5v2h2V5z",
  dark:"M6 0h5v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h3zm0 2v1H4v1H3v2H2v4h1v2h2v1h4v-1H7v-2H6V6h1V4h2V2z",
  steel:"M4 1h8v2h2v2h1v2h1v2h-1v2h-1v2h-2v2H4v-2H2v-2H1V9H0V7h1V5h1V3h2zm2 4v1H5v4h1v1h4v-1h1V6h-1V5z",
  fairy:"M7 0h2v3h1v1h3V3h2v2h-1v2h-2v2h2v2h1v2h-2v-1h-3v1H9v3H7v-3H6v-1H3v1H1v-2h1V9h2V7H2V5H1V3h2v1h3V3h1zm0 5v2H5v2h2v2h2V9h2V7H9V5z",
  normal:"M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zm1 3v1H4v6h2v1h4v-1h2V5h-2V4z",
};

export function Pixel({ name, size = 18, filled = true }: { name: keyof typeof shapes; size?: number; filled?: boolean }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor">
    <path d={shapes[name]} fillRule="evenodd" />
    {name === "heart" && <>
      <path fill={filled ? "#ff5a63" : "var(--heart, white)"} d="M2 4h4v1h1v1h2V5h1V4h4v5h-2v2h-2v2H6v-2H4V9H2z"/>
      {filled && <path d="M3 5h2v2H3z" fill="white"/>}
    </>}
  </svg>;
}

export function TypeMark({ type }: {type:string}) {
  const symbol = Object.hasOwn(shapes,type) ? type as keyof typeof shapes : "stone";
  return <Pixel name={symbol} size={14} />;
}

export function Badges({ list }: {list: string[]}) {
  return <div className="badges">{list.map(type=>
    <Link key={type} href={typePath(type)} prefetch={false} className={`badge type-${type}`} aria-label={typeLabels[type]+"属性图鉴"}>
      <TypeMark type={type} />{typeLabels[type]}
    </Link>)}</div>
}
