"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { apiFetch } from "@/hooks/useAdminApi";
import { createEnquirySchema } from "@/lib/validations/enquiry";
import { z } from "zod";

type EnquiryFormValues = z.input<typeof createEnquirySchema>;

interface EnquiryFormProps {
  source?: string;
  referenceId?: string;
  defaultSubject?: string;
  submitLabel?: string;
}

export function EnquiryForm({
  source = "contact",
  referenceId = "",
  defaultSubject = "",
  submitLabel = "Send enquiry",
}: EnquiryFormProps) {
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(createEnquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: defaultSubject,
      message: "",
      source,
      referenceId,
    },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    const res = await apiFetch("/api/enquiries", {
      method: "POST",
      body: JSON.stringify({ ...values, source, referenceId }),
    });
    if (!res.success) {
      toast.error(res.error || "Unable to submit enquiry right now.");
      return;
    }
    setSubmitted(true);
    toast.success("Enquiry submitted successfully!");
    reset({ name: "", email: "", phone: "", subject: defaultSubject, message: "", source, referenceId });
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-semibold text-neutral-900">
          Thank you for reaching out
        </h3>
        <p className="mt-1.5 text-sm text-neutral-600">
          Your enquiry has been saved securely. Our team will respond shortly.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          required
          placeholder="Your name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email address"
          type="email"
          required
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Phone number"
          placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="Subject"
          required
          placeholder="How can we help?"
          error={errors.subject?.message}
          {...register("subject")}
        />
      </div>
      <Textarea
        label="Message"
        required
        rows={5}
        placeholder="Tell us about your project, product interest, or question..."
        error={errors.message?.message}
        {...register("message")}
      />
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
        <Send className="h-4 w-4" /> {submitLabel}
      </Button>
    </form>
  );
}
