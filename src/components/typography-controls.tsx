"use client";
import { useState } from "react";
import { textStyle, type TextStyle, type TypographyKey } from "@/lib/typography";
export function TypographyControls({ field, value }: { field: TypographyKey; value?: TextStyle }) {
  const [font, setFont] = useState<TextStyle["font"]>(value?.font ?? "default");
  const [size, setSize] = useState<TextStyle["size"]>(value?.size ?? "default");
  const [bold, setBold] = useState(value?.bold === true);
  const [italic, setItalic] = useState(value?.italic === true);
  return <details className="typography-controls"><summary>Định dạng chữ</summary><div className="typography-controls-body"><div className="typography-selects"><label>Font chữ<select name={`${field}_font`} value={font} onChange={event => setFont(event.target.value as TextStyle["font"])}><option value="default">Mặc định</option><option value="arial">Arial</option><option value="tahoma">Tahoma</option><option value="verdana">Verdana</option></select></label><label>Cỡ chữ<select name={`${field}_size`} value={size} onChange={event => setSize(event.target.value as TextStyle["size"])}><option value="default">Mặc định</option><option value="small">Nhỏ hơn</option><option value="large">Lớn hơn</option><option value="larger">Rất lớn</option></select></label></div><div className="typography-checks"><label><input name={`${field}_bold`} type="checkbox" checked={bold} onChange={event => setBold(event.target.checked)}/> Chữ đậm</label><label><input name={`${field}_italic`} type="checkbox" checked={italic} onChange={event => setItalic(event.target.checked)}/> Chữ nghiêng</label></div><div className="typography-preview"><span>Xem mẫu</span><p style={textStyle({ [field]: { font, size, bold, italic } }, field)}>Chăm sóc vẻ đẹp của bạn tại Élora</p></div></div></details>;
}
