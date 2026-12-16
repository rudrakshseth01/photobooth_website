import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { ErrorState, ReceiptCard } from "@/components/ui/StateViews";
import { publicApi } from "@/services/publicApi";
import type { EnquirySubmissionReceipt } from "@/types/api";

const PHONE_REGEX = /^\+?[0-9\s\-()]{10,20}$/;

function todayISTString(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

const eventEnquirySchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .refine((v) => /[a-zA-Z]/.test(v), "Enter a valid full name"),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Enter a valid 10–15 digit phone or WhatsApp number")
    .refine((v) => v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15, {
      message: "Phone number must have 10 to 15 digits",
    }),
  email: z.string().trim().email("Enter a valid email address"),
  event_type: z.string().trim().min(2, "Event type is required"),
  event_date: z
    .string()
    .min(8, "Event date is required")
    .refine((val) => val >= todayISTString(), {
      message: "Event date cannot be in the past",
    }),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .refine((v) => /[a-zA-Z]/.test(v), "Enter a valid city name"),
  venue: z.string().trim().min(2, "Venue or location is required"),
  guest_count: z.coerce
    .number({ invalid_type_error: "Enter a valid guest count" })
    .int("Guest count must be a whole number")
    .min(1, "Estimated guest count must be at least 1")
    .max(50000, "Maximum guest count is 50,000"),
  event_time: z.string().trim().optional(),
  duration_hours: z.union([z.coerce.number().int().min(1).max(72), z.literal("")]).optional(),
  booth_preference: z.string().trim().optional(),
  print_requirements: z.string().trim().optional(),
  digital_sharing: z.string().trim().optional(),
  additional_notes: z.string().trim().optional(),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof eventEnquirySchema>;

export function EventEnquiryForm({
  selectedDate,
  sourcePage = "/events",
}: {
  selectedDate?: string;
  sourcePage?: string;
}) {
  const [receipt, setReceipt] = useState<EnquirySubmissionReceipt | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(eventEnquirySchema),
    mode: "onBlur",
    defaultValues: {
      event_type: "Wedding",
      event_date: selectedDate || "",
      guest_count: 150,
      website: "",
    },
  });

  useEffect(() => {
    if (selectedDate) {
      setValue("event_date", selectedDate, { shouldValidate: true });
    }
  }, [selectedDate, setValue]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      publicApi.submitEventEnquiry({
        ...values,
        duration_hours:
          values.duration_hours === "" || values.duration_hours === undefined
            ? undefined
            : Number(values.duration_hours),
        source_page: sourcePage,
      }),
    onSuccess: (data) => {
      setReceipt(data);
      reset();
    },
  });

  if (receipt) {
    return <ReceiptCard receipt={receipt} onReset={() => setReceipt(null)} />;
  }

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-5 rounded-2xl border border-white/12 bg-stage-card p-6 sm:p-8"
      noValidate
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      {mutation.isError ? (
        <ErrorState
          message={
            mutation.error instanceof Error
              ? mutation.error.message
              : "Unable to submit event enquiry."
          }
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="ev-full-name"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Full Name *
          </label>
          <Input id="ev-full-name" placeholder="Ananya Sharma" {...register("full_name")} />
          {errors.full_name ? (
            <p className="text-xs text-rose-400">{errors.full_name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ev-phone"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Phone / WhatsApp *
          </label>
          <Input
            id="ev-phone"
            type="tel"
            placeholder="+91 98200 00000"
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="text-xs text-rose-400">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="ev-email"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Email Address *
          </label>
          <Input
            id="ev-email"
            type="email"
            placeholder="ananya@example.in"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-rose-400">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ev-type"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Event Type *
          </label>
          <select
            id="ev-type"
            className="flex h-11 w-full rounded-xl border border-white/15 bg-stage px-3.5 text-base md:text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            {...register("event_type")}
          >
            <option value="Wedding">Wedding / Sangeet / Reception</option>
            <option value="Corporate">Corporate Event / Brand Activation</option>
            <option value="Private Celebration">Birthday / Private Celebration</option>
            <option value="Other">Other Event</option>
          </select>
          {errors.event_type ? (
            <p className="text-xs text-rose-400">{errors.event_type.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="ev-date"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Event Date *
          </label>
          <Input id="ev-date" type="date" {...register("event_date")} />
          {errors.event_date ? (
            <p className="text-xs text-rose-400">{errors.event_date.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ev-city"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            City *
          </label>
          <Input id="ev-city" placeholder="Mumbai" {...register("city")} />
          {errors.city ? (
            <p className="text-xs text-rose-400">{errors.city.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ev-guests"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Estimated Guests *
          </label>
          <Input id="ev-guests" type="number" min={1} {...register("guest_count")} />
          {errors.guest_count ? (
            <p className="text-xs text-rose-400">{errors.guest_count.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="ev-venue"
          className="block font-mono text-xs uppercase tracking-wider text-white/80"
        >
          Venue / Location *
        </label>
        <Input
          id="ev-venue"
          placeholder="Hotel, banquet hall, or private residence"
          {...register("venue")}
        />
        {errors.venue ? (
          <p className="text-xs text-rose-400">{errors.venue.message}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="ev-time"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Event Time
          </label>
          <Input id="ev-time" placeholder="e.g. 7:00 PM IST" {...register("event_time")} />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="ev-duration"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Duration (Hours)
          </label>
          <Input
            id="ev-duration"
            type="number"
            min={1}
            max={72}
            placeholder="4"
            {...register("duration_hours")}
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="ev-booth"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Booth Preference
          </label>
          <Input
            id="ev-booth"
            placeholder="Open-air DSLR / Mirror"
            {...register("booth_preference")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="ev-prints"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Print Requirements
          </label>
          <Input
            id="ev-prints"
            placeholder="4x6 prints, 2x6 strips, or digital-only"
            {...register("print_requirements")}
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="ev-sharing"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Digital Sharing
          </label>
          <Input
            id="ev-sharing"
            placeholder="QR gallery, WhatsApp, or offline"
            {...register("digital_sharing")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="ev-notes"
          className="block font-mono text-xs uppercase tracking-wider text-white/80"
        >
          Additional Notes
        </label>
        <Textarea
          id="ev-notes"
          placeholder="Theme, backdrop preferences, or setup access notes..."
          {...register("additional_notes")}
        />
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stage-muted">
          An enquiry is not a reservation. Confirmed bookings require verified advance and written confirmation.
        </p>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Checking &amp; Sending...
            </>
          ) : (
            <>
              <Send className="size-4" />
              Check Availability &amp; Enquire
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
