import { describe, expect, it } from "vitest";
import { bookingSchema, vietnamTimeToDate } from "./booking-validation";
describe("booking validation", () => {
 const valid = {service:"fe126c86-1e29-4fa1-aed2-45e66f4fb35d",name:"Nguyễn An",phone:"090 123 4567",email:"",notes:"",datetime:"2027-05-01T10:30"};
 it("accepts a valid request with optional email", () => expect(bookingSchema.safeParse(valid).success).toBe(true));
 it("rejects bad phone and email", () => { expect(bookingSchema.safeParse({...valid,phone:"123"}).success).toBe(false); expect(bookingSchema.safeParse({...valid,email:"not-an-email"}).success).toBe(false); });
 it("interprets the requested time in Vietnam", () => expect(vietnamTimeToDate(valid.datetime)?.toISOString()).toBe("2027-05-01T03:30:00.000Z"));
 it("rejects invalid calendar dates", () => expect(vietnamTimeToDate("2027-02-30T10:30")).toBeNull());
});
