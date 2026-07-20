import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion } from "framer-motion"
import { ArrowLeft, BookOpen, CheckCircle2, Megaphone, Send, Users } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { APP_NAME } from "@/lib/constants"
import { useMarketingContent } from "./use-marketing-content"
import { Kicker, SectionFront, useEditionDate } from "./marketing-ui"

const CHANNEL_ICONS = [Users, BookOpen, Megaphone]

export function ContactPage() {
  const c = useMarketingContent()
  const date = useEditionDate()
  const [sent, setSent] = useState(false)

  useEffect(() => {
    document.title = `${c.contact.title} — ${APP_NAME}`
  }, [c.contact.title])

  const schema = z.object({
    name: z.string().trim().min(2, "—"),
    email: z.string().trim().email("—"),
    org: z.string(),
    topic: z.enum(["general", "demo", "feedback"]),
    message: z.string().trim().min(5, "—"),
  })
  type Values = z.infer<typeof schema>

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", org: "", topic: "general", message: "" },
  })

  const onSubmit = () => {
    setSent(true)
    toast.success(c.contact.form.successTitle)
  }
  const reset = () => {
    form.reset()
    setSent(false)
  }

  return (
    <>
      <SectionFront
        kicker={c.editorial.kickers.contact}
        title={c.contact.title}
        dek={c.contact.lede}
        edition={c.editorial.edition}
        date={date}
      />

      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:divide-x lg:divide-foreground/15">
          {/* The "letter" form */}
          <div className="lg:pr-10">
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center border border-foreground/25 py-14 text-center"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-success/12 text-success">
                  <CheckCircle2 className="size-7" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-semibold">{c.contact.form.successTitle}</h2>
                <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
                  {c.contact.form.successBody}
                </p>
                <Button variant="outline" className="mt-6 rounded-full" onClick={reset}>
                  <ArrowLeft className="size-4" /> {c.contact.form.sendAnother}
                </Button>
              </motion.div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            {c.contact.form.name}
                          </FormLabel>
                          <FormControl>
                            <Input placeholder={c.contact.form.namePlaceholder} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            {c.contact.form.email}
                          </FormLabel>
                          <FormControl>
                            <Input type="email" placeholder={c.contact.form.emailPlaceholder} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="org"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            {c.contact.form.org}
                          </FormLabel>
                          <FormControl>
                            <Input placeholder={c.contact.form.orgPlaceholder} {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="topic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            {c.contact.form.topic}
                          </FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="general">{c.contact.form.topics.general}</SelectItem>
                              <SelectItem value="demo">{c.contact.form.topics.demo}</SelectItem>
                              <SelectItem value="feedback">{c.contact.form.topics.feedback}</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-sans text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                          {c.contact.form.message}
                        </FormLabel>
                        <FormControl>
                          <Textarea rows={6} placeholder={c.contact.form.messagePlaceholder} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="lg" className="w-full rounded-full glow-primary">
                    <Send className="size-4" /> {c.contact.form.submit}
                  </Button>
                  <p className="text-center text-[11px] text-muted-foreground">{c.contact.form.disclaimer}</p>
                </form>
              </Form>
            )}
          </div>

          {/* Channels sidebar */}
          <aside className="lg:pl-10">
            <Kicker>{c.contact.channelsTitle}</Kicker>
            <ul className="mt-5 divide-y divide-foreground/15">
              {c.contact.channels.map((ch, i) => {
                const Icon = CHANNEL_ICONS[i] ?? Users
                return (
                  <li key={ch.title} className="flex items-start gap-3 py-4">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="size-4.5" />
                    </span>
                    <div>
                      <p className="font-display text-[15px] font-semibold">{ch.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{ch.body}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </aside>
        </div>
        <div className="h-14" />
      </div>
    </>
  )
}
