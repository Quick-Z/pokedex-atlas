"use client";
import { useRef, useEffect, type ReactNode } from "react";
import { Card, Button } from "pixel-retroui";
import { ink, Pixel } from "./pixels";

export function Dialog({label, children, onClose}:{label:string; children:ReactNode;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    const previous=document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow="hidden";
    return ()=>{dialog.close();document.body.style.overflow=previous;};
  },[]);
  return <dialog ref={ref} className="dialog" aria-label={label}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}
    onCancel={e=>{e.preventDefault();onClose()}}>
    <Card className="panel modal" borderColor={ink} shadowColor={ink} bg="#fffdf4">
      <div className="modal-head"><h2>{label}</h2>
        <Button className="pixel-button square" borderColor={ink} aria-label="关闭" onClick={onClose}><Pixel name="close" size={16}/></Button>
      </div>
      {children}
    </Card>
  </dialog>
}
