import { z } from "zod";

export const sendOtpSchema = z.object({
  phone: z.string().min(8, "Enter a valid mobile number").max(20),
});

export const verifyOtpSchema = z.object({
  phone: z.string().min(8).max(20),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit number"),
});

export const completeRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  age: z.coerce
    .number()
    .int()
    .min(13, "Minimum age is 13")
    .max(100, "Enter a valid age"),
  gender: z.enum(["Female", "Non-binary", "Prefer not to say"]),
  healthGoals: z.array(z.string()).optional().default([]),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  age: z.coerce.number().int().min(13).max(100),
  gender: z.enum(["Female", "Non-binary", "Prefer not to say"]),
  heightCm: z.coerce.number().min(100).max(230).optional(),
  weightKg: z.coerce.number().min(30).max(200).optional(),
  unitPreference: z.enum(["METRIC", "IMPERIAL"]).optional(),
  healthGoals: z.array(z.string()).optional().default([]),
});

export const createOrderSchema = z.object({
  itemType: z.enum([
    "PROGRAM",
    "FITNESS_CLASS",
    "NUTRITION_PLAN",
    "CONSULTATION",
    "SUBSCRIPTION",
  ]),
  itemId: z.string().min(1),
  couponCode: z.string().trim().optional().nullable(),
  bookingDate: z.string().trim().optional().nullable(),
  bookingSlot: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const freeConsultationSchema = z.object({
  expertId: z.string().min(1),
  scheduledDate: z.string().min(4),
  timeSlot: z.string().min(2),
  concern: z.string().trim().max(500).optional().default(""),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email required"),
  phone: z.string().trim().min(8, "Valid phone required").max(20),
  subject: z.string().trim().min(3, "Subject is required").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});
