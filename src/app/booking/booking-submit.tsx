"use client";
import { useFormStatus } from "react-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
export function BookingSubmitButton() {
  const { pending } = useFormStatus();
  return <button className="button booking-submit booking-full" type="submit" disabled={pending}>{pending ? <><LoaderCircle size={18} className="loading-spinner-icon"/> Đang gửi yêu cầu...</> : <>Gửi yêu cầu đặt lịch <ArrowRight size={18}/></>}</button>;
}
