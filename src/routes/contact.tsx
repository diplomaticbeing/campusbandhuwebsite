import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@clerk/react";
import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  buildContactLeadPayload,
  leadEmailSchema,
  leadNameSchema,
  leadPhoneSchema,
  submitStudentLead,
} from "@/lib/leads";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — CampusBandhu" },
      {
        name: "description",
        content: "Get in touch with the CampusBandhu team. We respond to every student within 24 hours.",
      },
      { property: "og:title", content: "Contact — CampusBandhu" },
      { property: "og:description", content: "Reach out for help, partnerships or feedback." },
    ],
  }),
  component: ContactPage,
});

const contactSchema = z.object({
  name: leadNameSchema,
  email: leadEmailSchema,
  phone: leadPhoneSchema,
  subject: z.string().trim().min(2, "Subject is required").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof z.infer<typeof contactSchema>, string>>>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse({ name, email, phone, subject, message });
    if (!result.success) {
      const errs: typeof errors = {};
      for (const issue of result.error.issues) {
        const k = issue.path[0] as keyof typeof errs;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      toast.error("Please fix the highlighted fields");
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = buildContactLeadPayload({
        fullName: result.data.name,
        email: result.data.email,
        phone: result.data.phone,
        subject: result.data.subject,
        message: result.data.message,
        clerkUserId: user?.id,
      });
      await submitStudentLead(payload);
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      toast.success("Message sent!", { description: "We'll get back to you within 24 hours." });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSent(false);
    setErrors({});
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-coral/25 blur-3xl animate-blob" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight animate-fade-in-up">
            Let&apos;s <span className="text-gradient">talk</span>.
          </h1>
          <p
            className="mt-3 text-muted-foreground max-w-xl mx-auto animate-fade-in-up"
            style={{ animationDelay: "100ms", animationFillMode: "backwards" }}
          >
            Whether you have a question, feedback or want to partner — we&apos;d love to hear from
            you.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-[1fr_420px] gap-8">
        <div className="rounded-3xl bg-card border border-border p-8 shadow-card animate-fade-in-up">
          {sent ? (
            <div className="text-center py-12 animate-scale-in">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-mint/30 animate-bounce-soft">
                <CheckCircle2 className="h-8 w-8 text-mint-foreground" />
              </span>
              <h2 className="mt-5 text-2xl font-bold">Message sent!</h2>
              <p className="text-muted-foreground mt-1">
                Your message is saved. We&apos;ll get back to you within 24 hours.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-5 px-5 py-2 rounded-full bg-secondary text-sm font-semibold hover:bg-secondary/70"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5" noValidate>
              <h2 className="text-2xl font-bold">Send us a message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="Name"
                  placeholder="Your name"
                  value={name}
                  onChange={setName}
                  error={errors.name}
                />
                <Field
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={setEmail}
                  error={errors.email}
                />
              </div>
              <Field
                label="Phone number"
                type="tel"
                placeholder="9876543210"
                value={phone}
                onChange={setPhone}
                error={errors.phone}
              />
              <Field
                label="Subject"
                placeholder="What's this about?"
                value={subject}
                onChange={setSubject}
                error={errors.subject}
              />
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Tell us a bit more..."
                  className={`mt-2 w-full px-4 py-3 rounded-xl bg-secondary/60 border text-sm outline-none focus:bg-background focus:border-primary transition resize-none ${errors.message ? "border-destructive" : "border-transparent"}`}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-destructive">{errors.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-primary text-primary-foreground font-semibold shadow-soft hover:shadow-glow transition-all hover:-translate-y-0.5 disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send Message <Send className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          {[
            {
              icon: Mail,
              t: "Email us",
              v: "campusbandhu247@gmail.com",
              href: "mailto:campusbandhu247@gmail.com",
            },
            { icon: Phone, t: "Call us", v: "+91 63965 00472", href: "tel:+916396500472" },
            { icon: MapPin, t: "Visit us", v: "WeWork, Bandra Kurla Complex, Mumbai 400051" },
          ].map((c, i) => (
            <a
              key={c.t}
              href={c.href ?? "#"}
              className="block rounded-3xl bg-card border border-border p-5 hover-lift animate-fade-in-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <span className="h-11 w-11 grid place-items-center rounded-2xl bg-gradient-primary text-primary-foreground">
                <c.icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-xs text-muted-foreground">{c.t}</p>
              <p className="font-bold">{c.v}</p>
            </a>
          ))}
        </aside>
      </section>

      <Footer />
    </div>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`mt-2 w-full px-4 py-3 rounded-xl bg-secondary/60 border text-sm outline-none focus:bg-background focus:border-primary transition ${error ? "border-destructive" : "border-transparent"}`}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
