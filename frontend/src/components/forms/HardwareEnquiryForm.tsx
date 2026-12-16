import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { ErrorState, ReceiptCard } from "@/components/ui/StateViews";
import { publicApi } from "@/services/publicApi";
import type { EnquirySubmissionReceipt, HardwareProduct } from "@/types/api";

const hardwareEnquirySchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(7, "Phone or WhatsApp number is required"),
  product_name: z.string().min(2, "Select or enter a booth model"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(500),
  delivery_city: z.string().min(2, "Delivery city is required"),
  delivery_state: z.string().min(2, "Delivery state is required"),
  business_name: z.string().optional(),
  preferred_configuration: z.string().optional(),
  camera_requirements: z.string().optional(),
  printer_requirements: z.string().optional(),
  display_requirements: z.string().optional(),
  customization_notes: z.string().optional(),
  purchase_timeline: z.string().optional(),
  additional_notes: z.string().optional(),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof hardwareEnquirySchema>;

export function HardwareEnquiryForm({
  products,
  defaultProduct,
  sourcePage = "/hardware",
}: {
  products: HardwareProduct[];
  defaultProduct?: HardwareProduct;
  sourcePage?: string;
}) {
  const [receipt, setReceipt] = useState<EnquirySubmissionReceipt | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(hardwareEnquirySchema),
    defaultValues: {
      product_name: defaultProduct?.name || products[0]?.name || "",
      quantity: 1,
      website: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const matched = products.find((p) => p.name === values.product_name);
      return publicApi.submitHardwareEnquiry({
        ...values,
        product_id: matched?.id ?? defaultProduct?.id ?? null,
        source_page: sourcePage,
      });
    },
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
      {/* Honeypot */}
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
              : "Unable to submit enquiry. Please try again."
          }
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="hw-full-name"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Full Name *
          </label>
          <Input id="hw-full-name" placeholder="Aarav Mehta" {...register("full_name")} />
          {errors.full_name ? (
            <p className="text-xs text-rose-400">{errors.full_name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hw-email"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Email Address *
          </label>
          <Input
            id="hw-email"
            type="email"
            placeholder="aarav@studio.in"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-rose-400">{errors.email.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="hw-phone"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Phone / WhatsApp *
          </label>
          <Input
            id="hw-phone"
            type="tel"
            placeholder="+91 98200 00000"
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="text-xs text-rose-400">{errors.phone.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hw-business"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Business / Studio Name
          </label>
          <Input
            id="hw-business"
            placeholder="Optional"
            {...register("business_name")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="hw-product"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Interested Booth Model *
          </label>
          {products.length > 0 ? (
            <select
              id="hw-product"
              className="flex h-11 w-full rounded-xl border border-white/15 bg-stage px-3.5 text-base md:text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              {...register("product_name")}
            >
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id="hw-product"
              placeholder="FTF Noir Pro Tower"
              {...register("product_name")}
            />
          )}
          {errors.product_name ? (
            <p className="text-xs text-rose-400">{errors.product_name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hw-quantity"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Quantity *
          </label>
          <Input
            id="hw-quantity"
            type="number"
            min={1}
            {...register("quantity")}
          />
          {errors.quantity ? (
            <p className="text-xs text-rose-400">{errors.quantity.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="hw-city"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Delivery City *
          </label>
          <Input id="hw-city" placeholder="Mumbai" {...register("delivery_city")} />
          {errors.delivery_city ? (
            <p className="text-xs text-rose-400">{errors.delivery_city.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hw-state"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            State *
          </label>
          <Input id="hw-state" placeholder="Maharashtra" {...register("delivery_state")} />
          {errors.delivery_state ? (
            <p className="text-xs text-rose-400">{errors.delivery_state.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="hw-config"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Preferred Configuration
          </label>
          <Input
            id="hw-config"
            placeholder="e.g. Shell Only / Turnkey Kit"
            {...register("preferred_configuration")}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hw-timeline"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Purchase Timeline
          </label>
          <Input
            id="hw-timeline"
            placeholder="e.g. Within 30 days"
            {...register("purchase_timeline")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="hw-camera"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Camera Requirements
          </label>
          <Input id="hw-camera" placeholder="Optional" {...register("camera_requirements")} />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="hw-printer"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Printer Requirements
          </label>
          <Input id="hw-printer" placeholder="Optional" {...register("printer_requirements")} />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="hw-display"
            className="block font-mono text-xs uppercase tracking-wider text-white/80"
          >
            Display Requirements
          </label>
          <Input id="hw-display" placeholder="Optional" {...register("display_requirements")} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="hw-custom"
          className="block font-mono text-xs uppercase tracking-wider text-white/80"
        >
          Customization / Additional Notes
        </label>
        <Textarea
          id="hw-custom"
          placeholder="Custom branding, finish preferences, or delivery notes..."
          {...register("additional_notes")}
        />
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stage-muted">
          Submitting a quote request does not place an order or process payment.
        </p>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending Enquiry...
            </>
          ) : (
            <>
              <Send className="size-4" />
              Request a Hardware Quote
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
